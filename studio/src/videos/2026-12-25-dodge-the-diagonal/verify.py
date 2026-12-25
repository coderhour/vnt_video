"""Checks for 2026-12-25-dodge-the-diagonal (amc_practice_amc10_counting_template:c1-310). Answer 84 (choice B)."""
import json
from itertools import combinations
from math import comb
from pathlib import Path

CHOICES, CORRECT_INDEX = [42, 84, 132, 264, 924], 1


def paths(start, end):
    """Every right/up path from start to end, as a tuple of points."""
    r, u = end[0] - start[0], end[1] - start[1]
    for ups in combinations(range(r + u), u):
        yield points("".join("U" if i in ups else "R" for i in range(r + u)), start)


def points(word, start=(0, 0)):
    pts = [start]
    for c in word:
        x, y = pts[-1]
        pts.append((x + (c == "R"), y + (c == "U")))
    return tuple(pts)


def touches(pts):
    return [p for p in pts if p[0] == p[1]]


# main question, brute force
P = list(paths((0, 0), (6, 6)))
good = [p for p in P if len(touches(p)) == 2]
below = [p for p in good if all(x >= y for x, y in p)]
above = [p for p in good if all(x <= y for x, y in p)]
assert len(P) == 924 and len(good) == CHOICES[CORRECT_INDEX] == 84
assert len(below) == len(above) == 42 and len(below) + len(above) == len(good)
assert {tuple((y, x) for x, y in p) for p in below} == set(above)
assert all(p[1] == (1, 0) and p[-2] == (6, 5) for p in below)

# wrong choices and the hook's payoff
weak = sum(all(x >= y for x, y in p) for p in P)
one_side = sum(all(x >= y for x, y in p) or all(x <= y for x, y in p) for p in P)
assert CHOICES == [42, 84, weak, one_side, len(P)]
assert len(P) - len(good) == 840 == 10 * len(good)

# solution 1 table: strictly below the line, left plus below (columns up to 7 for the variant)
T = {(1, 0): 1}
for y in range(6):
    for x in range(y + 1, 8):
        if (x, y) != (1, 0):
            T[x, y] = T.get((x - 1, y), 0) + T.get((x, y - 1), 0)
rows = [[T[x, y] for x in range(y + 1, 7)] for y in range(6)]
assert rows == [[1] * 6, [1, 2, 3, 4, 5], [2, 5, 9, 14], [5, 14, 28], [14, 42], [42]]

# solution 2: middles (1,0) -> (6,5); bad ones pair with paths (0,1) -> (6,5)
middles = list(paths((1, 0), (6, 5)))
bad = [p for p in middles if touches(p)]
twins = list(paths((0, 1), (6, 5)))


def flip(p):
    k = next(i for i, (x, y) in enumerate(p) if x == y)
    return tuple((y, x) for x, y in p[:k]) + p[k:]


assert len(middles) == comb(10, 5) == 10 * 9 * 8 * 7 * 6 // 120 == 252
assert len(bad) == len(twins) == 10 * 9 * 8 * 7 // 24 == 210 and 252 - 210 == 42
assert {flip(p) for p in bad} == set(twins) and all(flip(flip(p)) == p for p in bad)

# example paths drawn on screen (brief.md)
GOOD, BAD = points("RRURRUURURUU"), points("RRURUURRRUUU")
assert GOOD in below and touches(BAD) == [(0, 0), (3, 3), (6, 6)] and all(x >= y for x, y in BAD)
MID = points("RUUURRRURU", (1, 0))
assert MID in bad and touches(MID) == [(2, 2), (3, 3)]
assert flip(MID) == points("URRURRRURU", (0, 1))

# variant: (0,0) -> (7,3), touching y = x only at the start
V = [p for p in paths((0, 0), (7, 3)) if len(touches(p)) == 1]
assert len(V) == T[7, 3] == 48 and all(p[1] == (1, 0) for p in V)
assert [T[7, y] for y in range(4)] == [1, 6, 20, 48]

# script and packaging
here = Path(__file__).resolve()
n = json.loads(here.with_name("narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l).replace("<short pause> ", "")) <= 108 for l in lines)
meta = json.loads((here.parents[4] / "videos" / here.parent.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "84" not in meta["title"] and meta["title"] == n["title"]
print("ok: 42 x 2 = 84 (B), 252 - 210 = 42, 840 = 10 x 84, variant 48,", len(lines), "lines")
