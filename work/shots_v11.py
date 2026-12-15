#!/usr/bin/env python3
"""v11 최종 스크린샷(390x844 모바일 뷰포트) — 라이브 URL 기준.

저장 위치: /workspace/browser/english-shadow-<화면>-2026-12-15.png
"""
import os
from playwright.sync_api import sync_playwright

LIVE = "https://kjhdo.github.io/english-shadow/"
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SHOTS = os.path.abspath(os.path.join(ROOT, "..", "browser"))
UA = ("Mozilla/5.0 (Linux; Android 14; SM-S928N) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36")

SEED = {
    "done": {"C5JPw3qKCP8:0": True, "C5JPw3qKCP8:1": True, "C5JPw3qKCP8:2": True},
    "book": {"ArlsU2_cUbg:3": True, "lqSSqVLjvUg:0": True},
    "scores": {}, "last": {"office": 3},
}


def shot(page, name):
    path = os.path.join(SHOTS, "english-shadow-%s-2026-12-15.png" % name)
    page.screenshot(path=path)
    print("shot:", path)


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=[
            "--autoplay-policy=no-user-gesture-required", "--mute-audio",
            "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
        ])
        ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                            is_mobile=True, has_touch=True, locale="ko-KR", user_agent=UA)
        ctx.grant_permissions(["microphone"], origin="https://kjhdo.github.io")
        page = ctx.new_page()
        page.goto(LIVE, wait_until="load")
        page.evaluate("(s) => { localStorage.setItem('shadow.v1', s); }", SEED)
        page.reload(wait_until="load")
        page.wait_for_timeout(2000)
        shot(page, "home")

        page.click(".hero-cta")
        page.wait_for_timeout(2500)
        shot(page, "practice-listen")

        page.click("#revealBtn")
        page.wait_for_timeout(600)
        shot(page, "practice-reveal")

        # 녹음 → 정지 → 내 녹음/원어민 비교 버튼이 보이는 위치까지 스크롤
        page.click("#recordBtn")
        page.wait_for_timeout(1400)
        page.click("#recordBtn")
        page.wait_for_timeout(900)
        page.evaluate("""() => {
            const el = document.querySelector('#recPreview');
            el.scrollIntoView({ block: 'center' });
        }""")
        page.wait_for_timeout(500)
        shot(page, "practice-speak")

        # 문장 목록 시트
        page.evaluate("() => window.scrollTo(0, 0)")
        page.wait_for_timeout(300)
        page.click("#listBtn")
        page.wait_for_timeout(600)
        shot(page, "list-sheet")
        page.click("#listClose")
        page.wait_for_timeout(300)

        # 복습
        page.click("#backHome")
        page.wait_for_timeout(500)
        page.click("#openReview")
        page.wait_for_timeout(600)
        shot(page, "review")

        # 내 영상 추가 모달
        page.click("#reviewBack")
        page.wait_for_timeout(400)
        page.click("#openAdd")
        page.wait_for_timeout(500)
        shot(page, "add-sheet")

        print("errors:", page.evaluate("() => window.__shadowErrors"))
        b.close()


if __name__ == "__main__":
    main()
