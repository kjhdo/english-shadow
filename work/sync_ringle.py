#!/usr/bin/env python3
"""
Ringle Local Browser Sync Pipeline (FluentLab)
----------------------------------------------
Uses the local Aside browser (`aside repl`) to reuse the user's logged-in
Ringle session, fetch recent completed lessons (tutor feedback + AI diagnosis),
store raw snapshots ONLY in the gitignored `.ringle-cache/` directory, and
produce anonymized `weakness-data.js` candidates for FluentLab.

Usage:
  python3 work/sync_ringle.py --check          # Verify login state in Aside browser
  python3 work/sync_ringle.py --login          # Open Ringle sign-in page in Aside browser
  python3 work/sync_ringle.py --limit 5        # Sync recent 5 lessons -> .ringle-cache/
  python3 work/sync_ringle.py --distill        # Anonymize cached raw data -> candidates.json

Security:
  - Raw Ringle data is saved ONLY under `.ringle-cache/` (gitignored).
  - Never commit `.ringle-cache/` or personal call/lesson transcripts to public repos.
"""

import argparse
import json
import os
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".ringle-cache"
RAW_PATH = CACHE_DIR / "ringle_raw.json"
CANDIDATES_PATH = CACHE_DIR / "candidates.json"

RINGLE_HOME = "https://www.ringleplus.com/ko/student/landing/home"
RINGLE_LOGIN = "https://www.ringleplus.com/ko/student/auth/sign-in"
RINGLE_LESSONS = "https://www.ringleplus.com/ko/student/landing/lesson"


def run_aside_repl(js_code: str, title: str, timeout: int = 90) -> str:
    proc = subprocess.run(
        ["aside", "repl", "--title", title, js_code],
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"aside repl failed ({proc.returncode}): {proc.stderr or proc.stdout}")
    return proc.stdout


def extract_json_marker(output: str, marker: str = "__RINGLE_JSON__") -> dict:
    for line in output.splitlines():
        if marker in line:
            payload = line.split(marker, 1)[1].strip()
            return json.loads(payload)
    raise ValueError(f"Marker {marker} not found in aside repl output:\n{output[-1500:]}")


def check_login() -> dict:
    js = f"""
const openTabs = await listBrowserTabs();
const ringleTab = openTabs.find(t => /ringleplus\\.com/i.test(t.url));
if (ringleTab) {{
  await attachBrowserTab(ringleTab.targetId);
  if (/sign-in|login|^https:\\/\\/www\\.ringleplus\\.com\\/ko\\/?$/i.test(page.url())) {{
    await page.goto('{RINGLE_HOME}', {{ waitUntil: 'domcontentloaded' }});
    await sleep(2500);
  }}
}} else {{
  await openTab('{RINGLE_HOME}', {{ waitUntil: 'domcontentloaded' }});
  await sleep(2500);
}}
const url = page.url();
const bodyText = await page.evaluate(() => (document.body?.innerText || '').slice(0, 1200));
const loggedIn = !/sign-in|login/i.test(url) && !/^https:\\/\\/www\\.ringleplus\\.com\\/(ko|en)?\\/?$/i.test(url);
console.log('__RINGLE_JSON__' + JSON.stringify({{ loggedIn, url, sample: bodyText.slice(0, 300) }}));
"""
    out = run_aside_repl(js, "Check Ringle login", timeout=45)
    return extract_json_marker(out)


def open_login_page() -> None:
    subprocess.run(["aside", RINGLE_LOGIN], check=False, timeout=20)
    print(f"Opened Ringle login page in Aside browser: {RINGLE_LOGIN}")
    print("Sign in once in Aside browser, then re-run: python3 work/sync_ringle.py --limit 5")


