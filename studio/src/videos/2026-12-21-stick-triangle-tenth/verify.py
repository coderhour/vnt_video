"""Checks for 2026-12-21-stick-triangle-tenth (amc_practice_amc10_counting_template:c2-016).

A stick of length 1 is broken at two independent uniform points. P(pieces make a triangle AND every piece >= m)?
Picture used in the video: break points x < y (top half of the unit square, the "big triangle" with corners
(0,0), (0,1), (1,1), area 1/2); pieces x, y - x, 1 - y. Probability = area / (1/2).
Checks: exact polygon areas (Fractions, half-plane clipping), an exact fine-grid count, a seeded Monte Carlo,
both solutions' formulas, every trap value, and the variant (m = 1/5).
"""
from fractions import Fraction as F
import random

CHOICES = [F(3, 20), F(11, 50), F(1, 4), F(37, 100), F(49, 100)]
CORRECT_INDEX = 1


def clip(poly, a, b, c):
    """Keep the part of polygon `poly` with a*x + b*y + c >= 0 (exact)."""
    out = []
    n = len(poly)
    for i in range(n):
        p, q = poly[i], poly[(i + 1) % n]
        fp = a * p[0] + b * p[1] + c
        fq = a * q[0] + b * q[1] + c
        if fp >= 0:
            out.append(p)
        if (fp >= 0) != (fq >= 0):
            t = fp / (fp - fq)
            out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
    return out


def corners(poly):
    """Distinct vertices, sorted (clipping can repeat a vertex)."""
    return sorted(set(poly))


