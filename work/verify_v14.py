#!/usr/bin/env python3
"""v14 검증: 단어 배치(문장 완성) → 해석·핵심 표현 → 따라 말하기 루프.

사용:
  python3 work/verify_v14.py           # 로컬
  python3 work/verify_v14.py --live    # 라이브 URL
"""
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8899
LIVE = "https://kjhdo.github.io/english-shadow/"
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "browser"))
TAG = "live" if "--live" in sys.argv else "local"
DATE = "2026-12-15"


def serve():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shot(page, name):
    path = os.path.join(SHOTS, "english-shadow-v14-%s-%s.png" % (name, DATE))
    page.screenshot(path=path)
    print("shot:", path)
    return path


def quiz_state(page):
    return page.evaluate("""() => {
        const q = window.__shadow.quiz || {};
        return {
            stageVisible: !document.getElementById('quizStage').classList.contains('hidden'),
            captionHidden: document.getElementById('captionStage').classList.contains('hidden'),
            step: document.getElementById('stepHint').textContent,
            slots: document.querySelectorAll('#quizAnswer .slot').length,
            seps: document.querySelectorAll('#quizAnswer .quiz-sep').length,
            filled: document.querySelectorAll('#quizAnswer .slot.filled').length,
            okSlots: document.querySelectorAll('#quizAnswer .slot.ok').length,
            greenColor: (function(){ const s=document.querySelector('#quizAnswer .slot.ok'); return s?getComputedStyle(s).backgroundColor:null; })(),
            chips: Array.from(document.querySelectorAll('#quizPool .pool-chip')).map(b=>b.textContent),
            chipCount: document.querySelectorAll('#quizPool .pool-chip').length,
            targets: (q.targets||[]).map(t=>t.raw),
            placed: (q.placed||[]).length,
            solved: !!q.solved,
            msg: document.getElementById('quizMsg').textContent,
            answerText: Array.from(document.querySelectorAll('#quizAnswer .slot')).map(b=>b.textContent).join(' '),
            en: document.getElementById('nowEn').textContent,
            ko: document.getElementById('nowKo').textContent,
            koHidden: document.getElementById('nowKo').classList.contains('hidden'),
            tip: document.getElementById('tipBody').textContent.slice(0, 50),
            chunks: Array.from(document.querySelectorAll('.chunk-chip')).map(b=>b.textContent),
            index: document.getElementById('nowIndex').textContent,
            statDone: document.getElementById('statDone').textContent
        };
    }""")


