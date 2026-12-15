"""Checks for 2026-12-15-lopsided-triangle-dots (amc_practice_amc10_geometry_template:c1-961).

Triangle (0,0), (30,0), (x,12), x = 0..30. For how many x is the number of lattice points
strictly inside the largest? Bank answer: 10 (choice B, index 1).
Variant: triangle (0,0), (24,0), (x,10), x = 0..24 -> 8 values.
"""
from math import gcd
from fractions import Fraction as F


def cross(p, q, r):
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])


def inside(poly_tri):
    a, b, c = poly_tri
    xs = [p[0] for p in poly_tri]; ys = [p[1] for p in poly_tri]
    n = 0
    for px in range(min(xs), max(xs) + 1):
        for py in range(min(ys), max(ys) + 1):
            s = [cross(a, b, (px, py)), cross(b, c, (px, py)), cross(c, a, (px, py))]
            if all(v > 0 for v in s) or all(v < 0 for v in s):
                n += 1
    return n


def on_edges(tri):
    a, b, c = tri
    xs = [p[0] for p in tri]; ys = [p[1] for p in tri]
    n = 0
    for px in range(min(xs), max(xs) + 1):
        for py in range(min(ys), max(ys) + 1):
            p = (px, py)
            for u, v in ((a, b), (b, c), (c, a)):
                if cross(u, v, p) == 0 and min(u[0], v[0]) <= px <= max(u[0], v[0]) and min(u[1], v[1]) <= py <= max(u[1], v[1]):
                    n += 1
                    break
    return n


def area2(tri):
    return abs(cross(*tri))


# ---------- main question: brute force ----------
I = {x: inside([(0, 0), (30, 0), (x, 12)]) for x in range(31)}
best = max(I.values())
winners = [x for x in I if I[x] == best]
assert best == 165
assert winners == [1, 5, 7, 11, 13, 17, 19, 23, 25, 29]
assert len(winners) == 10
choices = [8, 10, 11, 15, 16]
assert choices.index(len(winners)) == 1  # correct_index 1

# ---------- Solution 1: Pick's theorem ----------
for x in range(31):
    tri = [(0, 0), (30, 0), (x, 12)]
    assert area2(tri) == 360  # area 180 for every x
    B = on_edges(tri)
    assert B == 30 + gcd(x, 12) + gcd(30 - x, 12)
    # 3 corners + 29 between them on the bottom = 32, plus the extra dots on the slanted edges
    extra_left = gcd(x, 12) - 1
    extra_right = gcd(30 - x, 12) - 1
    assert B == 32 + extra_left + extra_right
    assert F(I[x]) == 181 - F(B, 2)  # Pick: A = I + B/2 - 1
    # x shares no factor with 12  <=>  30 - x shares none (30 is a multiple of 2 and 3)
    assert (gcd(x, 12) == 1) == (gcd(30 - x, 12) == 1) == (x % 2 == 1 and x % 3 != 0)
    # a dot on the left edge at height y (1..11) <=> x*y/12 whole
    hits = [y for y in range(1, 12) if (x * y) % 12 == 0]
    assert len(hits) == extra_left
assert 181 - 32 // 2 == 165

# x = 9 example: 3 hops of (3, 4), dots at (3,4), (6,8) between the ends
assert gcd(9, 12) == 3 and [(9 * y // 12, y) for y in range(1, 12) if 9 * y % 12 == 0] == [(3, 4), (6, 8)]

# hook: lopsided x=1 vs balanced x=15
assert on_edges([(0, 0), (30, 0), (1, 12)]) == 32 and I[1] == 165
assert on_edges([(0, 0), (30, 0), (15, 12)]) == 36 and I[15] == 163
assert 181 - 36 // 2 == 163
# x=15: left edge (15,12) and right edge (15,12) each have 2 dots between the ends
assert gcd(15, 12) - 1 == 2

# two winners per block of six, five blocks
assert all(sum(1 for x in range(6 * k, 6 * k + 6) if x in winners) == 2 for k in range(5))
assert 30 not in winners

# ---------- Solution 2: double into a parallelogram ----------
def inside_par(x):
    # (0,0),(30,0),(x+30,12),(x,12): row by row
    n = 0
    for y in range(1, 12):
        L = F(x * y, 12); R = L + 30
        n += sum(1 for k in range(-1, 70) if L < k < R)
    return n

for x in range(31):
    P = inside_par(x)
    row_hits = sum(1 for y in range(1, 12) if (x * y) % 12 == 0)
    assert P == 11 * 30 - row_hits
    # each row: 30 dots, or 29 when its ends land on dots
    for y in range(1, 12):
        L = F(x * y, 12)
        cnt = sum(1 for k in range(-1, 70) if L < k < L + 30)
        assert cnt == (29 if L.denominator == 1 else 30)
    diag_dots = gcd(30 - x, 12) - 1  # dots strictly between (30,0) and (x,12)
    assert P - diag_dots == 2 * I[x]  # halves are congruent (180-degree spin about the diagonal's midpoint)
assert 330 // 2 == 165 and 11 * 30 == 330

# ---------- traps ----------
odd = [x for x in range(31) if x % 2 == 1]
assert len(odd) == 15  # D
assert [x for x in odd if x % 3 == 0] == [3, 9, 15, 21, 27]
co30 = [x for x in range(31) if gcd(x, 30) == 1]
assert len(co30) == 8 and set(winners) - set(co30) == {5, 25}  # A
assert gcd(5, 12) == 1 and gcd(25, 12) == 1
assert len(winners + [31]) == 11 and 31 > 30  # C: pattern run one step too far
even = [x for x in range(31) if x % 2 == 0]
assert len(even) == 16 and all(gcd(x, 12) >= 2 for x in even) and not set(even) & set(winners)  # E

# ---------- variant ----------
IV = {x: inside([(0, 0), (24, 0), (x, 10)]) for x in range(25)}
bv = max(IV.values())
wv = [x for x in IV if IV[x] == bv]
assert wv == [1, 3, 7, 11, 13, 17, 21, 23], wv
assert len(wv) == 8 and bv == 108
for x in range(25):
    assert area2([(0, 0), (24, 0), (x, 10)]) == 240
    B = on_edges([(0, 0), (24, 0), (x, 10)])
    assert F(IV[x]) == 121 - F(B, 2)
oddv = [x for x in range(25) if x % 2 == 1]
assert len(oddv) == 12
assert [x for x in oddv if x % 5 == 0] == [5, 15]
assert [x for x in range(25) if (24 - x) % 5 == 0] == [4, 9, 14, 19, 24]
assert sorted(set(oddv) - {5, 15, 9, 19}) == wv
# the original's shortcut fails here: x coprime to 10 is not enough
assert [x for x in range(25) if gcd(x, 10) == 1] != wv
assert 3 + 23 == 26 and 121 - 13 == 108

print("all checks pass: answer 10 (choice B), variant 8")
