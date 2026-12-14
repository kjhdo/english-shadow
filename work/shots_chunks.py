#!/usr/bin/env python3
"""390px 스크린샷: 끊어 듣기 ON 플레이어·구 표시 / 구 단위 받아쓰기.

사용:
  python3 work/shots_chunks.py            # 로컬
  python3 work/shots_chunks.py --live     # 라이브 URL
"""
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PORT = 8898
LIVE = "https://kjhdo.github.io/english-shadow/"
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "shots", "english-shadow"))


def serve():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    live = "--live" in sys.argv
    httpd = None
    url = LIVE
    if not live:
        httpd = serve()
        url = "http://127.0.0.1:%d/index.html" % PORT
    os.makedirs(SHOTS, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        page.goto(url, wait_until="load")
        page.wait_for_timeout(1500)

        # 노팅힐 클립의 가장 긴 문장(구 7개)에서 찍는다.
        page.evaluate("() => document.querySelectorAll('#videoList .video-card')[2].click()")
        page.wait_for_timeout(800)
        page.evaluate("""() => {
          const S = window.__shadow;
          let best = 0, n = -1;
          S.video.sentences.forEach((s, i) => { const c = (s.chunks||[]).length; if (c > n) { n = c; best = i; } });
          document.querySelectorAll('#sentenceList li')[best].click();
        }""")
        page.wait_for_timeout(400)
        if not page.evaluate("() => window.__shadow.chunkMode"):
            page.click("#chunkBtn")
            page.wait_for_timeout(250)
        # 2번째 구로 옮겨 "2 / 7" 상태를 만든다.
        page.evaluate("() => document.getElementById('chunkNext').click()")
        page.wait_for_timeout(200)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(400)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        print("scrollY", page.evaluate("() => Math.round(window.scrollY)"))
        s1 = os.path.join(SHOTS, "05-끊어듣기-ON-구표시.png")
        page.screenshot(path=s1)
        print("shot:", s1, page.evaluate("() => document.getElementById('chunkCounter').textContent"))

        # 구 단위 받아쓰기
        page.click('.qtype[data-qtype="dictation"]')
        page.wait_for_timeout(300)
        page.click("#collapseBtn")          # 플레이어를 접어 구 표시와 받아쓰기를 한 화면에
        page.wait_for_timeout(400)
        page.evaluate("() => window.scrollTo(0, 130)")
        page.wait_for_timeout(400)
        page.evaluate("() => window.scrollTo(0, 130)")
        page.wait_for_timeout(300)
        print("scrollY", page.evaluate("() => Math.round(window.scrollY)"))
        s2 = os.path.join(SHOTS, "06-구단위-받아쓰기.png")
        page.screenshot(path=s2)
        print("shot:", s2, page.evaluate("""() => {
          const S = window.__shadow; const c = S.video.sentences[S.idx].chunks[S.chunkIdx];
          return c.en; }"""))

        # 전체 페이지(참고)
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        s3 = os.path.join(SHOTS, "07-끊어듣기-전체.png")
        page.screenshot(path=s3, full_page=True)
        print("shot:", s3)
        browser.close()
    if httpd:
        httpd.shutdown()


if __name__ == "__main__":
    main()
