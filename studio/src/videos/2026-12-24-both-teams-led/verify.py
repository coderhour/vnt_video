"""Checks for 2026-12-24-both-teams-led (amc_practice_amc10_counting_template:c1-307). Answer 42 (choice C)."""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path

CHOICES, CORRECT_INDEX = [14, 28, 42, 56, 70], 2


def words(a, b):
    """All R/U words with a rights and b ups."""
    for ups in combinations(range(a + b), b):
        yield "".join("U" if i in ups else "R" for i in range(a + b))


def points(w, x=0, y=0):
    pts = [(x, y)]
    for c in w:
        x, y = x + (c == "R"), y + (c == "U")
        pts.append((x, y))
    return pts


above = lambda pts: any(y > x for x, y in pts)
below = lambda pts: any(y < x for x, y in pts)

# main question
P = [points(w) for w in words(4, 4)]
no_above = [p for p in P if not above(p)]
no_below = [p for p in P if not below(p)]
both = [p for p in P if above(p) and below(p)]
assert len(P) == comb(8, 4) == 8 * 7 * 6 * 5 // 24 == 70
assert len(no_above) == len(no_below) == 14
assert not [p for p in P if not above(p) and not below(p)]
assert len(both) == 70 - 28 == CHOICES[CORRECT_INDEX] == 42
assert CHOICES == [14, 14 + 14, 42, 70 - 14, 70]

# solution 1 table: left plus below, dots above the line blocked
T = {(0, 0): 1}
for y in range(5):
    for x in range(y, 5):
        if x or y:
            T[x, y] = T.get((x - 1, y), 0) + T.get((x, y - 1), 0)
assert [[T[x, y] for x in range(y, 5)] for y in range(5)] == [[1] * 5, [1, 2, 3, 4], [2, 5, 9], [5, 14], [14]]

# solution 2: split at halftime
assert Counter(p[4] for p in P) == {(4, 0): 1, (3, 1): 16, (2, 2): 36, (1, 3): 16, (0, 4): 1}
assert Counter(p[4] for p in both) == {(3, 1): 7, (2, 2): 28, (1, 3): 7}
assert {w for w in words(3, 1) if not above(points(w))} == {"RRRU", "RRUR", "RURR"}
assert {w for w in words(1, 3) if not above(points(w, 3, 1))} == {"RUUU", "URUU", "UURU"}
for start in [(0, 0), (2, 2)]:
    assert {w for w in words(2, 2) if not above(points(w, *start))} == {"RRUU", "RURU"}
    assert {w for w in words(2, 2) if not below(points(w, *start))} == {"UURR", "URUR"}
assert 16 - 3 * 3 == 7 and 36 - 2 * 2 - 2 * 2 == 28 and 7 + 28 + 7 == 42

# example paths used on screen (brief.md)
good, low, high = "RRUUUURR", "RRURUURU", "UURURRUR"
assert above(points(good)) and below(points(good)) and points(good)[4] == (2, 2) and points(good)[-1] == (4, 4)
assert not above(points(low)) and points(low)[-1] == (4, 4)
assert high == low.translate(str.maketrans("RU", "UR")) and not below(points(high))

# variant: end at (4, 3)
V = [points(w) for w in words(4, 3)]
assert len(V) == 7 * 6 * 5 // 6 == 35 and all(below(p) for p in V)
assert sum(not above(p) for p in V) == T[4, 3] == 14
assert sum(above(p) and below(p) for p in V) == 21

here = Path(__file__).resolve()
n = json.loads(here.with_name("narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(l.replace("<short pause> ", "")) <= 100 for l in lines), [l for l in lines if len(l) > 100]
meta = json.loads((here.parents[4] / "videos" / here.parent.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and not any(s in meta["title"] for s in ("42",))
print("ok: 70 - 14 - 14 = 42 (C), halftime 7 + 28 + 7, variant 35 - 14 = 21,", len(lines), "lines")