def area(poly):
    s = F(0)
    for i in range(len(poly)):
        x1, y1 = poly[i]
        x2, y2 = poly[(i + 1) % len(poly)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


BIG = [(F(0), F(0)), (F(1), F(1)), (F(0), F(1))]  # x < y, y up


def region(lo=None, hi=None):
    """Big triangle clipped to: every piece >= lo (if given) and every piece < hi (if given)."""
    p = BIG
    if lo is not None:
        p = clip(p, 1, 0, -lo)          # x >= lo        (left piece)
        p = clip(p, -1, 1, -lo)         # y - x >= lo    (middle piece)
        p = clip(p, 0, -1, 1 - lo)      # 1 - y >= lo    (right piece)
    if hi is not None:
        p = clip(p, -1, 0, hi)          # x <= hi
        p = clip(p, 1, -1, hi)          # y - x <= hi
        p = clip(p, 0, 1, hi - 1)       # 1 - y <= hi
    return p


def prob(lo=None, hi=None):
    return area(region(lo, hi)) / area(BIG)


def grid_prob(m, N=2000):
    """Exact count on an N x N grid of break-point pairs (both orders), pieces as integers out of N."""
    lo = m * N
    assert lo.denominator == 1
    lo = int(lo)
    good = total = 0
    for i in range(N + 1):
        for j in range(N + 1):
            a, b = min(i, j), max(i, j)
            p = (a, b - a, N - b)
            total += 1
            if all(2 * q < N for q in p) and all(q >= lo for q in p):
                good += 1
    return good / total


def monte_carlo(m, n=400_000, seed=26):
    rng = random.Random(seed)
    good = 0
    for _ in range(n):
        u, v = rng.random(), rng.random()
        a, b = min(u, v), max(u, v)
        p = (a, b - a, 1 - b)
        if all(q < 0.5 for q in p) and all(q >= m for q in p):
            good += 1
    return good / n


def solve(m):
    """Both kid solutions for minimum length m (valid while 3m < 1 and the corners stay separate)."""
    half = F(1, 2)
    copy_side = 1 - 3 * m                  # the shrunk copy: side 1 - 3m
    corner_side = 1 - 2 * m - half         # left piece too long: x from 1/2 to 1 - 2m
    sol1 = copy_side ** 2 - 3 * corner_side ** 2
    sol2 = half ** 2 - 3 * m ** 2          # 1/4 minus three tiny corners of side m
    return copy_side, corner_side, sol1, sol2


# ---- main question: m = 1/10 ----
m = F(1, 10)
exact = prob(lo=m, hi=F(1, 2))
assert exact == F(11, 50), exact
assert CHOICES[CORRECT_INDEX] == exact

copy_side, corner_side, s1, s2 = solve(m)
assert copy_side == F(7, 10) and corner_side == F(3, 10)
assert s1 == s2 == exact == F(22, 100)

# Solution 1 pieces, checked as real regions
assert prob(lo=m) == F(49, 100)                               # the shrunk copy
shrunk = region(lo=m)
assert corners(shrunk) == sorted([(F(1, 10), F(2, 10)), (F(1, 10), F(9, 10)), (F(8, 10), F(9, 10))])
corner_left = clip(shrunk, 1, 0, -F(1, 2))                    # left piece >= 1/2
corner_mid = clip(shrunk, -1, 1, -F(1, 2))                    # middle piece >= 1/2
corner_right = clip(shrunk, 0, -1, F(1, 2))                   # right piece >= 1/2  (y <= 1/2)
assert corners(corner_left) == sorted([(F(5, 10), F(6, 10)), (F(5, 10), F(9, 10)), (F(8, 10), F(9, 10))])
assert corners(corner_mid) == sorted([(F(1, 10), F(6, 10)), (F(1, 10), F(9, 10)), (F(4, 10), F(9, 10))])
assert corners(corner_right) == sorted([(F(1, 10), F(2, 10)), (F(1, 10), F(5, 10)), (F(4, 10), F(5, 10))])
for c in (corner_left, corner_mid, corner_right):
    assert area(c) / area(BIG) == F(9, 100)
# no two pieces >= 1/2 together (corners disjoint): two halves already use the whole stick
assert area(clip(corner_left, -1, 1, -F(1, 2))) == 0
assert area(clip(corner_left, 0, -1, F(1, 2))) == 0
assert area(clip(corner_mid, 0, -1, F(1, 2))) == 0
assert F(49, 100) - 3 * F(9, 100) == F(22, 100) == F(11, 50)

# Solution 2 pieces
assert prob(hi=F(1, 2)) == F(1, 4)                            # classic triangle answer
mid = region(hi=F(1, 2))
assert corners(mid) == sorted([(F(0), F(1, 2)), (F(1, 2), F(1, 2)), (F(1, 2), F(1))])
tiny_left = clip(mid, -1, 0, m)          # x <= 1/10
tiny_mid = clip(mid, 1, -1, m)           # y - x <= 1/10
tiny_right = clip(mid, 0, 1, m - 1)      # 1 - y <= 1/10
assert corners(tiny_left) == sorted([(F(0), F(1, 2)), (F(1, 10), F(1, 2)), (F(1, 10), F(6, 10))])
assert corners(tiny_mid) == sorted([(F(4, 10), F(1, 2)), (F(1, 2), F(1, 2)), (F(1, 2), F(6, 10))])
assert corners(tiny_right) == sorted([(F(4, 10), F(9, 10)), (F(1, 2), F(9, 10)), (F(1, 2), F(1))])
for c in (tiny_left, tiny_mid, tiny_right):
    assert area(c) / area(BIG) == F(1, 100)
assert F(1, 4) - 3 * F(1, 100) == F(22, 100)

# brute-force cross-checks
g = grid_prob(m, 2000)
assert abs(g - 0.22) < 0.002, g
mc = monte_carlo(0.1)
assert abs(mc - 0.22) < 0.004, mc

# ---- traps (stories, as "what you'd get if") ----
assert prob(hi=F(1, 2)) == CHOICES[2]                         # C: triangle rule only
assert prob(lo=m) == CHOICES[4]                               # E: 1/10 rule only
# D: putting the too-long line at 1/10 + 1/2 = 6/10 (measured from the new wall): corners of side 8/10 - 6/10 = 2/10
assert F(8, 10) - F(6, 10) == F(2, 10)
assert F(49, 100) - 3 * F(2, 10) ** 2 == CHOICES[3] == F(37, 100)
# A: taking 1/10 straight off 1/4
assert F(1, 4) - F(1, 10) == CHOICES[0] == F(3, 20)
# hook: the 1/10 rule alone (49/100) is more likely than the triangle rule alone (1/4)
assert F(49, 100) > F(1, 4)
assert len(set(CHOICES)) == 5

# ---- variant: every piece at least 1/5 ----
v = F(1, 5)
vexact = prob(lo=v, hi=F(1, 2))
assert vexact == F(13, 100), vexact
cs, cn, v1, v2 = solve(v)
assert cs == F(2, 5) and cs ** 2 == F(16, 100) == F(4, 25)
assert cn == F(1, 10) and cn ** 2 == F(1, 100)
assert v1 == v2 == vexact
assert F(1, 4) - 3 * v ** 2 == F(25, 100) - F(12, 100) == F(13, 100)
vshr = region(lo=v)
assert corners(vshr) == sorted([(F(1, 5), F(2, 5)), (F(1, 5), F(4, 5)), (F(3, 5), F(4, 5))])
vcorner = clip(vshr, 1, 0, -F(1, 2))
assert corners(vcorner) == sorted([(F(1, 2), F(7, 10)), (F(1, 2), F(4, 5)), (F(3, 5), F(4, 5))])
assert abs(grid_prob(v, 1000) - 0.13) < 0.003
assert abs(monte_carlo(0.2) - 0.13) < 0.004

print("main:", exact, "(choice B), grid", round(g, 4), "MC", round(mc, 4))
print("variant (min 1/5):", vexact)
print("all checks passed")
