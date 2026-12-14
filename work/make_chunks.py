#!/usr/bin/env python3
"""data.js 의 각 문장(sentence)에 구(phrase) 단위 chunks 를 생성해 넣는다.

- 문장을 자연스러운 호흡 단위(보통 2~4단어)로 나눈다.
  경계 우선순위: 문장부호(. ? ! … , ; : " ...) > 화자 전환(/) > 인용부호 >
  접속사 > 전치사구 > 새 절의 주어.
- 시간은 원래 cue 의 start~end 안에서 단어 수·철자(음절 대용) 비중으로 비례 배분하고,
  구 사이에는 0.05~0.12초의 짧은 간격을 둔다. 앞뒤 여백은 첫/끝 구에 붙는다.
- 텍스트는 원문 표기 그대로(단어 변형 없음), 공백만 정리한다.

사용: python3 work/make_chunks.py [data.js 경로]
      python3 work/make_chunks.py --dry [data.js 경로]   # 파일을 쓰지 않고 결과만 출력
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT = os.path.join(HERE, "..", "data.js")

# ---- 경계 판정용 어휘 -------------------------------------------------------
CONJ = set("""and but so or because if when while whereas that which who whom whose
though although since unless until whenever where before after as""".split())
PREP = set("""in on at for to with from about of by into over under between during
through without around like near up down out off than""".split())
MARKER = set("""well okay ok oh yeah yes no right now then actually seriously anyway hey
wait um uh please thanks excuse sorry""".split())
PRONOUN = set("""i i'm i'll i've i'd you you're you'll he she it it's we they we're
that's there's there this these those""".split())
# 이 단어 뒤에서는 (문장부호가 아닌 한) 끊지 않는다: 관사·전치사·접속사·조동사·한정사
LEFT_ATTACH = CONJ | PREP | set("""a an the my your his her its our their this these
those not no nor do does did have has had will would can could should may might must
is are was were be been am very really just too quite""".split())

ABBREV = {"mr.", "mrs.", "ms.", "dr.", "st.", "jr.", "sr.", "vs.", "etc.", "ok."}
# 구를 이 단어로 시작하면 어색하다: 관사·be동사·부정어·of
RIGHT_AVOID = {"be", "been", "being", "not", "of"}
# 구를 이 단어로 끝내면 어색하다: 관사·한정사·전치사·접속사·조동사
LEFT_BAD = LEFT_ATTACH | {"this", "these", "those", "the", "a", "an"}


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def has_terminal_punct(w):
    """문장 중간의 마침표/물음표/느낌표/말줄임 (인용부호가 뒤에 붙어도 인정)."""
    core = re.sub(r'["\'”’)]+$', "", w)
    if core.lower() in ABBREV:
        return False
    return bool(re.search(r"(\.\.\.|…|[.!?])$", core))


def boundary_reward(words, i, limit=None):
    """words[i] 와 words[i+1] 사이에서 끊는 것이 얼마나 자연스러운가.

    limit: 지금 나누는 덩어리의 끝 인덱스(그 너머는 다른 덩어리).
    """
    limit = len(words) if limit is None else limit
    w, x = words[i], words[i + 1]
    if w == "/" or x == "/":
        return 7.0
    if has_terminal_punct(w):
        return 6.0                      # 문장 안의 마침표·물음표 = 확실한 경계
    reward = 0.0
    if re.search(r"[,;:—]$", w):
        reward = 1.8                    # 쉼표
    elif w.endswith('"') or x.startswith('"'):
        reward = 1.4                    # 인용 시작·끝
    if reward:
        return reward                   # 문장부호 경계는 다른 신호보다 우선
    nw, nx = norm(w), norm(x)
    # 아래는 문장부호 경계가 없을 때의 보조 신호 — 어색한 자리는 음수로 막는다.
    if nx in RIGHT_AVOID:
        return -1.2
    if nw in LEFT_BAD:
        return -1.5                     # 관사·전치사·접속사 바로 뒤에서는 끊지 않는다
    if x[:1].isupper() and nx not in ("i", "i'm", "i'll", "i've", "i'd"):
        return -1.0                     # 고유명사·인용 시작 앞은 피한다
    add = 0.0
    if nx in CONJ:
        add = 1.2
    elif nx in PREP and i + 2 < limit:
        add = 0.8                   # 전치사구가 최소 두 단어는 이어질 때만
    elif nx in MARKER:
        add = 0.9
    elif nx in PRONOUN:
        add = 0.4
    return max(reward, add)


def split_points(words):
    """문장부호·화자 전환에서 먼저 끊는다. 반환: 덩어리별 (start, end) 인덱스."""
    n = len(words)
    tail_only = {"/", "...", "…", "—", "--"}
    spans, cur = [], 0
    for i, w in enumerate(words):
        if i == n - 1:
            break
        nxt = words[i + 1]
        if w == "/" or has_terminal_punct(w):
            end = i + 1
            # 화자 기호·말줄임은 앞 덩어리에 붙인다(단독 구가 되지 않도록).
            while end < n - 1 and words[end] in tail_only and not words[end + 1] in tail_only:
                end += 1
            spans.append((cur, end))
            cur = end
    spans.append((cur, n))
    return [s for s in spans if s[1] > s[0]]


def split_span(words, a, b):
    """한 덩어리(words[a:b])를 구 경계로 다시 나눈다."""
    n = b - a
    if n <= 4:
        return [(a, b)]

    if n <= 8:                       # 5~8단어: 뚜렷한 경계가 있을 때만 한 번 끊는다
        best = None
        for j in range(a + 2, b - 1):
            left, right = j - a, b - j
            if left > 6 or right > 6:
                continue
            r = boundary_reward(words, j - 1, b)
            if r < 1.0:
                continue
            key = (r, -abs((j - a) - n / 2.0))
            if best is None or key > best[0]:
                best = (key, j)
        if best is None:
            return [(a, b)]
        j = best[1]
        return [(a, j), (j, b)]

    if n <= 10:                      # 9~10단어는 한 번 끊는다: 양쪽 2~6단어
        best = None
        for j in range(a + 2, b - 1):
            left, right = j - a, b - j
            if left > 6 or right > 6:
                continue
            r = boundary_reward(words, j - 1, b)
            if r < 0.8:
                continue
            key = (r, -abs((j - a) - n / 2.0))
            if best is None or key > best[0]:
                best = (key, j)
        if best is None:              # 경계 신호가 없으면 어색하지 않은 중간에서
            for j in range(a + 2, b - 1):
                left, right = j - a, b - j
                if left > 6 or right > 6:
                    continue
                dirty = (norm(words[j - 1]) in LEFT_BAD) + (norm(words[j]) in RIGHT_AVOID)
                key = (-dirty, -abs((j - a) - n / 2.0))
                if best is None or key > best[0]:
                    best = (key, j)
            if best is None:
                return [(a, b)]
        j = best[1]
        return [(a, j), (j, b)]

    # 긴 덩어리: 앞에서부터 2~5단어씩, 경계 신호가 강한 자리를 고른다.
    out, i = [], a
    pref = {2: 0.0, 3: 0.45, 4: 0.4, 5: 0.1}
    while i < b:
        if b - i <= 5:
            out.append((i, b))
            break
        best = None
        strong = [j for j in range(i + 2, min(i + 6, b - 1) + 1)
                  if b - j >= 2 and boundary_reward(words, j - 1, b) >= 1.5]
        if strong:
            j = strong[0]
            out.append((i, j))
            i = j
            continue
        for j in range(i + 2, min(i + 5, b - 1) + 1):
            rest = b - j
            if rest < 2:
                continue
            # 한 수 앞을 본다: 지금 짧게 끊으면 다음 경계가 더 좋은지
            ahead = max([boundary_reward(words, k - 1, b)
                         for k in range(j + 2, min(j + 5, b - 1) + 1)] or [0.0])
            key = (boundary_reward(words, j - 1, b) + pref.get(j - i, 0.0) + 0.6 * max(0.0, ahead),
                   -abs((j - i) - 3.5))
            if best is None or key > best[0]:
                best = (key, j)
        if best is None:
            out.append((i, b))
            break
        j = best[1]
        out.append((i, j))
        i = j
    return out


def segment(words):
    """단어 목록 -> 구 범위 목록 [(i, j), ...]"""
    n = len(words)
    if not n:
        return []
    out = []
    for a, b in split_points(words):
        out.extend(split_span(words, a, b))
    return out


MIN_CS = 38          # 한 구 최소 길이(0.38초) — 유튜브 시킹 오차를 감안한 하한
GAP_CS = 7           # 구 사이 간격 0.07초


def merge_shortest(pieces):
    """길이가 가장 짧은 이웃 두 구를 합친다(비중 계산은 다시 한다)."""
    k = min(range(len(pieces) - 1), key=lambda x: (pieces[x]["w"] + pieces[x + 1]["w"], x))
    return pieces[:k] + [{
        "text": pieces[k]["text"] + " " + pieces[k + 1]["text"],
        "w": pieces[k]["w"] + pieces[k + 1]["w"],
    }] + pieces[k + 2:]


def allocate(start, end, pieces):
    """[start, end] 를 pieces 비중대로 centisecond 정수로 배분한다."""
    cs_start = int(round(start * 100))
    cs_end = int(round(end * 100))
    total = cs_end - cs_start

    # 너무 짧은 cue 는 최소 길이(MIN_CS)를 확보할 때까지 구를 합친다.
    while len(pieces) > 1:
        gap = GAP_CS if total >= len(pieces) * MIN_CS + (len(pieces) - 1) * GAP_CS else 5
        speech = total - (len(pieces) - 1) * gap
        tot_w = float(sum(p["w"] for p in pieces)) or 1.0
        if speech * min(p["w"] for p in pieces) / tot_w >= MIN_CS:
            break
        pieces = merge_shortest(pieces)

    n = len(pieces)
    if n <= 1:
        return [(cs_start, cs_end)], pieces

    gap = GAP_CS
    while n > 1 and total - (n - 1) * gap < n * MIN_CS:
        gap = max(5, gap - 1)
    speech = total - (n - 1) * gap
    weights = [p["w"] for p in pieces]
    tot_w = float(sum(weights)) or 1.0

    durs, acc = [], 0
    for k in range(n):
        d = int(round(speech * (sum(weights[: k + 1]) / tot_w))) - acc
        acc += d
        durs.append(d)
    leftover = speech - sum(durs)
    if leftover:
        durs[max(range(n), key=lambda k: weights[k])] += leftover

    spans, cur = [], cs_start
    for k, d in enumerate(durs):
        spans.append((cur, cur + d))
        cur = cur + d + (gap if k < n - 1 else 0)
    spans[-1] = (spans[-1][0], cs_end)          # 마지막 구는 문장 끝에 정확히 붙인다
    return spans, pieces


def word_weight(tok):
    if tok == "/":
        return 0
    letters = len(re.sub(r"[^A-Za-z0-9]", "", tok))
    return max(1, letters) + 1        # 짧은 기능어도 최소 호흡은 갖도록


def make_chunks(text, start, end):
    words = str(text).split()
    pieces = []
    for i, j in segment(words):
        piece = words[i:j]
        pieces.append({
            "text": " ".join(piece),
            "w": max(1, sum(word_weight(t) for t in piece)),
        })
    spans, pieces = allocate(start, end, pieces)
    return [
        {
            "start": round(spans[k][0] / 100.0, 2),
            "end": round(spans[k][1] / 100.0, 2),
            "en": pieces[k]["text"],
        }
        for k in range(len(pieces))
    ]


def load(path):
    raw = open(path, encoding="utf-8").read()
    i = raw.index("window.VIDEOS")
    head = raw[:i]
    body = raw[raw.index("[", i): raw.rindex("]") + 1]
    tail = raw[raw.rindex("]") + 1:]
    return head, json.loads(body), tail


def dump(path, head, videos, tail):
    out = head + "window.VIDEOS = " + json.dumps(videos, ensure_ascii=False, indent=2) + tail
    open(path, "w", encoding="utf-8").write(out)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry" in sys.argv
    path = args[0] if args else DEFAULT
    head, videos, tail = load(path)
    for v in videos:
        for s in v["sentences"]:
            s["chunks"] = make_chunks(s["en"], s["start"], s["end"])
    if dry:
        for v in videos:
            print("###", v["id"])
            for s in v["sentences"]:
                print("  %.2f-%.2f | %s" % (s["start"], s["end"], s["en"]))
                for c in s["chunks"]:
                    print("      %.2f-%.2f (%.2fs) %s" % (c["start"], c["end"], c["end"] - c["start"], c["en"]))
        return
    dump(path, head, videos, tail)
    print("chunks written to", os.path.normpath(path))


if __name__ == "__main__":
    main()
