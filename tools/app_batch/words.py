#!/usr/bin/env python3
"""words.py <slug> -> studio/src/videos/<slug>/words.json: estimated frame (relative to the line's start) of every spoken word.

Format: {"<scene id>:<line index 0-based>": [["word", frame], ...], "<scene>:<i>:segs": [[start, end], ...]}
How: ffmpeg silencedetect splits each line's WAV into speech segments; each word's letter-count position is mapped onto the
speech time (silences skipped), so a word after a pause lands after the pause.
ponytail: estimate within ~0.2 s; a forced aligner would be exact, add one if this proves too coarse.
"""
import difflib, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
slug = sys.argv[1]
tl = json.loads((ROOT / f'studio/public/{slug}/timeline.json').read_text())
fps = tl['fps']


def segments(wav):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(wav), '-af', 'silencedetect=noise=-35dB:d=0.18', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    h, m, sec = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()
    dur = 3600 * int(h) + 60 * int(m) + float(sec)
    starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]
    ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    segs, t = [], 0.0
    for s, e in zip(starts, ends + [dur] * (len(starts) - len(ends))):
        if s - t > 0.05: segs.append([t, s])
        t = e
    if dur - t > 0.05: segs.append([t, dur])
    return segs or [[0, dur]]


def words(text):
    text = re.sub(r'<long pause>|<short pause>', ' | ', text)
    text = re.sub(r'<[^>]+>', ' ', text)
    out = []
    for tok in text.split():
        if tok == '|':
            if out: out[-1][1] = True
            continue
        w = re.sub(r"[^\w'-]", '', tok).lower()
        if w: out.append([w, bool(re.search(r'[,.;:!?]$', tok))])
    return out


def split(ws, segs):
    """Give each speech segment a run of whole words (DP: segment time share ~ letter share; a break after
    punctuation is preferred). Returns per-word (segment index, offset fraction inside that segment's letters)."""
    segs = [list(x) for x in segs]
    while len(segs) > max(1, len(ws)):  # more pauses than words: merge across the shortest gap
        k = min(range(len(segs) - 1), key=lambda j: segs[j + 1][0] - segs[j][1])
        segs[k][1] = segs[k + 1][1]; del segs[k + 1]
    n, m = len(ws), len(segs)
    ch = [len(w) + 1 for w, _ in ws]; C = sum(ch) or 1
    pre = [0]
    for c in ch: pre.append(pre[-1] + c)
    D = sum(b - a for a, b in segs) or 1
    INF = float('inf'); best = [[INF] * (n + 1) for _ in range(m + 1)]; back = [[0] * (n + 1) for _ in range(m + 1)]
    best[0][0] = 0
    for j in range(1, m + 1):
        d = (segs[j - 1][1] - segs[j - 1][0]) / D
        for e in range(j, n - (m - j) + 1):
            for b in range(j - 1, e):
                if best[j - 1][b] == INF: continue
                cost = best[j - 1][b] + (d - (pre[e] - pre[b]) / C) ** 2 - (0.01 if e < n and ws[e - 1][1] else 0)
                if cost < best[j][e]: best[j][e], back[j][e] = cost, b
    cuts, e = [], n
    for j in range(m, 0, -1): cuts.append((back[j][e], e)); e = back[j][e]
    cuts.reverse()
    return segs, cuts


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def spell(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    for big, name in ((10 ** 6, 'million'), (1000, 'thousand'), (100, 'hundred')):
        if n >= big: return spell(n // big) + ' ' + name + ('' if n % big == 0 else ' ' + spell(n % big))


def toks(word):  # normalized sub-tokens of one word
    out = []
    for t in re.split(r"[-\s/]+", word.lower()):
        t = re.sub(r"[^a-z0-9']", '', t.replace(',', ''))
        if t.isdigit() and len(t) < 8: out += spell(int(t)).split()
        elif t: out.append(t)
    return out


def snap(t, start, end, segs):
    for a, b in segs:  # a pause onset inside the word -> the word starts there
        if start - 0.1 <= a <= end and a > t: return a
    for (a0, b0), (a1, b1) in zip(segs, segs[1:]):  # never inside a silence
        if b0 <= t < a1: return a1
    return t


def place(ws, segs, wh):
    mine, owner = [], []
    for k, (w, _) in enumerate(ws):
        for t in toks(w) or [w]: mine.append(t); owner.append(k)
    theirs, span = [], []
    for w, a, b in wh:
        for t in toks(w): theirs.append(t); span.append((a, b))
    times = [None] * len(mine)
    for blk in difflib.SequenceMatcher(None, mine, theirs, autojunk=False).get_matching_blocks():
        for d in range(blk.size): times[blk.a + d] = span[blk.b + d]
    known = [i for i, t in enumerate(times) if t]
    if len(known) < max(1, len(mine) // 3): return None  # whisper heard something else: use the DP
    res = []
    for i, t in enumerate(times):
        if t: res.append(snap(t[0], t[0], t[1], segs)); continue
        lo = max([j for j in known if j < i], default=None); hi = min([j for j in known if j > i], default=None)
        a = times[lo][1] if lo is not None else 0.0; b = times[hi][0] if hi is not None else segs[-1][1]
        l0 = lo if lo is not None else -1; h0 = hi if hi is not None else len(mine)
        res.append(snap(a + (b - a) * (i - l0) / (h0 - l0), a, a, segs))
    first = {}
    for i, k in enumerate(owner): first.setdefault(k, res[i])
    rows, last = [], 0.0
    for k, (w, _) in enumerate(ws): last = max(last, first[k]); rows.append([w, round(last * fps)])
    return rows


files = [str(ROOT / 'studio/public' / l['file']) for s in tl['scenes'] for l in s['lines']]
VENV = ROOT / 'studio/out/app_batch/venv/bin/python'  # setup: README.md
try:
    WH = json.loads(subprocess.run([str(VENV), str(Path(__file__).resolve().parent / 'align.py'), *files],
                                   capture_output=True, text=True, check=True).stdout)
except Exception as e:  # no venv / whisper failure: segment DP only
    print('whisper unavailable, using segment DP:', str(e)[:200]); WH = {}

res, used = {}, 0
for s in tl['scenes']:
    for i, l in enumerate(s['lines']):
        f = str(ROOT / 'studio/public' / l['file'])
        segs = segments(f)
        ws = words(l['text'])
        rows = place(ws, segs, WH[f]) if ws and WH.get(f) else None
        used += rows is not None
        if rows is None:
            rows = []
            if ws:
                sg, cuts = split(ws, segs)
                for (a, b), (wb, we) in zip(sg, cuts):
                    tot = sum(len(w) + 1 for w, _ in ws[wb:we]) or 1; acc = 0
                    for w, _ in ws[wb:we]:
                        rows.append([w, round((a + (b - a) * acc / tot) * fps)]); acc += len(w) + 1
        res[f"{s['id']}:{i}"] = rows
        res[f"{s['id']}:{i}:segs"] = [[round(a * fps), round(b * fps)] for a, b in segs]
print(f'whisper-aligned {used}/{len(files)} lines')
out = ROOT / f'studio/src/videos/{slug}/words.json'
out.write_text(json.dumps(res))
print(f'{out}: {sum(1 for k in res if not k.endswith("segs"))} lines')
