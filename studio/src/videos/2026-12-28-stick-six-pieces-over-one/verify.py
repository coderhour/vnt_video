"""Checks for 2026-12-28-stick-six-pieces-over-one (amc_practice_amc10_counting_template:c1-979).

Stick of length L cut at two independent uniform points. P(every piece > 1 AND the pieces make a triangle)?
Picture: cut points x < y, big triangle (0,0), (0,L), (L,L); pieces x, y - x, L - y. Chance = share of its area.
Main: L = 6. Variant: L = 8.
"""
import json
import random
from fractions import Fraction as F
from pathlib import Path

CHOICES = [F(1, 12), F(1, 9), F(1, 6), F(1, 4), F(1, 3)]
CORRECT = 2


def clip(poly, a, b, c):
    """Part of `poly` with a*x + b*y + c >= 0 (exact)."""
    out = []
    for p, q in zip(poly, poly[1:] + poly[:1]):
        fp, fq = a * p[0] + b * p[1] + c, a * q[0] + b * q[1] + c
        if fp >= 0:
            out.append(p)
        if (fp >= 0) != (fq >= 0):
            t = F(fp) / (fp - fq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def area(poly):
    return abs(sum((p[0] * q[1] - q[0] * p[1] for p, q in zip(poly, poly[1:] + poly[:1])), F(0))) / 2


def big(L):
    return [(F(0), F(0)), (F(L), F(L)), (F(0), F(L))]


def cut(poly, L, piece, lo=None, hi=None):
    """Keep lo <= piece <= hi. piece: 0 left (x), 1 middle (y - x), 2 right (L - y)."""
    a, b, c = [(1, 0, 0), (-1, 1, 0), (0, -1, L)][piece]
    if lo is not None:
        poly = clip(poly, a, b, c - lo)
    if hi is not None:
        poly = clip(poly, -a, -b, hi - c)
    return poly


def region(L, lo=None, hi=None):
    p = big(L)
    for i in range(3):
        p = cut(p, L, i, lo, hi)
    return p


def share(poly, L):
    return area(poly) / area(big(L))


def same(poly, pts):
    return set(poly) == {(F(x), F(y)) for x, y in pts}


def grid(L, n):
    """Midpoint grid count, both cut orders, straight from the wording (> 1 and strict triangle inequality)."""
    good = 0
    for i in range(n):
        for j in range(n):
            a, b = sorted((2 * i + 1, 2 * j + 1))          # units of L / (2n)
            p = sorted((a, b - a, 2 * n - b))
            good += p[0] * L > 2 * n and p[0] + p[1] > p[2]
    return good / n ** 2


def monte(L, n=300_000):
    r, good = random.Random(7), 0
    for _ in range(n):
        a, b = sorted((r.uniform(0, L), r.uniform(0, L)))
        p = sorted((a, b - a, L - b))
        good += p[0] > 1 and p[0] + p[1] > p[2]
    return good / n


# ---- main: L = 6 ----
exact = share(region(6, 1, 3), 6)
assert exact == F(1, 6) == CHOICES[CORRECT] and CHOICES.count(exact) == 1
assert abs(grid(6, 1200) - 1 / 6) < 0.003 and abs(monte(6) - 1 / 6) < 0.004

# solution 1
copy = region(6, lo=1)
assert same(copy, [(1, 2), (1, 5), (4, 5)])                 # side runs from 1 to 4
assert share(copy, 6) == F(3, 6) ** 2 == F(1, 4) == F(9, 36)
want = [[(3, 4), (3, 5), (4, 5)], [(1, 4), (1, 5), (2, 5)], [(1, 2), (1, 3), (2, 3)]]
corners = [cut(copy, 6, i, lo=3) for i in range(3)]
for c, w in zip(corners, want):
    assert same(c, w) and share(c, 6) == F(1, 6) ** 2 == F(1, 36)
for i, j in ((0, 1), (0, 2), (1, 2)):                       # two pieces >= 3 use the whole stick
    assert area(cut(cut(big(6), 6, i, lo=3), 6, j, lo=3)) == 0
assert F(9, 36) - F(3, 36) == F(6, 36) == exact

# solution 2
mid = region(6, hi=3)
assert same(mid, [(0, 3), (3, 3), (3, 6)]) and share(mid, 6) == F(1, 2) ** 2 == F(1, 4)
want = [[(0, 3), (1, 3), (1, 4)], [(2, 3), (3, 3), (3, 4)], [(2, 5), (3, 5), (3, 6)]]
for i, w in enumerate(want):
    t = cut(mid, 6, i, hi=1)
    assert same(t, w) and share(t, 6) == F(1, 36)
assert 6 - 1 - 1 == 4 > 3                                   # two tiny pieces: the third is 4 or more
assert same(region(6, 1, 3), [(1, 3), (2, 3), (3, 4), (3, 5), (2, 5), (1, 4)])   # the hexagon, in both
assert share(copy, 6) == share(mid, 6)                      # opening guess: a tie

# ---- wrong choices ("what you'd get if") ----
assert CHOICES[0] == F(3, 36) == sum(share(c, 6) for c in corners)   # A: keep only the cut-off corners
assert CHOICES[1] == F(3 - 1, 6) ** 2 == F(4, 36)                    # B: a side-2 triangle, from the gap 1 to 3
assert CHOICES[3] == share(copy, 6) == share(mid, 6)                 # D: either rule alone
assert CHOICES[4] == F(9 + 3, 36)                                    # E: add the corners

# ---- variant: L = 8 ----
v = share(region(8, 1, 4), 8)
assert v == F(13, 64) and v != exact
assert abs(grid(8, 1200) - 13 / 64) < 0.003 and abs(monte(8) - 13 / 64) < 0.004
vcopy = region(8, lo=1)
assert same(vcopy, [(1, 2), (1, 7), (6, 7)]) and share(vcopy, 8) == F(5, 8) ** 2 == F(25, 64)
want = [[(4, 5), (4, 7), (6, 7)], [(1, 5), (1, 7), (3, 7)], [(1, 2), (1, 4), (3, 4)]]
for i, w in enumerate(want):
    c = cut(vcopy, 8, i, lo=4)
    assert same(c, w) and share(c, 8) == F(2, 8) ** 2 == F(4, 64)
assert 25 - 3 * 4 == 13
assert F(1, 4) - 3 * F(1, 8) ** 2 == v

# ---- script ----
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(t, t)) <= 100 for t in lines)
text = " ".join(lines).lower()
for old in ("over ten", "over fifty", "over one hundred", "over five", "choice b, one over four"):
    assert old not in text, old                              # leftovers from the parent
print("main 1/6 (choice C), variant 13/64,", len(lines), "lines: all checks passed")
