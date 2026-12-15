#!/usr/bin/env python3
"""v18 검증: 단어장 퀴즈를 4지선다 → 직접 입력 채점으로 개편.

사용:
  python3 work/verify_v18.py           # 로컬 127.0.0.1:8903
  python3 work/verify_v18.py --live    # 라이브 URL
"""
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8903
LIVE = "https://kjhdo.github.io/english-shadow/"
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "browser"))
TAG = "live" if "--live" in sys.argv else "local"
DATE = "2026-12-15"


def load_videos():
    s = open(os.path.join(ROOT, "data.js"), encoding="utf-8").read()
    return json.loads(s[s.index("window.VIDEOS =") + len("window.VIDEOS ="):].strip().rstrip(";"))


VIDEOS = load_videos()
ALL = []
for v in VIDEOS:
    for i, s in enumerate(v["sentences"]):
        for x in s.get("vocab", []):
            ALL.append({"key": "%s|%d|%s" % (v["id"], i, x["expr"]), "expr": x["expr"],
                        "meaning": x["meaning"], "pos": x.get("pos", ""), "blank": x["blank"],
                        "lang": "en-GB" if v["accent"] == "UK" else "en-US"})


def item_for(meaning, ex_text):
    blank = ex_text.replace("예문 · ", "")
    for it in ALL:
        if it["meaning"] == meaning and it["blank"] == blank:
            return it
    for it in ALL:
        if it["meaning"] == meaning:
            return it
    return None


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
    path = os.path.join(SHOTS, "english-shadow-v18-%s-%s.png" % (name, DATE))
    page.screenshot(path=path)
    print("shot:", path)
    return path


def seed(page, keys):
    db = {"v": 1, "items": {k: 1734200000000 for k in keys},
          "stats": {keys[0]: {"right": 1, "wrong": 2, "streak": 0, "seen": 1734200000000}}}
    store = {"done": {"modernfamily:0": True}, "book": {}, "scores": {}, "last": {"modernfamily": 0}}
    page.evaluate("""([store, db]) => {
        localStorage.setItem('shadow.v1', JSON.stringify(store));
        localStorage.setItem('shadow.vocab.v1', JSON.stringify(db));
    }""", [store, db])


def qinfo(page):
    return page.evaluate("""() => {
        const q = (s) => document.querySelector(s);
        const input = document.getElementById('vocabInput');
        const note = q('.vq-note');
        const fb = q('.vq-feedback');
        return {
            label: (q('.vq-label') || {}).textContent || '',
            meaning: (q('.vq-main.ko') || {}).textContent || '',
            pos: (q('.vq-pos') || {}).textContent || '',
            ex: (q('.vq-ex') || {}).textContent || '',
            hasInput: !!input,
            placeholder: input ? input.placeholder : '',
            attrs: input ? {ac: input.getAttribute('autocomplete'), cap: input.getAttribute('autocapitalize'),
                            cor: input.getAttribute('autocorrect'), sp: input.getAttribute('spellcheck'),
                            type: input.type} : null,
            readonly: input ? input.readOnly : null,
            inputCls: input ? input.className : '',
            submit: (document.getElementById('vocabSubmit') || {}).textContent || '',
            submitDisabled: !!(document.getElementById('vocabSubmit') || {}).disabled,
            hint: (document.getElementById('vocabHint') || {}).textContent || '',
            hintDisabled: !!(document.getElementById('vocabHint') || {}).disabled,
            show: (document.getElementById('vocabShow') || {}).textContent || '',
            showDisabled: !!(document.getElementById('vocabShow') || {}).disabled,
            opts: document.querySelectorAll('#vocabQuiz .vq-opt').length,
            speakers: document.querySelectorAll('#vocabQuiz .vc-icon').length,
            note: note ? note.textContent : '',
            noteCls: note ? note.className : '',
            fb: fb ? fb.className : '',
            fbTitle: (q('.vq-fb-title') || {}).textContent || '',
            fbTyped: (q('.vq-fb-typed') || {}).textContent || '',
            fbAns: (q('.vq-fb-ans') || {}).textContent || '',
            fbSent: (q('.vq-fb-sent') || {}).textContent || '',
            spk: Array.from(document.querySelectorAll('.vq-fb-acts .vq-spk')).map(b => b.textContent),
            next: (q('.vq-next') || {}).textContent || '',
            progress: (q('.vq-progress') || {}).textContent || '',
            score: (q('.vq-score') || {}).textContent || '',
            summary: (q('.vq-sum-title') || {}).textContent || ''
        };
    }""")


