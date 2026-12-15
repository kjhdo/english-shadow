#!/usr/bin/env python3
"""v21 추가 검증: 탭 전환 상태 유지, '거의 맞음' 판정, 판 요약·틀린 것만 흐름."""
import os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8922

def serve():
    h = partial(SimpleHTTPRequestHandler, directory=ROOT)
    s = ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def main():
    fails = []
    def check(c, m):
        print(("  OK  " if c else "  FAIL") + " " + m)
        if not c: fails.append(m)
    serve()
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("http://127.0.0.1:%d/index.html?v=21" % PORT, wait_until="load")
        pg.wait_for_timeout(700)
        pg.click("#tabWeak"); pg.wait_for_timeout(250)
        pg.click(".wk-card >> nth=0"); pg.wait_for_timeout(250)
        w = pg.input_value("#wkInput")
        print("== 드릴 중 탭 전환 ==")
        pg.click("#tabHome"); pg.wait_for_timeout(250)
        check(pg.is_visible("#home"), "홈 이동")
        pg.click("#tabWeak"); pg.wait_for_timeout(250)
        check(pg.evaluate("() => document.getElementById('weakStage').children.length") > 0, "드릴 화면 유지")
        check(pg.evaluate("() => document.body.classList.contains('drilling')"), "드릴 모드(헤더 정리) 유지")
        check(pg.evaluate("() => getComputedStyle(document.querySelector('#weakStage .wk-drill-head')).position") == "sticky", "드릴 헤더 sticky")

        print("== 오타 → '거의 맞음' ==")
        ans = pg.evaluate("(x)=>{const it=window.WEAK.fixes.find(v=>v.wrong===x);return it?it.answers[0]:null;}", w)
        typo = ans.replace("developing", "developping") if "developing" in ans else ans[:-1] + "x."
        pg.fill("#wkInput", typo)
        pg.click("#wkSubmit"); pg.wait_for_timeout(250)
        title = pg.inner_text(".wk-fb-title")
        check("△" in title, "오타는 △ 판정: " + title)
        st = pg.evaluate("() => JSON.parse(localStorage.getItem('shadow.weak.v1')).stats")
        check(all(v.get("right",0) == 0 for v in st.values()), "정확히 일치하지 않으면 정복으로 세지 않음")
        check(pg.locator(".wk-cmp .w.miss").count() + pg.locator(".wk-cmp .w.need").count() > 0, "틀린 단어 표시")

        print("== 판 끝 → 요약 → 틀린 것만 ==")
        # 남은 문제를 모두 '정답 보기'로 넘겨 요약까지
        for i in range(25):
            if pg.locator(".wk-summary").count():
                break
            nxt = pg.locator(".wk-next")
            if not nxt.count():
                if pg.locator("#wkShow").count():
                    pg.click("#wkShow"); pg.wait_for_timeout(120)
                    continue
                break
            nxt.first.click(); pg.wait_for_timeout(120)
            if pg.locator("#wkSubmit").count() and not pg.locator(".wk-fb").count():
                pg.click("#wkShow"); pg.wait_for_timeout(120)
        check(pg.locator(".wk-summary").count() == 1, "판 요약 표시")
        print("     요약:", pg.inner_text(".wk-sum-title"))
        only = pg.locator(".wk-summary .wide-btn", has_text="틀린 것만")
        check(only.count() == 1, "틀린 것만 버튼")
        if only.count():
            only.first.click(); pg.wait_for_timeout(300)
            head = pg.locator(".wk-drill-title p").inner_text()
            check("문제 1 /" in head, "틀린 것만 다시 풀기: " + head)
        check(len(errs) == 0, "JS 에러 %d건" % len(errs))
        b.close()
    print()
    if fails:
        print("FAILED:", fails); sys.exit(1)
    print("EXTRA PASSED")

main()