def fetch_recent_lessons(limit: int = 5) -> dict:
    js = f"""
const captured = [];
const openTabs = await listBrowserTabs();
const ringleTab = openTabs.find(t => /ringleplus\\.com/i.test(t.url));
if (ringleTab) {{
  await attachBrowserTab(ringleTab.targetId);
}} else {{
  await openTab('{RINGLE_HOME}', {{ waitUntil: 'domcontentloaded' }});
}}
page.on('response', async (res) => {{
  try {{
    const u = res.url();
    const ct = res.headers()['content-type'] || '';
    if (!ct.includes('application/json')) return;
    if (!/ringleplus\\.com/i.test(u)) return;
    if (!/lesson|review|feedback|analysis|diagnosis|paraphras|grammar|speech|report/i.test(u)) return;
    const data = await res.json();
    captured.push({{ url: u, status: res.status(), data }});
  }} catch (e) {{}}
}});

await page.goto('{RINGLE_HOME}', {{ waitUntil: 'domcontentloaded' }});
await sleep(3000);
const currentUrl = page.url();
const loggedIn = !/sign-in|login/i.test(currentUrl) && !/^https:\\/\\/www\\.ringleplus\\.com\\/(ko|en)?\\/?$/i.test(currentUrl);
if (!loggedIn) {{
  console.log('__RINGLE_JSON__' + JSON.stringify({{ loggedIn: false, url: currentUrl }}));
}} else {{
  // Collect navigation links to completed lessons / AI analysis pages
  const navLinks = await page.evaluate(() => {{
    return Array.from(document.querySelectorAll('a[href]'))
      .map(a => ({{ text: (a.innerText || '').trim(), href: a.href }}))
      .filter(x => /lesson|review|ai|analysis|report|class|history/i.test(x.href) || /지난 수업|AI 분석|복습|피드백|수업 내역/i.test(x.text))
      .slice(0, 30);
  }});

  // Try navigating to completed lessons page
  const lessonLink = navLinks.find(x => /지난 수업|수업 내역|lesson/i.test(x.text + ' ' + x.href));
  if (lessonLink) {{
    await page.goto(lessonLink.href, {{ waitUntil: 'domcontentloaded' }});
    await sleep(3500);
  }} else {{
    await page.goto('{RINGLE_LESSONS}', {{ waitUntil: 'domcontentloaded' }});
    await sleep(3500);
  }}

  const lessonPageUrl = page.url();
  const lessonDom = await page.evaluate((maxItems) => {{
    const links = Array.from(document.querySelectorAll('a[href]'))
      .map(a => ({{ text: (a.innerText || '').trim().replace(/\\s+/g, ' '), href: a.href }}))
      .filter(x => /lesson|review|analysis|feedback|report/i.test(x.href) && x.text.length > 2)
      .slice(0, maxItems * 4);
    const text = (document.body?.innerText || '').slice(0, 8000);
    return {{ links, text }};
  }}, {limit});

  // Visit up to `limit` unique lesson review/AI analysis URLs
  const detailUrls = [];
  for (const item of lessonDom.links) {{
    if (/\\/(lesson|review|analysis|feedback|report)s?\\/\\d+/i.test(item.href) && !detailUrls.includes(item.href)) {{
      detailUrls.push(item.href);
    }}
    if (detailUrls.length >= {limit}) break;
  }}

  const details = [];
  for (const u of detailUrls) {{
    try {{
      await page.goto(u, {{ waitUntil: 'domcontentloaded' }});
      await sleep(3000);
      const snap = await page.evaluate(() => ({{
        title: document.title,
        text: (document.body?.innerText || '').slice(0, 12000)
      }}));
      details.push({{ url: u, ...snap }});
    }} catch (e) {{
      details.push({{ url: u, error: String(e) }});
    }}
  }}

  console.log('__RINGLE_JSON__' + JSON.stringify({{
    loggedIn: true,
    fetchedAt: new Date().toISOString(),
    homeUrl: currentUrl,
    lessonPageUrl,
    navLinks,
    detailUrls,
    details,
    apiPayloads: captured.slice(0, 40)
  }}));
}}
"""
    out = run_aside_repl(js, "Sync Ringle recent lessons", timeout=120)
    return extract_json_marker(out)


