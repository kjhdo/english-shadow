#!/usr/bin/env python3
"""v15 검증: 단어장(핵심 표현 칩 → 4지선다 퀴즈/목록) + 빈칸 슬롯 길이 힌트 제거.

사용:
  python3 work/verify_v15.py           # 로컬 127.0.0.1:8902
  python3 work/verify_v15.py --live    # 라이브 URL
"""
import json
import os
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8902
LIVE = "https://kjhdo.github.io/english-shadow/"
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "browser"))
TAG = "live" if "--live" in sys.argv else "local"
DATE = "2026-12-15"

# data.js → python (검증에서 정답을 계산하기 위해)
def load_videos():
    s = open(os.path.join(ROOT, "data.js"), encoding="utf-8").read()
    return json.loads(s[s.index("window.VIDEOS =") + len("window.VIDEOS ="):].strip().rstrip(";"))


VIDEOS = load_videos()
ALL = []
for v in VIDEOS:
    for i, s in enumerate(v["sentences"]):
        for x in s.get("vocab", []):
            ALL.append({"expr": x["expr"], "meaning": x["meaning"], "blank": x["blank"],
                        "video": v["id"], "si": i, "lang": "en-GB" if v["accent"] == "UK" else "en-US"})
EXPR2MEANING = {}
MEANING2EXPR = {}
for it in ALL:
    EXPR2MEANING.setdefault(it["expr"], it["meaning"])
    MEANING2EXPR.setdefault(it["meaning"], it["expr"])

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
    path = os.path.join(SHOTS, "english-shadow-v15-%s-%s.png" % (name, DATE))
    page.screenshot(path=path)
    print("shot:", path)
    return path


def seed(page):
    saved = ["modernfamily|0|I'm in", "modernfamily|1|that's no good", "nottinghill|3|What if",
             "harrypotter|4|I'm all set"]
    db = {"v": 1,
          "items": {k: 1734200000000 for k in saved},
          "stats": {"modernfamily|0|I'm in": {"right": 3, "wrong": 0, "streak": 3, "seen": 1734200000000},
                    "modernfamily|1|that's no good": {"right": 1, "wrong": 2, "streak": 0, "seen": 1734200000000}}}
    store = {"done": {"modernfamily:0": True}, "book": {}, "scores": {}, "last": {"modernfamily": 0}}
    page.evaluate(
        """([store, db]) => {
            localStorage.setItem('shadow.v1', JSON.stringify(store));
            localStorage.setItem('shadow.vocab.v1', JSON.stringify(db));
        }""",
        [store, db],
    )


def question(page):
    return page.evaluate("""() => {
        const q = (s) => document.querySelector(s);
        const opts = Array.from(document.querySelectorAll('#vocabQuiz .vq-opt'));
        return {
            label: (q('.vq-label') || {}).textContent || '',
            main: (q('.vq-main') || {}).textContent || '',
            ex: (q('.vq-ex') || {}).textContent || '',
            opts: opts.map(b => b.textContent),
            answered: opts.some(b => b.disabled),
            feedback: (q('.vq-feedback') || {}).textContent || '',
            ok: opts.filter(b => b.classList.contains('ok')).map(b => b.textContent),
            bad: opts.filter(b => b.classList.contains('bad')).map(b => b.textContent),
            progress: (q('.vq-progress') || {}).textContent || '',
            score: (q('.vq-score') || {}).textContent || ''
        };
    }""")


def correct_index(qinfo):
    if "뜻에 맞는" in qinfo["label"]:
        want = MEANING2EXPR.get(qinfo["main"].strip())
    else:
        want = EXPR2MEANING.get(qinfo["main"].strip())
    if want is None:
        return None
    try:
        return qinfo["opts"].index(want)
    except ValueError:
        return None


