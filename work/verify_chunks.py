#!/usr/bin/env python3
"""셰도우 끊어 듣기 검증 하네스 (로컬/라이브 공용, 390px 모바일 뷰포트).

4편 모두에서
 1. 끊어 듣기 ON: 구 순서 재생, 화면 텍스트가 구 단위로 바뀌는지
 2. ↻ 반복 · ◀ ▶ 앞뒤 이동
 3. 받아쓰기가 현재 구 단위로 채점되는지
 4. OFF: 기존 문장 단위 재생 그대로인지
 5. 문장 이동·새로고침 후 토글 유지(localStorage)
 6. window.__shadowErrors 0건

사용:
  python3 work/verify_chunks.py           # 로컬 http 서버(8899)
  python3 work/verify_chunks.py --live    # https://kjhdo.github.io/english-shadow/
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
PORT = 8899
LIVE = "https://kjhdo.github.io/english-shadow/"


def serve():
    handler = partial(SimpleHTTPRequestHandler, directory=ROOT)
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


STUB = """() => {
  // 유튜브 재생이 막힌 헤드리스 환경에서도 구 순서 로직을 그대로 돌려 보기 위한 가짜 플레이어.
  const S = window.__shadow;
  S.fake = { t: 0, playing: false, last: performance.now(), log: [] };
  S.player = {
    getCurrentTime: () => {
      const f = S.fake, now = performance.now();
      if (f.playing) f.t += (now - f.last) / 1000;
      f.last = now;
      return f.t;
    },
    seekTo: (t) => { S.fake.t = t; S.fake.last = performance.now(); S.fake.log.push(["seek", performance.now(), t]); },
    playVideo: () => { S.fake.playing = true; S.fake.last = performance.now(); S.playing = true;
                       S.fake.log.push(["play", performance.now(), S.fake.t]); },
    pauseVideo: () => { S.fake.playing = false; S.playing = false;
                        S.fake.log.push(["pause", performance.now(), S.fake.t]); },
    setPlaybackRate: () => {},
    getPlayerState: () => 1,
    cueVideoById: () => {},
    loadVideoById: () => {}
  };
  S.playerReady = true;
  window.__shadowErrors.length = 0;      // 스텁 주입 전 오류는 집계에서 뺀다
  return true;
}"""


def st(page):
    return page.evaluate("""() => {
      const S = window.__shadow;
      const $ = (id) => document.getElementById(id);
      return {
        chunkMode: S.chunkMode, chunkIdx: S.chunkIdx, idx: S.idx,
        segStart: S.segStart, segEnd: S.segEnd, playing: S.playing,
        tab: S.tab, qtype: S.qtype,
        chunkText: $('chunkText').textContent, counter: $('chunkCounter').textContent,
        chunkVisible: !$('chunkNow').classList.contains('hidden'),
        blind: document.getElementById('nowCard').classList.contains('blind'),
        nowEnHidden: $('nowEn').classList.contains('hidden'),
        nowEn: $('nowEn').textContent,
        quiz: S.quiz ? { words: S.quiz.words, sig: S.quiz.sig,
                         blankWords: (S.quiz.spans||[]).map(s=>S.quiz.words.slice(s.start,s.start+s.len).join(' ')) } : null,
        errors: window.__shadowErrors.slice()
      };
    }""")


def open_card(page, k):
    page.evaluate("""() => {
      const p = document.getElementById('practice');
      if (!p.classList.contains('hidden')) document.getElementById('backHome').click();
      const acc = document.querySelector('.accent-chip[data-accent="all"]');
      if (acc) acc.click();
    }""")
    page.wait_for_timeout(200)
    page.evaluate("(k) => document.querySelectorAll('#videoList .video-card')[k].click()", k)
    page.wait_for_timeout(500)


def main():
    live = "--live" in sys.argv
    httpd = None
    url = LIVE
    if not live:
        httpd = serve()
        url = "http://127.0.0.1:%d/index.html" % PORT

    report = {"url": url, "videos": []}
    ok = True

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", "--mute-audio"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, locale="ko-KR")
        page = ctx.new_page()
        page.goto(url, wait_until="load")
        page.wait_for_timeout(1500)

        vids = page.evaluate("() => window.VIDEOS.map(v => ({id: v.id}))")
        real_play = None

        for k, v in enumerate(vids):
            open_card(page, k)
            entry = {"id": v["id"],
                     "opened": page.evaluate("() => window.__shadow.video && window.__shadow.video.id")}

            # 구가 가장 많은 문장으로 이동(문장 목록 클릭)
            page.evaluate("""() => {
              const S = window.__shadow;
              let best = 0, n = -1;
              S.video.sentences.forEach((s, i) => { const c = (s.chunks||[]).length; if (c > n) { n = c; best = i; } });
              document.querySelectorAll('#sentenceList li')[best].click();
            }""")
            page.wait_for_timeout(300)

            if not page.evaluate("() => window.__shadow.chunkMode"):
                page.click("#chunkBtn")
                page.wait_for_timeout(200)
            s = st(page)
            entry["on"] = {"chunkVisible": s["chunkVisible"], "nowEnHidden": s["nowEnHidden"],
                           "counter": s["counter"], "chunkText": s["chunkText"]}

            # 실제 유튜브 재생 시도 → 안 되면 스텁으로 로직 검증
            page.click("#playBtn")
            page.wait_for_timeout(1500)
            s = st(page)
            entry["youtube_plays"] = bool(s["playing"])
            if real_play is None:
                real_play = bool(s["playing"])
            if not s["playing"]:
                page.evaluate(STUB)
                page.evaluate("() => { const S = window.__shadow; S.chunkIdx = 0; S.segEnd = null; }")
                page.evaluate("() => document.getElementById('chunkBtn').click()")  # OFF/ON 으로 0번 구 렌더
                page.evaluate("() => document.getElementById('chunkBtn').click()")
                page.wait_for_timeout(150)
                page.click("#playBtn")

            seq, stops = [], []
            for _ in range(32):
                page.wait_for_timeout(230)
                s = st(page)
                item = [s["chunkIdx"], s["chunkText"], s["segStart"], s["segEnd"], s["playing"]]
                if not seq or seq[-1][:2] != item[:2]:
                    seq.append(item)
            entry["play_seq"] = seq
            entry["chunk_advance_ok"] = (len(seq) > 1
                                         and all(seq[i][0] <= seq[i + 1][0] for i in range(len(seq) - 1)))
            entry["text_follows_chunk"] = len({x[1] for x in seq}) > 1
            # 마지막 구까지 재생하고 나면 멈추는지 기다린다
            n_ch = page.evaluate("() => window.__shadow.video.sentences[window.__shadow.idx].chunks.length")
            deadline = time.time() + 25
            while time.time() < deadline:
                s = st(page)
                if s["chunkIdx"] == n_ch - 1 and not s["playing"]:
                    break
                page.wait_for_timeout(200)
            entry["ended"] = {"chunkIdx": s["chunkIdx"], "counter": s["counter"], "playing": s["playing"],
                              "stopped_at_end": (s["chunkIdx"] == n_ch - 1 and not s["playing"])}
            log = page.evaluate("() => (window.__shadow.fake && window.__shadow.fake.log) || []")
            gaps = [round(log[i + 1][1] - log[i][1]) for i in range(len(log) - 1)
                    if log[i][0] == "pause" and log[i + 1][0] in ("seek", "play")]
            entry["gap_ms"] = gaps

            # ◀ ▶ / ↻ (마지막 구에서 시작)
            n = page.evaluate("() => window.__shadow.video.sentences[window.__shadow.idx].chunks.length")
            page.evaluate("() => document.getElementById('chunkPrev').click()")
            page.wait_for_timeout(150)
            a = st(page)
            page.evaluate("() => document.getElementById('chunkNext').click()")
            page.wait_for_timeout(150)
            b = st(page)
            page.evaluate("() => document.getElementById('chunkPrev').click()")
            page.wait_for_timeout(150)
            page.click("#chunkReplay")
            page.wait_for_timeout(250)
            d = st(page)
            chunk_span = page.evaluate("""() => {
              const S = window.__shadow;
              const c = S.video.sentences[S.idx].chunks[S.chunkIdx];
              return [c.start, c.end];
            }""")
            entry["nav"] = {"n": n, "prev": [a["counter"], a["chunkText"]], "nextBack": b["counter"],
                            "replay": [d["segStart"], d["segEnd"]],
                            "replay_is_chunk": abs((d["segStart"] or -9) - chunk_span[0]) < 0.01
                                               and abs((d["segEnd"] or -9) - chunk_span[1]) < 0.01}

            # 구 단위 받아쓰기
            page.click('.qtype[data-qtype="dictation"]')
            page.wait_for_timeout(250)
            s = st(page)
            chunk_text = page.evaluate("""() => {
              const S = window.__shadow;
              const c = S.video.sentences[S.idx].chunks[S.chunkIdx];
              return c ? c.en : null;
            }""")
            entry["dictation"] = {"chunk": chunk_text, "quizWords": s["quiz"]["words"],
                                  "blankWords": s["quiz"]["blankWords"],
                                  "is_chunk_scope": " ".join(s["quiz"]["words"]) == " ".join(chunk_text.split())}
            filled = page.evaluate("""() => {
              const S = window.__shadow;
              const inputs = [...document.querySelectorAll('#dictLine .dict-input')];
              const spans = S.quiz.spans;
              inputs.forEach((el, k) => {
                const sp = spans[k];
                el.value = S.quiz.words.slice(sp.start, sp.start + sp.len).join(' ');
                el.dispatchEvent(new Event('input'));
              });
              return inputs.length;
            }""")
            page.click("#checkDictBtn")
            page.wait_for_timeout(300)
            fb = page.evaluate("() => { const f = document.getElementById('quizFeedback'); return {cls: f.className, text: f.textContent.slice(0,90)}; }")
            entry["dictation_check"] = {"inputs": filled, "feedback": fb}
            entry["dictation_ok"] = "ok" in fb["cls"].split() or "정답" in fb["text"]

            # 받아쓰기 탭에서 다음 구로 넘기면 빈칸 대상도 그 구로 바뀌는지
            page.evaluate("() => document.getElementById('chunkNext').click()")
            page.wait_for_timeout(250)
            s2 = st(page)
            entry["dictation_follows"] = {"chunk": page.evaluate("""() => {
                    const S = window.__shadow; const c = S.video.sentences[S.idx].chunks[S.chunkIdx];
                    return c ? c.en : null; }"""),
                  "quizWords": s2["quiz"] and s2["quiz"]["words"]}

            # OFF 회귀
            page.click("#chunkBtn")
            page.wait_for_timeout(200)
            s = st(page)
            sent = page.evaluate("() => { const x = window.__shadow.video.sentences[window.__shadow.idx]; return [x.start, x.end]; }")
            page.click("#playBtn")
            page.wait_for_timeout(400)
            s2 = st(page)
            entry["off"] = {"chunkVisible": s["chunkVisible"], "nowEnHidden": s["nowEnHidden"], "blind": s["blind"],
                            "seg": [s2["segStart"], s2["segEnd"]], "sent": sent,
                            "seg_is_sentence": abs((s2["segStart"] or -9) - sent[0]) < 0.01
                                               and abs((s2["segEnd"] or -9) - sent[1]) < 0.01}

            entry["errors"] = s2["errors"]
            report["videos"].append(entry)
            ok = ok and entry["chunk_advance_ok"] and entry["text_follows_chunk"] and entry["dictation_ok"] \
                and entry["dictation"]["is_chunk_scope"] and entry["off"]["seg_is_sentence"] and not entry["errors"]

        # 토글 유지: 마지막 영상에서 ON 으로 두고 새로고침
        page.click("#chunkBtn")
        page.wait_for_timeout(200)
        on_before = page.evaluate("() => window.__shadow.chunkMode")
        page.reload(wait_until="load")
        page.wait_for_timeout(1200)
        on_after = page.evaluate("() => window.__shadow.chunkMode")
        btn = page.evaluate("() => document.getElementById('chunkBtn').textContent")
        report["persist"] = {"before": on_before, "after": on_after, "button": btn}
        ok = ok and on_before and on_after

        report["youtube_plays"] = real_play
        report["final_errors"] = page.evaluate("() => window.__shadowErrors.slice()")
        browser.close()
    if httpd:
        httpd.shutdown()

    print(json.dumps(report, ensure_ascii=False, indent=1))
    print("\nALL OK" if ok else "\nSOME CHECKS FAILED")


if __name__ == "__main__":
    main()