def main():
    live = "--live" in sys.argv
    httpd = None
    url = LIVE
    if not live:
        httpd = serve()
        url = "http://127.0.0.1:%d/index.html" % PORT
    os.makedirs(SHOTS, exist_ok=True)

    seed = {"done": {}, "book": {}, "scores": {}, "last": {}}
    report = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(args=[
            "--autoplay-policy=no-user-gesture-required",
            "--mute-audio",
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
        ])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        ctx.grant_permissions(["microphone"], origin="https://kjhdo.github.io" if live else url.split("/index.html")[0])
        page = ctx.new_page()
        console = []
        page.on("console", lambda m: console.append((m.type, m.text)))
        page.on("pageerror", lambda e: console.append(("pageerror", str(e))))

        page.goto(url, wait_until="load")
        page.evaluate("(s) => localStorage.setItem('shadow.v1', s)", json.dumps(seed))
        page.reload(wait_until="load")
        page.wait_for_timeout(1800)

        # ── 오늘의 추천 → 연습 진입: 단어 배치가 먼저
        page.click(".hero-cta")
        page.wait_for_timeout(1600)
        report["enter"] = quiz_state(page)
        shot(page, "quiz")

        # 화자 구분 '/'가 단어 칩에 없는지(첫 문장 기준) + 해석·팁 숨김
        report["poolClean"] = page.evaluate("""() => {
            const chips = Array.from(document.querySelectorAll('#quizPool .pool-chip')).map(b=>b.textContent);
            return {hasSlash: chips.some(c=>c.indexOf('/')>=0), hasPunct: chips.some(c=>/[.,!?]$/.test(c))};
        }""")

        # ── 틀린 단어 → 되돌아감(빨강)
        wrong = page.evaluate("""() => {
            const q = window.__shadow.quiz;
            const need = q.targets[q.placed.length].norm;
            const chip = q.pool.filter(id => q.targets[id].norm !== need)[0];
            return chip;
        }""")
        if wrong is not None:
            page.click('#quizPool .pool-chip[data-id="%d"]' % wrong)
            page.wait_for_timeout(180)
            report["wrongFlash"] = page.evaluate("() => ({chipWrong: document.querySelectorAll('#quizPool .pool-chip.wrong').length, slotWrong: document.querySelectorAll('#quizAnswer .slot.wrong').length, placed: window.__shadow.quiz.placed.length})")
            page.wait_for_timeout(400)

        # ── 💡 한 단어 힌트
        pre = page.evaluate("() => window.__shadow.quiz.placed.length")
        page.click("#quizHintBtn")
        page.wait_for_timeout(300)
        report["hint"] = page.evaluate("""() => ({
            placed: window.__shadow.quiz.placed.length,
            slotText: document.querySelector('#quizAnswer .slot.filled').textContent,
            expected: window.__shadow.quiz.targets[0].raw
        })""")
        report["hint"]["before"] = pre

        # ── 초기화
        page.click("#quizResetBtn")
        page.wait_for_timeout(250)
        report["reset"] = page.evaluate("""() => ({
            placed: window.__shadow.quiz.placed.length,
            chips: document.querySelectorAll('#quizPool .pool-chip').length,
            targets: window.__shadow.quiz.targets.length,
            filledSlots: document.querySelectorAll('#quizAnswer .slot.filled').length
        })""")

        # ── 단어를 순서대로 모두 배치 → 즉시 정답 효과 + 해석·핵심 표현
        n = page.evaluate("() => window.__shadow.quiz.targets.length")
        for k in range(n):
            page.click('#quizPool .pool-chip[data-id="%d"]' % k)
            page.wait_for_timeout(40)
        page.wait_for_timeout(200)
        report["solvedGreen"] = quiz_state(page)
        shot(page, "solved")
        page.wait_for_timeout(700)
        report["done"] = quiz_state(page)
        report["doneStrip"] = page.evaluate("""() => ({
            captionVisible: !document.getElementById('captionStage').classList.contains('hidden'),
            quizHidden: document.getElementById('quizStage').classList.contains('hidden'),
            chunkHint: !document.getElementById('chunkHint').classList.contains('hidden'),
            bookmark: document.getElementById('bookmarkBtn').textContent,
            speakVisible: !document.querySelector('.speak-block').classList.contains('hidden')
        })""")
        shot(page, "done")

        # 문장 목록에 완료 표시
        report["listMark"] = page.evaluate("() => Array.from(document.querySelectorAll('#sentenceList li .mark')).map(m=>m.textContent).slice(0,3)")

        # ── 다음 문장 → 다시 단어 배치부터
        page.click("#nextBtn")
        page.wait_for_timeout(1400)
        report["next"] = quiz_state(page)

        # ── 정답 보기 → 바로 완성 상태
        page.click("#quizAnswerBtn")
        page.wait_for_timeout(250)
        report["answerShowGreen"] = page.evaluate("() => ({solved: window.__shadow.quiz.solved, okSlots: document.querySelectorAll('#quizAnswer .slot.ok').length, chips: document.querySelectorAll('#quizPool .pool-chip').length})")
        page.wait_for_timeout(600)
        report["answerShow"] = quiz_state(page)

        # ── 다시 풀기(자막 확인 → 단어 배치)
        page.click("#againBtn")
        page.wait_for_timeout(500)
        report["again"] = quiz_state(page)
        page.evaluate("() => window.__shadow.player && window.__shadow.player.pauseVideo && window.__shadow.player.pauseVideo()")

        # ── 화자 구분(/) 문장: 노팅힐 10번 문장
        page.click("#backHome")
        page.wait_for_timeout(600)
        page.evaluate("""() => {
            const cards = Array.from(document.querySelectorAll('#pastList .video-card'));
            const c = cards.filter(x => (x.querySelector('.vc-title')||{}).textContent.indexOf('노팅힐') >= 0)[0];
            if (c) c.click();
        }""")
        page.wait_for_timeout(1200)
        page.click("#listBtn")
        page.wait_for_timeout(400)
        page.evaluate("() => document.querySelectorAll('#sentenceList li')[9].click()")
        page.wait_for_timeout(1200)
        report["slash"] = quiz_state(page)
        report["slashChips"] = page.evaluate("() => Array.from(document.querySelectorAll('#quizPool .pool-chip')).map(b=>b.textContent)")
        shot(page, "slash")

        # ── 가장 긴 문장(오피스 31단어) 렌더 확인
        page.click("#backHome")
        page.wait_for_timeout(600)
        page.evaluate("""() => {
            const cards = Array.from(document.querySelectorAll('#pastList .video-card'));
            const c = cards.filter(x => (x.querySelector('.vc-title')||{}).textContent.indexOf('오피스') >= 0)[0];
            if (c) c.click();
        }""")
        page.wait_for_timeout(1000)
        page.click("#listBtn")
        page.wait_for_timeout(400)
        long_idx = page.evaluate("""() => {
            let best = 0, bi = 0;
            window.__shadow.video.sentences.forEach((s,i) => { const n = s.en.split(/\\s+/).length; if (n > best) { best = n; bi = i; } });
            return bi;
        }""")
        page.evaluate("(i) => document.querySelectorAll('#sentenceList li')[i].click()", long_idx)
        page.wait_for_timeout(1400)
        report["long"] = quiz_state(page)
        report["long"]["words"] = len(report["long"]["targets"])
        report["long"]["height"] = page.evaluate("() => document.body.scrollHeight")
        shot(page, "long")

        # ── 문장 끝 자동 정지(v13 유지) 확인
        page.evaluate("() => { window.__shadow.player.seekTo(window.__shadow.video.sentences[window.__shadow.idx].start, true); window.__shadow.player.playVideo(); }")
        page.wait_for_timeout(500)
        seg = page.evaluate("() => { const s = window.__shadow.video.sentences[window.__shadow.idx]; return [s.start, s.end]; }")
        page.wait_for_timeout(int((seg[1] - seg[0]) * 1000) + 1800)
        report["autoStop"] = page.evaluate("""() => ({
            state: window.__shadow.player.getPlayerState(),
            t: Math.round(window.__shadow.player.getCurrentTime()*10)/10,
            end: Math.round(window.__shadow.video.sentences[window.__shadow.idx].end*10)/10
        })""")

        report["errors"] = page.evaluate("() => window.__shadowErrors.slice()")
        report["console"] = [c for c in console if c[0] in ("error", "pageerror")][:10]
        report["version"] = page.evaluate("() => ({sw: !!navigator.serviceWorker.controller, css: document.querySelector('link[rel=stylesheet]').getAttribute('href')})")
        browser.close()

    if httpd:
        httpd.shutdown()

    print(json.dumps(report, ensure_ascii=False, indent=2))
    with open(os.path.join(ROOT, "work", "verify-%s.json" % TAG), "w") as f:
        f.write(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
