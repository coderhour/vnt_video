"""Checks every number in narration.json for the 1 x 8 strip, exactly 3 reds (bank: amc10_counting c2-050)."""
import json, os, re
from itertools import product, combinations
from math import comb
from collections import Counter


def rows(n, r):
    return [c for c in product("RWB", repeat=n) if c.count("R") == r and all(a != b for a, b in zip(c, c[1:]))]


def blocks(n, reds):
    return len([b for b in "".join("R" if i + 1 in reds else "." for i in range(n)).split("R") if b])


def places(n, r):
    return [p for p in combinations(range(1, n + 1), r) if all(b - a > 1 for a, b in zip(p, p[1:]))]


def by_ends(n, r):  # reds on ends -> placements
    d = {0: [], 1: [], 2: []}
    for p in places(n, r):
        d[(1 in p) + (n in p)].append(p)
    return d


choices = [20, 160, 176, 320, 640]
all8 = rows(8, 3)
assert len(all8) == 176 == choices[2]                       # brute force = bank's correct_index 2
per = Counter(tuple(i + 1 for i, x in enumerate(c) if x == "R") for c in all8)
P = places(8, 3)
assert len(P) == 20 and all(per[p] == 2 ** blocks(8, p) for p in P)

# hook: slide the red from square 2 to square 1, and the colorings halve
assert per[2, 4, 7] == 16 and per[1, 4, 7] == 8

# solution 1
d = by_ends(8, 3)
assert d[0] == [(2, 4, 6), (2, 4, 7), (2, 5, 7), (3, 5, 7)]
assert [p[1:] for p in d[1] if p[0] == 1] == [(3, 5), (3, 6), (3, 7), (4, 6), (4, 7), (5, 7)] and len(d[1]) == 12
assert [p[1] for p in d[2]] == [3, 4, 5, 6]
for e, b in ((0, 4), (1, 3), (2, 2)):
    assert all(blocks(8, p) == b for p in d[e])
assert [sum(per[p] for p in d[e]) for e in (0, 1, 2)] == [64, 96, 16] and 64 + 96 + 16 == 176

# solution 2: remove the reds, group by the number of matching neighbor pairs in the W/B row
base = Counter()
for c in all8:
    w = [x for x in c if x != "R"]
    base[sum(a == b for a, b in zip(w, w[1:]))] += 1
assert dict(base) == {0: 40, 1: 80, 2: 48, 3: 8}
rowsk = Counter(sum(a == b for a, b in zip(w, w[1:])) for w in product("WB", repeat=5))
assert [rowsk[k] for k in range(5)] == [2, 8, 12, 8, 2]
assert [comb(6 - k, 3 - k) for k in range(4)] == [20, 10, 4, 1] and 6 * 5 * 4 // 6 == 20
assert all(rowsk[k] * comb(6 - k, 3 - k) == base[k] for k in range(4))

# traps
assert [20, 20 * 2**3, 20 * 2**4, 20 * 2**5] == [choices[0], choices[1], choices[3], choices[4]] and 2**5 == 32

# variant: 1 x 6, exactly 2 reds
v = by_ends(6, 2)
assert [len(v[e]) for e in (2, 1, 0)] == [1, 6, 3]
assert all(blocks(6, p) == 3 - e for e in v for p in v[e])
assert 1 * 2 + 6 * 4 + 3 * 8 == len(rows(6, 2)) == 50 and 50 not in choices
assert v[0] == [(2, 4), (2, 5), (3, 5)]
assert v[1] == [(1, 3), (1, 4), (1, 5), (2, 6), (3, 6), (4, 6)]

# sample colorings drawn on screen (brief.md)
for s in ("WRWRBWRB", "RWBRWBRW", "WRBRWBRW", "BRWRWBRB"):
    assert tuple(s) in all8, s
bad = "BRWWRBRW"                                            # trap E: two whites touch
assert bad.count("R") == 3 and tuple(bad) not in all8 and "WW" in bad

# narration and packaging
here = os.path.dirname(os.path.abspath(__file__))
n = json.load(open(os.path.join(here, "narration.json")))
L = [l for s in n["scenes"] for l in s["lines"]]
assert len(L) <= 60 and len(set(L)) == len(L)
# the captions as shown (tts.py turns number words into digits)
T = json.load(open(os.path.join(here, "../../../public", os.path.basename(here), "timeline.json")))
shown = [l for s in T["scenes"] for l in s["lines"]]
assert [l["text"] for l in shown] == L
for l in shown:
    assert len(l["caption"]) <= 105, (len(l["caption"]), l["caption"])
assert set(n["captions"]) <= set(L)
assert sum("Vantee" in l for l in L) == 1
assert len(n["title"]) <= 60
print("lines:", len(L), "| words:", sum(len(re.findall(r"\w+", l)) for l in L), "| title:", len(n["title"]), "| all checks pass")
