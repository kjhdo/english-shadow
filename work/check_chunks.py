#!/usr/bin/env python3
"""data.js 의 chunks 무결성을 검사하고 통계를 출력한다.

검사 항목
 1. 모든 구의 start < end, 문장 안에 들어 있음
 2. 시작·끝이 문장 시작·끝과 정확히 일치
 3. 시간이 겹치지 않고 오름차순
 4. 구 텍스트를 이어 붙이면 원문과 같음(공백 정규화)
 5. 통계: 편당 구 개수, 평균/최대 구 길이(초), 구당 단어 수

사용: python3 work/check_chunks.py [data.js 경로]
"""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT = os.path.join(HERE, "..", "data.js")
EPS = 0.005


def norm(s):
    return " ".join(str(s).split())


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    raw = open(path, encoding="utf-8").read()
    videos = json.loads(raw[raw.index("["): raw.rindex("]") + 1])

    problems, all_durs, all_words = [], [], []
    print("%-13s %6s %7s %7s %7s %7s %6s %5s" %
          ("video", "sent", "chunks", "avg-s", "max-s", "min-s", "w/avg", "w/max"))
    for v in videos:
        n_sent = n_chunk = 0
        durs, words, per = [], [], []
        for si, s in enumerate(v["sentences"]):
            n_sent += 1
            cs = s.get("chunks")
            tag = "%s#%d" % (v["id"], si)
            if not isinstance(cs, list) or not cs:
                problems.append("%s: chunks 없음" % tag)
                continue
            if abs(cs[0]["start"] - s["start"]) > EPS:
                problems.append("%s: 첫 구 start %.2f != 문장 start %.2f" % (tag, cs[0]["start"], s["start"]))
            if abs(cs[-1]["end"] - s["end"]) > EPS:
                problems.append("%s: 끝 구 end %.2f != 문장 end %.2f" % (tag, cs[-1]["end"], s["end"]))
            joined = ""
            for k, c in enumerate(cs):
                n_chunk += 1
                if not (c["start"] < c["end"]):
                    problems.append("%s chunk %d: start >= end" % (tag, k))
                if c["start"] < s["start"] - EPS or c["end"] > s["end"] + EPS:
                    problems.append("%s chunk %d: 문장 범위 밖 (%.2f~%.2f)" % (tag, k, c["start"], c["end"]))
                if k and c["start"] < cs[k - 1]["end"] - EPS:
                    problems.append("%s chunk %d: 앞 구와 겹침" % (tag, k))
                if k and c["start"] < cs[k - 1]["start"]:
                    problems.append("%s chunk %d: 순서 어긋남" % (tag, k))
                joined = (joined + " " + c["en"]).strip()
                durs.append(c["end"] - c["start"])
                words.append(len(c["en"].split()))
            if norm(joined) != norm(s["en"]):
                problems.append("%s: 이어 붙인 텍스트가 원문과 다름\n  원문: %s\n  합침: %s" % (tag, norm(s["en"]), norm(joined)))
            per.append(len(cs))
        all_durs += durs
        all_words += words
        print("%-13s %6d %7d %7.2f %7.2f %7.2f %6.1f %5d" %
              (v["id"], n_sent, n_chunk, statistics.mean(durs), max(durs), min(durs),
               statistics.mean(words), max(words)))
        print("%-13s   문장당 구 평균 %.1f개 / 최대 %d개" % ("", statistics.mean(per), max(per)))

    print("\n전체 %d개 구 · 평균 %.2f초 · 중앙값 %.2f초 · 최대 %.2f초 · 3초 초과 %d개" %
          (len(all_durs), statistics.mean(all_durs), statistics.median(all_durs),
           max(all_durs), sum(1 for d in all_durs if d > 3.0)))
    print("문제 %d건" % len(problems))
    for p in problems:
        print("  -", p)
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
