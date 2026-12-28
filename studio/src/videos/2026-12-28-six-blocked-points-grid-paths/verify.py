"""Verify 2026-12-28-six-blocked-points-grid-paths (amc_practice_amc10_mixed_template:c1-468).

A path from (0,0) to (5,5), unit steps right (R) or up (U), never below y = x - 2 (touching is fine).
Brute force over all 252 step orders, then every number the narration says, the traps and the variant.
"""
from itertools import combinations
from math import comb

CHOICES = [42, 45, 207, 210, 252]
CORRECT_INDEX = 2


def trace(steps):
    x = y = 0
    pts = [(0, 0)]
    for s in steps:
        x, y = (x + 1, y) if s == "R" else (x, y + 1)
        pts.append((x, y))
    return pts


def walks(w, h):
    n = w + h
    return [trace("U" if i in ups else "R" for i in range(n)) for ups in combinations(range(n), h)]


def good(pts, c):
    """Never below y = x - c."""
    return all(y >= x - c for x, y in pts)


def flip(pts, d):
    """Reflect the part after the first visit to y = x - d in that line."""
    i = next(i for i, (x, y) in enumerate(pts) if y == x - d)
    return pts[:i + 1] + [(q + d, p - d) for p, q in pts[i + 1:]]


def table(c):
    t = {}
    for y in range(6):
        for x in range(6):
            t[x, y] = 0 if y < x - c else 1 if x == y == 0 else t.get((x - 1, y), 0) + t.get((x, y - 1), 0)
    return t


ALL = walks(5, 5)
assert len(ALL) == 252 == comb(10, 5) == (10 * 9 * 8 * 7 * 6) // (5 * 4 * 3 * 2 * 1)
GOOD = [p for p in ALL if good(p, 2)]
assert len(GOOD) == 207 == CHOICES[CORRECT_INDEX]
assert all(p.count(p[0]) == 1 and len(p) == 11 for p in ALL)  # ten steps

# ---------- intro: the line blocks just six points ----------
blocked = [(x, y) for x in range(6) for y in range(6) if y < x - 2]
assert sorted(blocked) == [(3, 0), (4, 0), (4, 1), (5, 0), (5, 1), (5, 2)]
on_line = [(x, x - 2) for x in range(2, 6)]
assert on_line == [(2, 0), (3, 1), (4, 2), (5, 3)]

# ---------- asked: example paths ----------
touch = trace("RRURURUUUR")
assert touch in GOOD and [p for p in touch if p in on_line] == [(2, 0), (3, 1), (4, 2)]
out = trace("RRRUURUURU")
assert out in ALL and not good(out, 2) and out[3] == (3, 0)

# ---------- Solution 1: the table ----------
T = table(2)
rows = [[T[x, y] for x in range(6)] for y in range(6)]
assert rows == [[1, 1, 1, 0, 0, 0],
                [1, 2, 3, 3, 0, 0],
                [1, 3, 6, 9, 9, 0],
                [1, 4, 10, 19, 28, 28],
                [1, 5, 15, 34, 62, 90],
                [1, 6, 21, 55, 117, 207]]
for x, y in on_line[1:]:
    assert T[x, y - 1] == 0 and T[x, y] == T[x - 1, y]  # on the line: copy the left number
# spoken sums, left + below, in order
for y, sums in {1: [(1, 1, 2), (2, 1, 3)],
                2: [(1, 2, 3), (3, 3, 6), (6, 3, 9)],
                3: [(1, 3, 4), (4, 6, 10), (10, 9, 19), (19, 9, 28)],
                4: [(1, 4, 5), (5, 10, 15), (15, 19, 34), (34, 28, 62), (62, 28, 90)],
                5: [(1, 5, 6), (6, 15, 21), (21, 34, 55), (55, 62, 117), (117, 90, 207)]}.items():
    for x, (a, b, s) in enumerate(sums, 1):
        assert (T[x - 1, y], T[x, y - 1], T[x, y]) == (a, b, s) and a + b == s
for (x, y), v in T.items():
    assert v == sum(good(p, 2) for p in walks(x, y))


# ---------- Solution 2 and the variant: mirror pairing ----------
def mirror(c, corner, n_bad):
    d = c + 1
    bad = [p for p in ALL if not good(p, c)]
    twins = {tuple(flip(p, d)) for p in bad}
    to = {tuple(p) for p in walks(*corner)}
    assert (5 + d, 5 - d) == corner and len(bad) == n_bad and twins == to
    assert corner[1] < corner[0] - d and 0 > 0 - d  # targets end below the dashed line, start above it
    return len(ALL) - len(bad)


assert (10 * 9) // (2 * 1) == 45 == comb(10, 2)
assert mirror(2, (8, 2), 45) == 252 - 45 == 207
# the corner is three steps above the dashed line, the mirror image three steps right of the same point
assert 5 - 3 == 2 and (5 + 3, 2) == (8, 2) and (5 + 3, 5 - 3) == (8, 2)

ex_bad = trace("RRURRUURUU")
assert ex_bad == [(0, 0), (1, 0), (2, 0), (2, 1), (3, 1), (4, 1), (4, 2), (4, 3), (5, 3), (5, 4), (5, 5)]
assert next(p for p in ex_bad if p[1] == p[0] - 3) == (4, 1) == ex_bad[5]
assert flip(ex_bad, 3)[5:] == [(4, 1), (5, 1), (6, 1), (6, 2), (7, 2), (8, 2)]
ex_82 = trace("RRRURRRRUR")
assert ex_82 == [(0, 0), (1, 0), (2, 0), (3, 0), (3, 1), (4, 1), (5, 1), (6, 1), (7, 1), (7, 2), (8, 2)]
assert flip(ex_82, 3)[3:] == [(3, 0), (4, 0), (4, 1), (4, 2), (4, 3), (4, 4), (5, 4), (5, 5)]

# ---------- Traps ----------
assert sum(good(p, 0) for p in ALL) == 42 == CHOICES[0]             # A: the wall is the diagonal itself
assert sum(not good(p, 2) for p in ALL) == 45 == CHOICES[1]         # B: only the bad paths
assert sum(not good(p, 0) for p in ALL) == 210 == 252 - 42 == CHOICES[3]  # D: paths that dip below the diagonal
assert len(ALL) == CHOICES[4]                                       # E: ignore the line
# flipping in the line itself would throw out paths that only touch it
assert sum(any(y == x - 2 for x, y in p) for p in ALL) == 120 != 45

# ---------- Variant: never below y = x - 1 ----------
assert (10 * 9 * 8) // (3 * 2 * 1) == 120 == comb(10, 3)
assert mirror(1, (7, 3), 120) == 252 - 120 == 132 == table(1)[5, 5]
assert 132 not in CHOICES + [90]
assert sum(y < x - 1 for x in range(6) for y in range(6)) == 10       # shaded points in the variant figure
dip = trace("RURRUURURU")                                           # trap D's drawn path
assert dip in GOOD and not good(dip, 0) and (3, 1) in dip
print("all checks pass: answer 207 (C), variant 132")
