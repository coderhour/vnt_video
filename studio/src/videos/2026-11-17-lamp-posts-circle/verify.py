"""Verify 2026-11-17-lamp-posts-circle (amc_practice_amc8_mixed_template:c1-772).

Posts: triangle with sides 30, 30, 48. Circle through all three posts: radius?
Coordinates (maths, y up, metres): B(-24, 0), C(24, 0), M(0, 0) = middle of BC, A(0, 18).
"""
import json, math, subprocess, pathlib
from fractions import Fraction as F

CHOICES = [15, 18, 24, 25, 30]
CORRECT_INDEX = 3

def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])

def circumradius_isosceles(side, base):
    """Return (height, d_below_base, r) using the symmetry-line method (exact fractions)."""
    half = F(base, 2)
    h2 = side * side - half * half
    h = F(math.isqrt(int(h2)))
    assert h * h == h2, "height not an integer"
    # centre at (0, -d): (h + d)^2 = d^2 + half^2  ->  2 h d = half^2 - h^2
    d = (half * half - h * h) / (2 * h)
    r = h + d
    return h, d, r

# ---- original ----
side, base = 30, 48
A, B, C, M = (0, 18), (-24, 0), (24, 0), (0, 0)
assert dist(A, B) == 30 and dist(A, C) == 30 and dist(B, C) == 48

# brute force: scan the centre over a fine grid, keep the point equidistant from all three
best = None
for i in range(-400, 401):
    for j in range(-400, 401):
        P = (i / 10, j / 10)
        a, b, c = dist(P, A), dist(P, B), dist(P, C)
        err = abs(a - b) + abs(b - c)
        if best is None or err < best[0]:
            best = (err, P, a)
err, P, r_brute = best
assert err < 1e-9 and P == (0.0, -7.0), best
assert abs(r_brute - 25) < 1e-9
assert CHOICES[CORRECT_INDEX] == 25

# Solution 1: height and d
assert 30**2 - 24**2 == 900 - 576 == 324 == 18**2
h, d, r = circumradius_isosceles(side, base)
assert (h, d, r) == (18, 7, 25)
# (18 + d)^2 expansion and the linear step
assert 2 * 18 == 36 and 18**2 == 324 and 24**2 == 576
assert 576 - 324 == 252 and F(252, 36) == 7
assert 7**2 + 24**2 == 49 + 576 == 625 == 25**2
# centre at M: A is 18 away, B is 24 away (not equal)
assert dist(M, A) == 18 and dist(M, B) == 24
# anywhere above M (0 < y): B is always farther than A (so the centre can't be above M)
for k in range(1, 100001):
    y = k / 1000
    assert math.hypot(24, y) > abs(18 - y), y
# below M: A's distance grows step for step (18 + d), B's grows more slowly
for k in range(0, 10000):
    d1, d2 = k / 100, (k + 1) / 100
    assert (18 + d2) - (18 + d1) > math.hypot(24, d2) - math.hypot(24, d1)
# obtuse triangle (so the centre is outside, below the base)
assert 30**2 + 30**2 < 48**2

# Solution 2: diameter AD through the centre, D = (0, -32); angle ABD = 90 degrees; AM/AB = AB/AD
D = (0, -7 - 25)
vBA = (A[0] - B[0], A[1] - B[1]); vBD = (D[0] - B[0], D[1] - B[1])
assert vBA[0] * vBD[0] + vBA[1] * vBD[1] == 0  # right angle at B
assert F(18, 30) == F(3, 5)
AD = F(30) / F(3, 5)
assert AD == 50 and dist(A, D) == 50 and AD / 2 == 25
assert F(30, 50) == F(3, 5)  # AB / AD = 3/5
assert F(30) / 3 == 10 and 5 * 10 == 50  # one fifth of AD is ten

# formula cross-check: R = abc / (4 * area)
area = F(1, 2) * 48 * 18
assert F(30 * 30 * 48) / (4 * area) == 25

# ---- traps ----
r_min = F(48, 2)                      # any two points on a circle are at most a diameter apart
assert r_min == 24 and 25 >= r_min
assert F(30, 2) == 15 and 15 < r_min  # A: a 30 side taken as a diameter
assert h == 18 and 18 < r_min         # B: the height taken as radius
assert dist(M, B) == 24 and dist(M, A) == 18  # C: centre at M fails (A only 18 away)
assert dist(B, A) == 30 and dist(P, A) != 30  # E: side AB taken as radius; centre is not at a post
for i, v in enumerate(CHOICES):
    if i != CORRECT_INDEX:
        assert v != 25

# ---- variant: sides 20, 20, 24 ----
vs, vb = 20, 24
assert 20**2 - 12**2 == 400 - 144 == 256 == 16**2
vh, vd, vr = circumradius_isosceles(vs, vb)
assert vh == 16 and vr == F(25, 2) and vd == F(-7, 2)  # d < 0: centre is 3.5 ABOVE the base
assert F(16, 20) == F(4, 5)
vAD = F(20) / F(4, 5)
assert vAD == 25 and vAD / 2 == F(25, 2)
assert F(20) / 4 == 5 and 5 * 5 == 25  # one fifth of the diameter is five
assert 16 - F(25, 2) == F(7, 2)
# check: centre (0, 3.5) is 12.5 from all three posts, inside the triangle
VA, VB, VC, VO = (0, 16), (-12, 0), (12, 0), (0, 3.5)
for p in (VA, VB, VC):
    assert abs(dist(VO, p) - 12.5) < 1e-12
assert 0 < 3.5 < 16 and 20**2 + 20**2 > 24**2  # acute: centre inside
assert vr >= F(24, 2)

print("OK: answer 25 (choice D); centre 7 m below the base; variant radius 12.5 (centre 3.5 m above the base)")