PII_PATTERNS = [
    (re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b"), "[email]"),
    (re.compile(r"\b01[016789]-?\d{3,4}-?\d{4}\b"), "[phone]"),
    (re.compile(r"\b\d{3}-\d{2,4}-\d{4}\b"), "[phone]"),
]


def scrub_pii(text: str) -> str:
    cleaned = text
    for pat, repl in PII_PATTERNS:
        cleaned = pat.sub(repl, cleaned)
    return cleaned.strip()


def distill_candidates(raw: dict) -> dict:
    """Extract anonymized correction/paraphrase/AI metric candidates from raw Ringle data."""
    candidates = {
        "generatedAt": datetime.now().isoformat(),
        "sourceLessons": len(raw.get("details", [])),
        "apiEndpointsFound": sorted({p.get("url", "") for p in raw.get("apiPayloads", [])}),
        "fixes": [],
        "chunks": [],
        "metrics": [],
    }

    # Walk captured JSON payloads for common Ringle feedback fields
    def walk(obj, src_label):
        if isinstance(obj, dict):
            # Look for before/after or original/corrected pairs
            orig = obj.get("original") or obj.get("original_sentence") or obj.get("student_sentence") or obj.get("before")
            corr = obj.get("corrected") or obj.get("corrected_sentence") or obj.get("paraphrase") or obj.get("after") or obj.get("suggestion")
            if isinstance(orig, str) and isinstance(corr, str) and orig.strip() and corr.strip() and orig.strip() != corr.strip():
                candidates["fixes"].append({
                    "wrong": scrub_pii(orig),
                    "answers": [scrub_pii(corr)],
                    "point": scrub_pii(str(obj.get("explanation") or obj.get("comment") or obj.get("reason") or "")),
                    "src": src_label,
                })
            # Look for AI speech metrics (WPM, CAF, level, fillers)
            if any(k in obj for k in ("wpm", "words_per_minute", "ringle_level", "caf_score", "filler_count")):
                metric = {k: obj[k] for k in ("wpm", "words_per_minute", "ringle_level", "caf_score", "filler_count", "complexity", "accuracy", "fluency") if k in obj}
                if metric:
                    metric["src"] = src_label
                    candidates["metrics"].append(metric)
            for v in obj.values():
                walk(v, src_label)
        elif isinstance(obj, list):
            for item in obj:
                walk(item, src_label)

    for payload in raw.get("apiPayloads", []):
        walk(payload.get("data"), payload.get("url", "ringle-api")[:60])

    return candidates


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync Ringle feedback/AI diagnosis via local Aside browser")
    parser.add_argument("--check", action="store_true", help="Check if Ringle is logged in on Aside browser")
    parser.add_argument("--login", action="store_true", help="Open Ringle sign-in page in Aside browser")
    parser.add_argument("--limit", type=int, default=5, help="Max recent lessons to inspect (default: 5)")
    parser.add_argument("--distill", action="store_true", help="Distill cached raw data into anonymized candidates")
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)

    if args.login:
        open_login_page()
        return 0

    if args.distill:
        if not RAW_PATH.exists():
            print(f"No raw cache found at {RAW_PATH}. Run sync first.", file=sys.stderr)
            return 1
        raw = json.loads(RAW_PATH.read_text(encoding="utf-8"))
        cand = distill_candidates(raw)
        CANDIDATES_PATH.write_text(json.dumps(cand, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Distilled candidates -> {CANDIDATES_PATH} (fixes={len(cand['fixes'])}, metrics={len(cand['metrics'])})")
        return 0

    if args.check:
        status = check_login()
        print(json.dumps(status, ensure_ascii=False, indent=2))
        return 0 if status.get("loggedIn") else 2

    data = fetch_recent_lessons(limit=args.limit)
    if not data.get("loggedIn"):
        print("Ringle is NOT logged in on Aside browser.")
        print(f"Current URL: {data.get('url')}")
        print("Run `python3 work/sync_ringle.py --login`, sign in once, and re-run this script.")
        return 2

    RAW_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    cand = distill_candidates(data)
    CANDIDATES_PATH.write_text(json.dumps(cand, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Synced Ringle lessons -> {RAW_PATH}")
    print(f"Distilled candidates  -> {CANDIDATES_PATH}")
    print(f"  detail pages : {len(data.get('details', []))}")
    print(f"  api payloads : {len(data.get('apiPayloads', []))}")
    print(f"  fixes found  : {len(cand['fixes'])}")
    print(f"  metrics found: {len(cand['metrics'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
