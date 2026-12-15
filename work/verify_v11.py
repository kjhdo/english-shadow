#!/usr/bin/env python3
"""v11 검증: 홈/연습/문장 목록/복습/내 영상 모달 + 콘솔 에러 0건 + 스크린샷.

사용:
  python3 work/verify_v11.py           # 로컬
  python3 work/verify_v11.py --live    # 라이브 URL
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


def serve():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shot(page, name):
    path = os.path.join(SHOTS, "shadow-%s-%s.png" % (name, TAG))
    page.screenshot(path=path)
    print("shot:", path)
    return path


def main():
    live = "--live" in sys.argv
    httpd = None
    url = LIVE
    if not live:
        httpd = serve()
        url = "http://127.0.0.1:%d/index.html" % PORT
    os.makedirs(SHOTS, exist_ok=True)

    seed = {
        "done": {"C5JPw3qKCP8:0": True, "C5JPw3qKCP8:1": True, "C5JPw3qKCP8:2": True},
        "book": {"ArlsU2_cUbg:3": True, "lqSSqVLjvUg:0": True},
        "scores": {"C5JPw3qKCP8:0": 91},
        "last": {"office": 3},
    }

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
        page.evaluate("(s) => { localStorage.setItem('shadow.v1', s.store); localStorage.setItem('shadow.user.v1', JSON.stringify([{id:'u_test', user:true, videoId:'dQw4w9WgXcQ', title:'내 테스트 영상', channel:'직접 추가', level:'', date:'2026-12-15', duration:0, sentences:[]}])) }",
                      {"store": json.dumps(seed)})
        page.reload(wait_until="load")
        page.wait_for_timeout(1800)

        report = {}
        report["errors"] = page.evaluate("() => window.__shadowErrors.slice()")
        report["hero"] = page.evaluate("""() => ({
            label: (document.querySelector('.hero-label')||{}).textContent,
            title: (document.querySelector('.hero-title')||{}).textContent,
            date: (document.querySelector('.hero-date')||{}).textContent,
            badges: Array.from(document.querySelectorAll('.hero-badges .tag')).map(b=>b.textContent),
            meta: (document.querySelector('.hero-meta')||{}).textContent,
            desc: (document.querySelector('.hero-desc')||{}).textContent,
            cta: (document.querySelector('.hero-cta')||{}).textContent,
            progress: (document.querySelector('.hero-progress-text')||{}).textContent
        })""")
        report["summary"] = page.evaluate("() => ({done: statDone.textContent, book: statBook.textContent})")
        report["continue"] = page.evaluate("""() => ({
            visible: !document.getElementById('continueSection').classList.contains('hidden'),
            titles: Array.from(document.querySelectorAll('#continueList .vc-title')).map(e=>e.textContent),
            badges: Array.from(document.querySelectorAll('#continueList .vc-badges')).map(e=>e.textContent)
        })""")
        report["past"] = page.evaluate("""() => ({
            titles: Array.from(document.querySelectorAll('#pastList .vc-title')).map(e=>e.textContent),
            badges: Array.from(document.querySelectorAll('#pastList .vc-badges')).map(e=>e.textContent)
        })""")
        report["mine"] = page.evaluate("""() => ({
            visible: !document.getElementById('mineSection').classList.contains('hidden'),
            titles: Array.from(document.querySelectorAll('#mineList .vc-title')).map(e=>e.textContent)
        })""")
        report["homeHeight"] = page.evaluate("() => document.body.scrollHeight")
        shot(page, "home")

        # 악센트 필터(UK) — 지난 추천만 좁혀지는지
        page.click('.accent-chip[data-accent="UK"]')
        page.wait_for_timeout(300)
        report["pastUK"] = page.evaluate("""() => ({
            heroTitle: (document.querySelector('.hero-title')||{}).textContent,
            titles: Array.from(document.querySelectorAll('#pastList .vc-title')).map(e=>e.textContent)
        })""")
        page.click('.accent-chip[data-accent="all"]')
        page.wait_for_timeout(250)

        # 오늘의 추천 → 연습 화면
        page.click(".hero-cta")
        page.wait_for_timeout(2200)
        shot(page, "practice-listen")
        report["practiceOpen"] = page.evaluate("""() => ({
            homeHidden: document.getElementById('home').classList.contains('hidden'),
            title: document.getElementById('pTitle').textContent,
            meta: document.getElementById('pMeta').textContent,
            accent: document.getElementById('pAccent').textContent,
            index: document.getElementById('nowIndex').textContent,
            listenVisible: !document.getElementById('listenStage').classList.contains('hidden'),
            captionHidden: document.getElementById('captionStage').classList.contains('hidden'),
            curtain: !document.getElementById('ccCurtain').classList.contains('hidden'),
            playerReady: window.__shadow.playerReady,
            speeds: Array.from(document.querySelectorAll('#speedRow .speed')).map(b=>b.textContent)
        })""")

        # 자막 확인
        page.click("#revealBtn")
        page.wait_for_timeout(500)
        report["revealed"] = page.evaluate("""() => ({
            captionVisible: !document.getElementById('captionStage').classList.contains('hidden'),
            listenHidden: document.getElementById('listenStage').classList.contains('hidden'),
            en: document.getElementById('nowEn').textContent,
            ko: document.getElementById('nowKo').textContent,
            tip: document.getElementById('tipBody').textContent.slice(0,40),
            chunks: Array.from(document.querySelectorAll('.chunk-chip')).map(b=>b.textContent),
            step: document.getElementById('stepHint').textContent,
            doneCount: document.getElementById('statDone').textContent
        })""")
        shot(page, "practice-reveal")

        # 구 탭 → 그 구만 재생
        if page.evaluate("() => document.querySelectorAll('.chunk-chip').length > 1"):
            page.evaluate("() => document.querySelectorAll('.chunk-chip')[1].click()")
            page.wait_for_timeout(700)
        report["chunk"] = page.evaluate("""() => ({
            active: window.__shadow.activeChunk,
            seg: [window.__shadow.segStart, window.__shadow.segEnd],
            chipClass: (document.querySelectorAll('.chunk-chip.playing').length),
            playing: window.__shadow.playing
        })""")

        # 자막 가리기 → 다시 듣기 흐름
        page.click("#hideBtn")
        page.wait_for_timeout(300)
        report["hidden"] = page.evaluate("() => ({listenVisible: !document.getElementById('listenStage').classList.contains('hidden')})")

        # 다음 문장 → 다시 가림 상태
        page.click("#nextBtn")
        page.wait_for_timeout(1200)
        report["next"] = page.evaluate("""() => ({
            index: document.getElementById('nowIndex').textContent,
            listenVisible: !document.getElementById('listenStage').classList.contains('hidden'),
            revealed: window.__shadow.revealed
        })""")

        # 녹음 → 정지 → 미리듣기
        page.click("#recordBtn")
        page.wait_for_timeout(1500)
        recState = page.evaluate("() => ({label: document.getElementById('recordBtn').textContent, timer: document.getElementById('recTimer').textContent})")
        page.click("#recordBtn")
        page.wait_for_timeout(900)
        report["record"] = {
            "during": recState,
            "after": page.evaluate("() => ({label: document.getElementById('recordBtn').textContent, previewVisible: !document.getElementById('recPreview').classList.contains('hidden'), hasUrl: !!window.__shadow.recUrl})"),
        }

        if page.evaluate("() => !document.getElementById('listenStage').classList.contains('hidden')"):
            page.click("#revealBtn")
            page.wait_for_timeout(500)
        shot(page, "practice-speak")

        # 발음 체크 버튼 존재/상태
        report["speech"] = page.evaluate("() => ({fallback: !document.getElementById('speechFallback').classList.contains('hidden'), disabled: document.getElementById('speakCheckBtn').disabled, lang: window.__shadow.lang})")

        # 북마크
        page.click("#bookmarkBtn")
        page.wait_for_timeout(250)
        report["book"] = page.evaluate("() => ({star: document.getElementById('bookmarkBtn').textContent, count: document.getElementById('statBook').textContent})")

        # 문장 목록 시트
        page.click("#listBtn")
        page.wait_for_timeout(400)
        report["listSheet"] = page.evaluate("""() => ({
            open: !document.getElementById('listSheet').classList.contains('hidden'),
            count: document.querySelectorAll('#sentenceList li').length,
            active: (document.querySelector('#sentenceList li.active .idx')||{}).textContent
        })""")
        shot(page, "list-sheet")
        page.evaluate("() => document.querySelectorAll('#sentenceList li')[4].click()")
        page.wait_for_timeout(600)
        report["listJump"] = page.evaluate("() => ({index: document.getElementById('nowIndex').textContent, sheetClosed: document.getElementById('listSheet').classList.contains('hidden')})")
        page.wait_for_timeout(1500)
        shot(page, "practice-flow")

        # 복습 화면
        page.click("#backHome")
        page.wait_for_timeout(500)
        page.click("#openReview")
        page.wait_for_timeout(500)
        report["review"] = page.evaluate("""() => ({
            open: !document.getElementById('review').classList.contains('hidden'),
            count: document.querySelectorAll('#reviewList .video-card').length,
            titles: Array.from(document.querySelectorAll('#reviewList .vc-title')).map(e=>e.textContent.slice(0,32)),
            metas: Array.from(document.querySelectorAll('#reviewList .vc-meta')).map(e=>e.textContent),
            empty: !document.getElementById('reviewEmpty').classList.contains('hidden')
        })""")
        shot(page, "review")

        # 복습 카드 탭 → 연습 화면 바로 이동
        page.click("#reviewList .video-card")
        page.wait_for_timeout(1500)
        report["reviewJump"] = page.evaluate("() => ({onPractice: !document.getElementById('practice').classList.contains('hidden'), title: document.getElementById('pTitle').textContent, index: document.getElementById('nowIndex').textContent})")

        # 내 영상 추가 모달
        page.click("#backHome")
        page.wait_for_timeout(400)
        page.click("#openAdd")
        page.wait_for_timeout(400)
        report["addSheet"] = page.evaluate("""() => ({
            open: !document.getElementById('addSheet').classList.contains('hidden'),
            hasUrl: !!document.getElementById('addUrl'),
            hasFile: !!document.getElementById('addSub')
        })""")
        shot(page, "add-sheet")
        page.click("#addCancel")
        page.wait_for_timeout(250)

        # 내 영상(자막 없는 영상) 열기 → 안내 문구
        page.evaluate("() => document.querySelector('#mineList .video-card').click()")
        page.wait_for_timeout(1200)
        report["userVideo"] = page.evaluate("""() => ({
            noSentence: !document.getElementById('noSentence').classList.contains('hidden'),
            listenHidden: document.getElementById('listenStage').classList.contains('hidden')
        })""")
        page.click("#backHome")
        page.wait_for_timeout(300)

        report["errorsAfter"] = page.evaluate("() => window.__shadowErrors.slice()")
        report["console"] = [c for c in console if c[0] in ("error", "pageerror")][:10]
        browser.close()

    if httpd:
        httpd.shutdown()

    print(json.dumps(report, ensure_ascii=False, indent=2))
    open(os.path.join(ROOT, "work", "verify-%s.json" % TAG), "w").write(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