def main():
    failures = []

    def check(cond, msg):
        print(("  OK  " if cond else "  FAIL") + " " + msg)
        if not cond:
            failures.append(msg)

    httpd = None if TAG == "live" else serve()
    url = LIVE if TAG == "live" else "http://127.0.0.1:%d/index.html" % PORT

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True,
                                  user_agent=("Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 "
                                              "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"))
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.on("console", lambda m: errors.append("console.error: " + m.text) if m.type == "error" else None)
        page.add_init_script(SHIM)
        page.goto(url, wait_until="load")

        print("== 처음 쓰는 사람: 담은 표현 0개 =")
        page.evaluate("() => { localStorage.clear(); }")
        page.reload(wait_until="load")
        page.wait_for_timeout(800)
        check(page.locator("#statVocab").inner_text() == "0", "단어장 0개로 시작")
        page.click("#openVocab")
        page.wait_for_timeout(400)
        check(page.locator("#tabAll").get_attribute("class").find("on") >= 0, "0개면 전체 표현 탭으로 열림")
        check(page.locator("#vocabQuiz .vq-opt").count() == 4, "담은 게 0개라도 바로 퀴즈가 뜸")
        page.click("#tabMine")
        page.wait_for_timeout(300)
        check(page.locator("#vocabQuiz .vocab-empty").count() == 1, "내 단어장 0개 빈 안내")
        check(page.locator("#vocabQuiz .vocab-empty .wide-btn").count() == 1, "‘전체 표현으로 공부하기’ 버튼 제공")
        shot(page, "vocab-empty")
        page.click("#vocabBack")

        seed(page)
        page.reload(wait_until="load")
        page.wait_for_timeout(900)

        print("== 홈 ==")
        check(page.locator("#statVocab").inner_text() == "4", "홈 요약 바 📚 단어장 N = 4")
        check(page.locator(".summary-bar .vocab-open").is_visible(), "홈 📚 단어장 버튼 보임")
        bar = page.locator(".summary-bar").bounding_box()
        btn = page.locator("#openVocab").bounding_box()
        check(btn["x"] + btn["width"] <= bar["x"] + bar["width"] + 1, "단어장 버튼이 요약 바 안에 들어옴")
        shot(page, "home")

        print("== 단어장: 퀴즈 (내 단어장) ==")
        page.click("#openVocab")
        page.wait_for_timeout(400)
        check(page.locator("#vocab").is_visible(), "#vocab 화면 열림")
        check(page.locator("#tabMine").inner_text().startswith("내 단어장"), "내 단어장 탭 라벨")
        check(page.locator("#tabMineN").inner_text() == "4", "내 단어장 개수 4")
        check(page.locator("#tabAllN").inner_text() == str(len(ALL)), "전체 표현 개수 %d" % len(ALL))
        check(page.locator(".vq-progress").inner_text().endswith("4"), "내 단어장 4문제")

        q1 = question(page)
        check(len(q1["opts"]) == 4, "4지선다 선택지 4개")
        check("____" in q1["ex"], "예문 빈칸(____) 표시: " + q1["ex"][:46])

        # 1번: 정답 고르기
        idx = correct_index(q1)
        check(idx is not None, "정답 선택지 계산 (label=%s main=%s)" % (q1["label"], q1["main"]))
        if idx is not None:
            page.locator("#vocabQuiz .vq-opt").nth(idx).click()
        page.wait_for_timeout(350)
        a1 = question(page)
        check("정답" in a1["feedback"], "정답 피드백: " + a1["feedback"].replace("\n", " ")[:60])
        check(a1["ok"] == [a1["opts"][idx]] if idx is not None else True, "정답 칩 초록 표시")
        check(page.locator("#vocabQuiz .vc-icon").count() >= 1, "피드백에 🔊 발음 버튼")
        spoken_before = page.evaluate("window.__spoken.length")
        page.locator("#vocabQuiz .vq-feedback .vc-icon").click()
        page.wait_for_timeout(200)
        spoken = page.evaluate("window.__spoken.slice(-1)[0]")
        check(len(page.evaluate("window.__spoken")) == spoken_before + 1 and spoken["lang"] in ("en-US", "en-GB"),
              "🔊 클릭 → speechSynthesis 호출 (%s / %s)" % (spoken["text"], spoken["lang"]))
        shot(page, "vocab-quiz")

        # 2번: 일부러 오답
        page.click("#vocabQuiz .vq-next")
        page.wait_for_timeout(350)
        q2 = question(page)
        cidx = correct_index(q2)
        widx = 0 if cidx != 0 else 1
        page.locator("#vocabQuiz .vq-opt").nth(widx).click()
        page.wait_for_timeout(350)
        a2 = question(page)
        check("아쉬워요" in a2["feedback"], "오답 피드백: " + a2["feedback"].replace("\n", " ")[:60])
        check(len(a2["ok"]) == 1 and len(a2["bad"]) == 1, "오답 칩 빨강 + 정답 칩 초록")
        shot(page, "vocab-quiz-wrong")

        # 남은 문제 소진 → 결과
        guard = 0
        while guard < 20:
            guard += 1
            if page.locator("#vocabQuiz .vq-next").count() == 0:
                break
            page.click("#vocabQuiz .vq-next")
            page.wait_for_timeout(300)
            if page.locator("#vocabQuiz .vq-summary").count():
                break
            qi = question(page)
            if qi["answered"]:
                continue
            ci = correct_index(qi)
            page.locator("#vocabQuiz .vq-opt").nth(ci if ci is not None else 0).click()
            page.wait_for_timeout(300)
        check(page.locator("#vocabQuiz .vq-summary").count() == 1, "결과 화면 표시")
        summary = page.locator(".vq-sum-title").inner_text()
        check("문제 중" in summary, "결과 요약: " + summary)
        shot(page, "vocab-summary")

        print("== 단어장: 목록 보기 ==")
        page.click("#modeList")
        page.wait_for_timeout(400)
        check(page.locator("#vocabList").is_visible(), "목록 보기 전환")
        cards = page.locator("#vocabList .vocab-card").count()
        check(cards == 4, "내 단어장 목록 카드 %d개 (기대 4)" % cards)
        check(page.locator("#vocabList .vc-mastered").count() >= 1, "숙달 배지 표시")
        check(page.locator("#vocabList .vc-ex .vq-blank").count() >= 1, "목록 카드에 ____ 예문")
        # 담기/삭제 토글
        tog = page.locator("#vocabList .vocab-card .vc-add").first
        before = tog.inner_text()
        tog.click()
        page.wait_for_timeout(300)
        after = page.locator("#vocabList .vocab-card .vc-add").first.inner_text() if cards > 1 else ""
        check(("삭제" in before), "담은 표현 토글 라벨이 ✓ 삭제 (before=%s)" % before)
        saved_n = page.evaluate("Object.keys(JSON.parse(localStorage.getItem('shadow.vocab.v1')).items).length")
        check(saved_n == 3, "토글 후 저장 개수 %d (3 기대)" % saved_n)
        page.locator("#vocabList .vocab-card .vc-icon").first.click()
        page.wait_for_timeout(200)
        check(page.evaluate("window.__spoken.slice(-1)[0].lang") in ("en-US", "en-GB"), "목록 🔊 발음 듣기 호출")
        shot(page, "vocab-list")

        print("== 전체 표현 탭 ==")
        page.click("#tabAll")
        page.wait_for_timeout(400)
        check(page.locator("#vocabList .vocab-card").count() == len(ALL), "전체 표현 %d개 목록" % len(ALL))
        page.click("#modeQuiz")
        page.wait_for_timeout(400)
        check(page.locator(".vq-progress").inner_text().endswith("10"), "전체 표현은 10문제 라운드")

        print("== 연습 2단계 핵심 표현 칩 ==")
        page.click("#vocabBack")
        page.wait_for_timeout(300)
        page.click(".hero-cta")
        page.wait_for_timeout(1200)
        check(page.locator("#practice").is_visible(), "연습 화면 열림")
        # 빈칸 슬롯: 글자수 힌트 없음 + 모두 같은 너비
        slots = page.evaluate("""() => Array.from(document.querySelectorAll('#quizAnswer .slot'))
              .map(b => ({ t: b.textContent, w: Math.round(b.getBoundingClientRect().width) }))""")
        check(len(slots) > 5, "빈칸 슬롯 %d개" % len(slots))
        check(all(s["t"] == "___" for s in slots), "모든 빈칸이 동일한 '___' 기호")
        check(len(set(s["w"] for s in slots)) == 1, "모든 빈칸 너비 동일: %s" % sorted(set(s["w"] for s in slots)))
        shot(page, "blank-slots")

        page.click("#quizAnswerBtn")
        page.wait_for_timeout(1100)
        check(page.locator("#captionStage").is_visible(), "정답 보기 → 확인 단계 열림")
        chips = page.locator("#vocabRow .vocab-chip").count()
        check(chips == 2, "핵심 표현 아래 vocab 칩 %d개" % chips)
        first = page.locator("#vocabRow .vocab-chip .vc-add").first
        check(first.inner_text().strip() == "＋ 단어장", "목록에서 뺐던 표현은 ＋ 단어장으로 돌아옴 (I'm in)")
        second = page.locator("#vocabRow .vocab-chip .vc-add").nth(1)
        check(second.inner_text().strip() == "＋ 단어장", "안 담은 표현은 ＋ 단어장 (at noon)")
        first.click()
        page.wait_for_timeout(250)
        check(page.locator("#vocabRow .vocab-chip .vc-add").first.inner_text().strip() == "✓ 담김", "칩 클릭 → ✓ 담김")
        page.evaluate("() => document.getElementById('vocabRow').scrollIntoView({block: 'center'})")
        page.wait_for_timeout(400)
        n2 = page.evaluate("Object.keys(JSON.parse(localStorage.getItem('shadow.vocab.v1')).items).length")
        check(n2 == saved_n + 1, "칩에서 담기 → localStorage %d개" % n2)
        shot(page, "practice-vocab")

        print("== UK 영상은 en-GB로 읽기 ==")
        page.click("#backHome")
        page.wait_for_timeout(300)
        page.click("#pastList .video-card >> text=노팅힐")
        page.wait_for_timeout(900)
        page.click("#quizAnswerBtn")
        page.wait_for_timeout(900)
        page.locator("#vocabRow .vocab-chip .vc-icon").first.click()
        page.wait_for_timeout(200)
        uk = page.evaluate("window.__spoken.slice(-1)[0]")
        check(uk["lang"] == "en-GB", "노팅힐 칩 🔊 = %s (%s)" % (uk["lang"], uk["text"]))

        print("== 오류/기존 키 호환 ==")
        shadow_errors = page.evaluate("window.__shadowErrors")
        check(not shadow_errors, "window.__shadowErrors 비어 있음: %s" % shadow_errors)
        check(not errors, "콘솔/페이지 오류 0건: %s" % errors[:3])
        check(page.evaluate("localStorage.getItem('shadow.v1')") is not None, "shadow.v1 유지")
        stats_txt = page.evaluate("document.getElementById('statDone').textContent")
        check(int(stats_txt) >= 1, "기존 완료 카운트 유지 (%s)" % stats_txt)

        browser.close()
    if httpd:
        httpd.shutdown()

    print("\n결과: %s (%d fail)" % ("통과" if not failures else "실패", len(failures)))
    for f in failures:
        print("  -", f)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