def variant(expr):
    s = expr.lower().replace("'", "").replace("\u2019", "")
    return "  " + s.replace(" ", "   ") + " ."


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

        print("== 처음 쓰는 사람: 담은 표현 0개 ==")
        page.evaluate("() => { localStorage.clear(); }")
        page.reload(wait_until="load")
        page.wait_for_timeout(800)
        page.click("#openVocab")
        page.wait_for_timeout(400)
        q0 = qinfo(page)
        check(page.locator("#tabAll").get_attribute("class").find("on") >= 0, "0개면 전체 표현 탭으로 열림")
        check(q0["hasInput"], "담은 게 없어도 바로 직접 입력 퀴즈가 뜸")
        check(q0["opts"] == 0, "4지선다 선택지 없음 (vq-opt %d개)" % q0["opts"])
        page.click("#vocabBack")

        KEYS = ["modernfamily|0|I'm in", "modernfamily|1|that's no good",
                "nottinghill|3|What if", "harrypotter|4|I'm all set"]
        seed(page, KEYS)
        page.reload(wait_until="load")
        page.wait_for_timeout(900)

        print("== 단어장 퀴즈: 문제 카드 ==")
        page.click("#openVocab")
        page.wait_for_timeout(400)
        check(page.locator("#vocab").is_visible(), "#vocab 화면 열림")
        q = qinfo(page)
        check(q["progress"].endswith("4"), "내 단어장 4문제")
        check(q["hasInput"], "#vocabInput 존재")
        check(q["placeholder"] == "빈칸에 들어갈 영어 표현 입력", "placeholder 문구: " + q["placeholder"])
        check(q["attrs"] == {"ac": "off", "cap": "none", "cor": "off", "sp": "false", "type": "text"},
              "입력 속성 autocomplete/autocapitalize/autocorrect/spellcheck: %s" % q["attrs"])
        check(q["submit"].strip() == "확인", "확인 버튼")
        check("힌트" in q["hint"], "💡 힌트 버튼: " + q["hint"])
        check("정답 보기" in q["show"], "정답 보기 버튼: " + q["show"])
        check(q["opts"] == 0, "선택지 버튼 0개 (4지선다 제거)")
        check(bool(q["meaning"]), "한국어 뜻 표시: " + q["meaning"])
        check(bool(q["pos"]), "품사 배지: " + q["pos"])
        check("____" in q["ex"], "빈칸 ____ 예문: " + q["ex"][:52])
        check(q["speakers"] == 0, "문제 카드에는 🔊 없음(정답 가림)")

        it1 = item_for(q["meaning"], q["ex"])
        check(it1 is not None, "문제의 표현 찾기")
        if it1:
            print("     → 정답 후보:", it1["expr"], "/", it1["key"])
        shot(page, "vocab-input")

        print("== 힌트 단계 ==")
        page.click("#vocabHint")
        page.wait_for_timeout(250)
        h1 = qinfo(page)
        want1 = " ".join(w[:1] + "_" * (len(w) - 1) for w in it1["expr"].split(" ")) if it1 else ""
        check("힌트 1단계" in h1["note"], "힌트 1단계 표시: " + h1["note"])
        check(h1["note"].endswith(want1), "1단계 마스크 = %s (실제 %s)" % (want1, h1["note"]))
        page.click("#vocabHint")
        page.wait_for_timeout(250)
        h2 = qinfo(page)
        want2 = " ".join(w[:2] + "_" * (len(w) - 2) for w in it1["expr"].split(" ")) if it1 else ""
        check("힌트 2단계" in h2["note"], "힌트 2단계 표시: " + h2["note"])
        check(h2["note"].endswith(want2), "2단계 마스크 = %s" % want2)
        check(h2["hintDisabled"], "힌트는 2단계에서 종료 버튼 비활성")
        check(not h2["readonly"], "힌트만으로는 채점되지 않음")

        print("== 빈 입력 ==")
        page.click("#vocabSubmit")
        page.wait_for_timeout(250)
        empty = qinfo(page)
        check("입력해 주세요" in empty["note"], "빈 입력 안내: " + empty["note"])
        check(empty["fb"] == "", "빈 입력은 채점하지 않음")
        st = page.evaluate("JSON.parse(localStorage.getItem('shadow.vocab.v1')).stats") or {}
        check(st.get(KEYS[0], {}).get("wrong", 0) == 2, "오답 기록 변화 없음 (시드 2 유지)")

        print("== 오답 입력 ==")
        page.fill("#vocabInput", "zzz")
        page.click("#vocabSubmit")
        page.wait_for_timeout(350)
        w = qinfo(page)
        check("vq-feedback bad" in w["fb"], "오답 피드백: " + w["fb"])
        check("아쉬워요" in w["fbTitle"], "오답 제목: " + w["fbTitle"])
        check("zzz" in w["fbTyped"], "내 입력 표시: " + w["fbTyped"])
        check(it1 and it1["expr"] in w["fbAns"], "정답 표시: " + w["fbAns"])
        check(it1 and it1["expr"] in w["fbSent"], "빈칸 채운 예문: " + w["fbSent"][:60])
        check(len(w["spk"]) == 2, "피드백 🔊 버튼 2개: %s" % w["spk"])
        check(w["readonly"] and "bad" in w["inputCls"], "입력 잠금 + 빨간 표시")
        check("다음 문제" in w["next"] or "결과 보기" in w["next"], "다음 문제 버튼: " + w["next"])
        spoken_before = page.evaluate("window.__spoken.length")
        page.locator(".vq-fb-acts .vq-spk").first.click()
        page.wait_for_timeout(200)
        spoken = page.evaluate("window.__spoken.slice(-1)[0]")
        check(page.evaluate("window.__spoken.length") == spoken_before + 1 and spoken["lang"] in ("en-US", "en-GB"),
              "🔊 표현 → speechSynthesis (%s / %s)" % (spoken["text"], spoken["lang"]))
        page.locator(".vq-fb-acts .vq-spk").nth(1).click()
        page.wait_for_timeout(200)
        spoken2 = page.evaluate("window.__spoken.slice(-1)[0]")
        check("____" not in spoken2["text"] and len(spoken2["text"]) > len(spoken["text"]),
              "🔊 예문 → 빈칸 채운 문장: " + spoken2["text"][:60])
        check(w["score"] == "맞힌 0", "점수 표시: " + w["score"])
        check("입력해 주세요" not in w["note"], "채점 후 안내 문구 정리")
        shot(page, "vocab-feedback")

        print("== Enter 키로 다음 문제 ==")
        page.locator("#vocabInput").press("Enter")
        page.wait_for_timeout(350)
        check(page.locator(".vq-feedback").count() == 0, "Enter → 다음 문제로 이동")
        q2 = qinfo(page)
        check(q2["progress"].startswith("문제 2"), "진행 표시: " + q2["progress"])

        it2 = item_for(q2["meaning"], q2["ex"])
        print("     → 2번 정답:", it2["expr"] if it2 else None)
        typed2 = variant(it2["expr"]) if it2 else "x"
        print("     → 입력값:", repr(typed2))
        page.fill("#vocabInput", typed2)
        page.locator("#vocabInput").press("Enter")
        page.wait_for_timeout(400)
        c2 = qinfo(page)
        check("ok" in c2["fb"] and "bad" not in c2["fb"], "대소문자·아포스트로피·공백·문장부호 무시 → 정답: " + c2["fb"])
        check("정답" in c2["fbTitle"], "정답 제목: " + c2["fbTitle"])
        check("ok" in c2["inputCls"], "입력 초록 표시")
        check(c2["score"] == "맞힌 1", "점수 1: " + c2["score"])

        print("== 정답 보기 (오답 기록) ==")
        page.click(".vq-next")
        page.wait_for_timeout(350)
        q3 = qinfo(page)
        it3 = item_for(q3["meaning"], q3["ex"])
        page.click("#vocabShow")
        page.wait_for_timeout(350)
        s3 = qinfo(page)
        check("정답을 봤어요" in s3["fbTitle"], "정답 보기 피드백: " + s3["fbTitle"])
        check(it3 and it3["expr"] in s3["fbAns"], "정답 보기 → 정답 표시")
        check("bad" in s3["fb"], "정답 보기는 오답으로 기록")
        check(s3["hintDisabled"] and s3["showDisabled"], "채점 후 힌트·정답 보기 비활성")

        print("== 판 끝 → 결과 ==")
        page.click(".vq-next")
        page.wait_for_timeout(350)
        q4 = qinfo(page)
        it4 = item_for(q4["meaning"], q4["ex"])
        page.fill("#vocabInput", it4["expr"] if it4 else "x")
        page.click("#vocabSubmit")
        page.wait_for_timeout(350)
        last = qinfo(page)
        check("결과 보기" in last["next"], "마지막 문제 버튼: " + last["next"])
        page.click(".vq-next")
        page.wait_for_timeout(400)
        summ = qinfo(page)
        check("문제 중" in summ["summary"], "결과 요약: " + summ["summary"])
        check(page.locator("#vocabQuiz .vq-sum-acts .wide-btn").count() >= 3, "다시 풀기 / 틀린 것만 / 목록 보기")

        print("== 틀린 것만 다시 풀기 ==")
        page.click("#vocabQuiz .vq-sum-acts .wide-btn:nth-child(2)")
        page.wait_for_timeout(400)
        only = qinfo(page)
        check(only["progress"].endswith("2"), "틀린 것만 2문제로 시작: " + only["progress"])

        print("== 아포스트로피 생략 정답 인정 ==")
        page.evaluate("() => { localStorage.clear(); }")
        seed(page, ["modernfamily|1|that's no good"])
        page.reload(wait_until="load")
        page.wait_for_timeout(800)
        page.click("#openVocab")
        page.wait_for_timeout(400)
        one = qinfo(page)
        check(one["progress"].endswith("1"), "1문제 판: " + one["progress"])
        check(one["meaning"] == "그건 안 돼", "문제 뜻: " + one["meaning"])
        page.fill("#vocabInput", "Thats no good")
        page.locator("#vocabInput").press("Enter")
        page.wait_for_timeout(400)
        apost = qinfo(page)
        check("ok" in apost["fb"], "'Thats no good' → 'that's no good' 정답 처리")
        check("that's no good" in apost["fbAns"], "피드백에 정확한 원문 표기: " + apost["fbAns"])
        stats_now = page.evaluate("JSON.parse(localStorage.getItem('shadow.vocab.v1')).stats[\"modernfamily|1|that's no good\"]")
        print("     → 저장된 통계:", stats_now)
        check(stats_now and stats_now["right"] >= 2, "right/streak 갱신 (시드 right1 → 2)")

        print("== v17 기능 유지 ==")
        page.click("#modeList")
        page.wait_for_timeout(400)
        check(page.locator("#vocabList").is_visible(), "목록 보기 전환")
        check(page.locator("#vocabList .vocab-card").count() == 1, "목록 카드 수")
        page.locator("#vocabList .vocab-card .vc-icon").first.click()
        page.wait_for_timeout(200)
        check(page.evaluate("window.__spoken.slice(-1)[0].lang") in ("en-US", "en-GB"), "목록 🔊 발음 듣기")
        page.click("#tabAll")
        page.wait_for_timeout(400)
        check(page.locator("#vocabList .vocab-card").count() == len(ALL), "전체 표현 %d개" % len(ALL))
        page.click("#modeQuiz")
        page.wait_for_timeout(400)
        check(qinfo(page)["progress"].endswith("10"), "전체 표현 10문제 라운드")
        shot(page, "vocab-all-quiz")

        print("== 연습 화면 회귀 ==")
        page.click("#vocabBack")
        page.wait_for_timeout(300)
        page.click(".hero-cta")
        page.wait_for_timeout(1200)
        check(page.locator("#practice").is_visible(), "연습 화면 열림")
        check(page.locator("#quizStage").is_visible(), "1단계 단어 배치 유지")
        page.click("#quizAnswerBtn")
        page.wait_for_timeout(1000)
        check(page.locator("#captionStage").is_visible(), "정답 보기 → 2단계 확인 열림")
        check(page.locator("#vocabRow .vocab-chip").count() >= 1, "핵심 표현 칩 유지")

        print("== 오류 ==")
        check(not errors, "콘솔/페이지 오류 0건: %s" % errors[:3])
        check(page.evaluate("window.__shadowErrors").__len__() == 0, "window.__shadowErrors 비어 있음")

        browser.close()
    if httpd:
        httpd.shutdown()

    print("\n결과: %s (%d fail)" % ("통과" if not failures else "실패", len(failures)))
    for f in failures:
        print("  -", f)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
