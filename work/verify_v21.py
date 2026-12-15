#!/usr/bin/env python3
"""v21 검증: FluentLab 리네이밍 + 🎯 약점 훈련 탭(드릴 4종) + 하단 탭.

사용:
  python3 work/verify_v21.py           # 로컬 127.0.0.1:8921
  python3 work/verify_v21.py --live    # 라이브 URL
"""
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8921
LIVE = "https://kjhdo.github.io/english-shadow/?v=21"
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "browser"))
TAG = "live" if "--live" in sys.argv else "local"
DATE = "2026-12-16"

SHIM = """
window.__spoken = [];
(function () {
  const synth = window.speechSynthesis || (window.speechSynthesis = {});
  synth.speak = function (u) { window.__spoken.push({ text: u && u.text, lang: u && u.lang }); };
  synth.cancel = function () {};
})();
"""


def serve():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def shot(page, name):
    path = os.path.join(SHOTS, "fluent-%s-%s-%s.png" % (name, TAG, DATE))
    page.screenshot(path=path)
    print("shot:", path)
    return path


def main():
    failures = []

    def check(cond, msg):
        print(("  OK  " if cond else "  FAIL") + " " + msg)
        if not cond:
            failures.append(msg)

    httpd = None if TAG == "live" else serve()
    url = LIVE if TAG == "live" else "http://127.0.0.1:%d/index.html?v=21" % PORT

    with sync_playwright() as p:
        browser = p.chromium.launch(args=[
            "--autoplay-policy=no-user-gesture-required",
            "--use-fake-device-for-media-stream",
            "--use-fake-ui-for-media-stream",
        ])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True,
                                  permissions=["microphone"],
                                  user_agent=("Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 "
                                              "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"))
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.on("console", lambda m: errors.append("console.error: " + m.text) if m.type == "error" else None)
        page.add_init_script(SHIM)
        page.goto(url, wait_until="load")
        page.wait_for_timeout(900)

        print("== 브랜딩 ==")
        check("FluentLab" in page.title(), "title: " + page.title())
        check(page.inner_text(".brand h1").strip() == "FluentLab", "홈 헤더: " + page.inner_text(".brand h1").strip())
        check("약점" in page.inner_text(".brand p"), "홈 부제: " + page.inner_text(".brand p").strip())
        man = page.evaluate("async () => (await fetch('manifest.json')).json()")
        check("FluentLab" in man.get("name", ""), "manifest name: " + man.get("name", ""))
        check(man.get("short_name") == "FluentLab", "manifest short_name: " + str(man.get("short_name")))

        print("== 하단 탭 ==")
        check(page.is_visible("#tabbar"), "탭 바 보임")
        tabs = page.eval_on_selector_all(".tab-btn", "els => els.map(e => e.innerText.replace(/\\s+/g,' ').trim())")
        check(len(tabs) == 3, "탭 3개: %s" % tabs)
        check("약점 훈련" in tabs[2], "3번째 탭 이름: " + tabs[2])
        check(page.get_attribute("#tabHome", "class").find("on") >= 0, "홈 탭 활성")

        print("== 홈 기존 기능 유지 ==")
        check(page.is_visible("#heroSlot .hero, #heroSlot .hero-card, #heroSlot"), "홈 히어로 영역")
        cards = page.eval_on_selector_all("#pastList .video-card", "els => els.length")
        check(cards >= 1, "지난 추천 카드 %d장" % cards)
        check(page.is_visible("#openVocab"), "📚 단어장 칩 유지")
        check(page.is_visible("#openAdd"), "＋ 내 영상 추가 유지")
        check("문장 완료" in page.inner_text(".summary-bar"), "완료 카운터 유지")
        shot(page, "home")

        print("== 약점 훈련 메뉴 ==")
        page.click("#tabWeak")
        page.wait_for_timeout(400)
        check(page.is_visible("#weak"), "#weak 화면")
        check(page.get_attribute("#tabWeak", "class").find("on") >= 0, "약점 탭 활성")
        cards = page.eval_on_selector_all(".wk-card", "els => els.map(e => e.innerText.replace(/\\s+/g,' ').trim())")
        check(len(cards) == 4, "드릴 카드 4개: %s" % [c[:22] for c in cards])
        strip = page.inner_text(".wk-strip")
        check("오늘" in strip and "정답률" in strip, "요약 스트립: " + strip.replace("\n", " "))
        shot(page, "weak-menu")

        print("== 드릴 1: 실수 교정 ==")
        page.click(".wk-card >> nth=0")
        page.wait_for_timeout(350)
        check(page.is_visible("#wkInput"), "입력칸 존재")
        wrong = page.input_value("#wkInput")
        check(wrong.strip().endswith(".") or len(wrong) > 5, "틀린 문장이 미리 채워짐: " + wrong)
        item = page.evaluate("""(w) => {
            const it = window.WEAK.fixes.find(x => x.wrong === w);
            return it ? {id: it.id, answer: it.answers[0], point: it.point} : null;
        }""", wrong)
        check(item is not None, "문제 은행에서 문항 확인")
        # 힌트
        page.click("#wkHint")
        check("힌트" in page.inner_text("#wkNote"), "힌트 표시: " + page.inner_text("#wkNote")[:60])
        # 오답
        page.fill("#wkInput", "This is not the answer at all.")
        page.click("#wkSubmit")
        page.wait_for_timeout(300)
        check("✗" in page.inner_text(".wk-fb-title"), "오답 판정: " + page.inner_text(".wk-fb-title"))
        check(page.is_visible(".wk-cmp"), "내 답/정답 비교 표시")
        check(page.is_visible(".wk-point"), "문법 포인트 표시")
        page.click(".wk-next")
        page.wait_for_timeout(300)

        # 정답
        wrong2 = page.input_value("#wkInput")
        item2 = page.evaluate("""(w) => {
            const it = window.WEAK.fixes.find(x => x.wrong === w);
            return it ? {id: it.id, answer: it.answers[0]} : null;
        }""", wrong2)
        page.fill("#wkInput", item2["answer"].lower() + "  ")
        page.click("#wkSubmit")
        page.wait_for_timeout(300)
        check("✓" in page.inner_text(".wk-fb-title"), "정답 판정: " + page.inner_text(".wk-fb-title"))
        spoken = page.evaluate("() => window.__spoken.length")
        page.click(".wk-fb-acts .wk-spk-btn >> nth=0")
        page.wait_for_timeout(150)
        check(page.evaluate("() => window.__spoken.length") > spoken, "🔊 정답 듣기 동작")
        shot(page, "drill-fix")

        # 진행률 저장 확인
        saved = page.evaluate("() => JSON.parse(localStorage.getItem('shadow.weak.v1') || 'null')")
        check(bool(saved and saved.get("stats")), "shadow.weak.v1 저장: %s" % json.dumps(saved, ensure_ascii=False)[:120])

        print("== 드릴 2: 직역체 → 원어민 표현 ==")
        page.click("#weakStage .ghost-btn")
        page.wait_for_timeout(250)
        page.click(".wk-card >> nth=1")
        page.wait_for_timeout(350)
        lit = page.input_value("#wkInput") if page.is_visible("input#wkInput") else ""
        check(lit == "", "입력칸이 비어 있음(직접 입력)")
        literal = page.inner_text(".wk-wrong")
        cit = page.evaluate("""(w) => {
            const it = window.WEAK.chunks.find(x => x.wrong === w);
            return it ? {answer: it.answers[0]} : null;
        }""", literal)
        check(cit is not None, "콜로케이션 문항: " + literal)
        page.fill("#wkInput", cit["answer"])
        page.click("#wkSubmit")
        page.wait_for_timeout(300)
        check("✓" in page.inner_text(".wk-fb-title"), "정답 판정: " + page.inner_text(".wk-fb-title"))

        print("== 드릴 3: 문장 쪼개기 ==")
        page.click("#weakStage .ghost-btn")
        page.wait_for_timeout(250)
        page.click(".wk-card >> nth=2")
        page.wait_for_timeout(350)
        run = page.input_value("#wkInput")
        page.fill("#wkInput", "This sentence is still one long run-on sentence.")
        page.click("#wkSubmit")
        page.wait_for_timeout(300)
        checks = page.eval_on_selector_all(".wk-check", "els => els.map(e => e.className + '|' + e.innerText.trim())")
        check(len(checks) == 5, "체크리스트 5개")
        check(not any("문장을 2개 이상" in c and "ok" in c for c in checks), "끊지 않은 문장은 '2문장' 체크 미통과: %s" % checks[0])
        page.click(".wk-next")
        page.wait_for_timeout(350)
        page.click(".wk-trans >> nth=0")
        page.click("#wkSubmit")
        page.wait_for_timeout(300)
        checks2 = page.eval_on_selector_all(".wk-check", "els => els.map(e => e.innerText.trim())")
        check(any("전환어" in c for c in checks2), "전환어 칩 삽입 후 체크: %s" % checks2)
        check(page.is_visible(".wk-cmp-line.answer"), "모범 다듬기 표시")
        shot(page, "drill-split")

        print("== 드릴 4: 1분 스피킹 ==")
        page.click("#weakStage .ghost-btn")
        page.wait_for_timeout(250)
        page.click(".wk-card >> nth=3")
        page.wait_for_timeout(400)
        check(page.is_visible(".wk-topic-en"), "주제 카드: " + page.inner_text(".wk-topic-en"))
        check(page.is_visible("#wkRec"), "녹음 버튼")
        check(page.is_visible("#wkPaste"), "텍스트 붙여넣기 fallback")
        shot(page, "speak-start")
        page.click("#wkRec")
        page.wait_for_timeout(1800)
        page.click("#wkRec")
        page.wait_for_timeout(1200)
        # 인식이 안 되는 환경이면 붙여넣기 분석으로 지표 확인
        page.fill("#wkPaste", "Uh, I think AI changed our work a lot. Yeah, for example, we use it to write emails now, uh, and it saves time. So I try to rely on it, yeah, less than before.")
        page.click(".wk-manual .wide-btn")
        page.wait_for_timeout(500)
        check(page.is_visible("#wkResult"), "결과 패널")
        metrics = page.inner_text(".wk-metrics")
        print("     metrics:", metrics.replace("\n", " | "))
        check("WPM" in metrics and "필러" in metrics and "단어" in metrics, "지표 4개 표시")
        check("필러 —" in page.inner_text("#wkResult"), "필러 내역 표시")
        check(page.eval_on_selector_all("#wkResult mark", "e => e.length") > 0, "발화에 필러 하이라이트")
        check("전환어 —" in page.inner_text("#wkResult"), "전환어 사용 표시")
        shot(page, "speak-result")

        print("== 연습 화면 회귀 ==")
        page.click("#tabVocab")
        page.wait_for_timeout(400)
        check(page.is_visible("#vocab"), "단어장 탭 열림")
        check(page.is_visible("#vocabInput"), "단어장 직접 입력 퀴즈 유지")
        page.click("#tabHome")
        page.wait_for_timeout(300)
        check(page.is_visible("#home"), "홈 복귀")
        check(page.is_visible("#tabbar"), "홈에서 탭 바 보임")
        page.click("#openVocab")
        page.wait_for_timeout(300)
        check(page.is_visible("#vocab"), "홈 칩 → 단어장")
        check(page.get_attribute("#tabVocab", "class").find("on") >= 0, "탭 상태 동기화")

        print("== 영상 연습 화면(탭 숨김) ==")
        page.click("#tabHome")
        page.wait_for_timeout(300)
        page.click("#heroSlot .hero-cta, #heroSlot button")
        page.wait_for_timeout(1200)
        check(page.is_visible("#practice"), "연습 화면 열림")
        check(not page.is_visible("#tabbar"), "연습 화면에서는 탭 바 숨김")
        check(page.is_visible("#quizStage"), "단어 배치 단계 유지")
        check(page.eval_on_selector_all("#quizPool .chip, #quizPool button", "e => e.length") > 0, "단어 칩 유지")
        page.click("#backHome")
        page.wait_for_timeout(400)
        check(page.is_visible("#home"), "연습 → 홈 복귀")
        check(page.is_visible("#tabbar"), "홈 복귀 후 탭 바 보임")
        shot(page, "home-back")

        print("== 오류 ==")
        page.wait_for_timeout(300)
        check(len(errors) == 0, "JS/콘솔 에러 %d건 %s" % (len(errors), errors[:4]))

        browser.close()

    print()
    if failures:
        print("FAILED %d:" % len(failures))
        for f in failures:
            print(" -", f)
        sys.exit(1)
    print("ALL PASSED")


if __name__ == "__main__":
    main()
