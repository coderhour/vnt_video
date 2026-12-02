"""Verify amc_practice_amc10_geometry_template:c2-053 (trapezoid: midline 16, segment through
diagonal crossing 12, 2 apart -> area 128) and the variant (25, 16, 3 apart -> 250)."""
from fractions import Fraction as F
import random

CHOICES = [64, 96, 128, 192, 256]
CORRECT_INDEX = 2


def inter(p1, p2, p3, p4):
    """Intersection of lines p1p2 and p3p4 (exact fractions)."""
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def x_on(p, q, y):
    """x of the point on segment pq at height y."""
    return p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])


def measure(a, b, h, shift):
    """Trapezoid with short base AB=a on top (y=h), long base DC=b at y=0, A at x=shift.
    Returns (midline, crossing segment, gap, area) computed from coordinates."""
    D, C = (F(0), F(0)), (F(b), F(0))
    A, B = (F(shift), F(h)), (F(shift) + a, F(h))
    P = inter(A, C, B, D)
    mid_y = F(h, 2)
    midline = x_on(B, C, mid_y) - x_on(A, D, mid_y)
    cross = x_on(B, C, P[1]) - x_on(A, D, P[1])
    gap = abs(P[1] - mid_y)
    area = F(a + b, 2) * h
    return midline, cross, gap, area, P


# 1) Solve the bank question by brute force over shapes: any trapezoid whose midline is 16,
#    crossing segment 12 and gap 2 has area 128 (search a, b, h on a fine rational grid, random shifts).
found = set()
for a2 in range(1, 64):          # a = a2/2
    for h2 in range(1, 80):      # h = h2/2
        a, h = F(a2, 2), F(h2, 2)
        b = 32 - a
        if b <= a:
            continue
        shift = F(random.randint(-20, 40), 4)
        m, c, g, area, _ = measure(a, b, h, shift)
        if m == 16 and c == 12 and g == 2:
            found.add((a, b, h, area))
assert found == {(8, 24, 8, 128)}, found
assert CHOICES[CORRECT_INDEX] == 128

# 2) Solution 1 steps
a, b = 8, 24
assert a + b == 32 and (a + b) / 2 == 16
assert F(2 * a * b, a + b) == 12 and a * b == 192
assert [(x, 32 - x) for x in range(1, 17) if x * (32 - x) == 192] == [(8, 24)]
assert 16 * 16 == 256 and 12 * 20 == 240          # the "too big" tries in the list
# P is a/(a+b) = 1/4 of the height below the short base; midline at 1/2; gap = h/4 = 2 -> h = 8
assert F(a, a + b) == F(1, 4) and F(1, 2) - F(1, 4) == F(1, 4)
h = 8
assert F(h, 4) == 2 and 16 * h == 128
# left piece = right piece = ab/(a+b) = 6 (scale factor DP/DB = b/(a+b) applied to AB = a)
m, c, g, area, P = measure(8, 24, 8, F(5))
assert (m, c, g, area) == (16, 12, 2, 128)
assert P[1] == 6  # 2 below the top (short base at y=8), i.e. 1/4 of the height
left = P[0] - x_on((F(5), F(8)), (F(0), F(0)), P[1])
assert left == F(a * b, a + b) == 6

# 3) Solution 2: length grows linearly with depth; rate = (16-12)/2 = 2 per unit,
#    bases = 16 -+ h, then 2(16-h)(16+h)/32 = (256 - h^2)/16 = 12 -> h^2 = 64.
rate = F(16 - 12, 2)
assert rate == 2
for hh in [F(k, 3) for k in range(1, 60)]:
    lo, hi = 16 - rate * hh / 2, 16 + rate * hh / 2
    assert lo == 16 - hh and hi == 16 + hh
    assert F(2) * lo * hi / 32 == (256 - hh * hh) / 16
assert [k for k in range(1, 16) if F(256 - k * k, 16) == 12] == [8]
# the linear growth claim, checked on the figure: length at depth d below the top = 8 + 2d
for d in range(0, 9):
    y = F(8 - d)
    assert x_on((F(13), F(8)), (F(24), F(0)), y) - x_on((F(5), F(8)), (F(0), F(0)), y) == 8 + 2 * d

# 4) Traps (what you'd get if ...)
assert 12 * 8 == 96          # crossing segment x height
assert 32 * 8 == 256         # both bases added x height, no halving
assert 24 * 8 == 192 == a * b  # long base x height; also x times y
assert 8 * 8 == 64           # short base x height
assert sorted([96, 256, 192, 64, 128]) == sorted(CHOICES)

# 5) Variant: midline 25, crossing segment 16, 3 apart -> bases 10, 40, height 10, area 250
vfound = set()
for a2 in range(1, 100):
    for h2 in range(1, 80):
        a, h = F(a2, 2), F(h2, 2)
        b = 50 - a
        if b <= a:
            continue
        m, c, g, area, _ = measure(a, b, h, F(random.randint(-20, 40), 4))
        if m == 25 and c == 16 and g == 3:
            vfound.add((a, b, h, area))
assert vfound == {(10, 40, 10, 250)}, vfound
assert F(2 * 10 * 40, 50) == 16 and 10 * 40 == 400
assert F(10, 50) == F(1, 5) and F(1, 2) - F(1, 5) == F(3, 10) and F(3, 10) * 10 == 3
assert 25 * 10 == 250

# 6) Figure coordinates used in the video: D(0,0) C(24,0) A(5,8) B(13,8); not isosceles,
#    diagonals not perpendicular, legs not parallel.
A, B, C, D = (5, 8), (13, 8), (24, 0), (0, 0)
AC, BD = (C[0] - A[0], C[1] - A[1]), (D[0] - B[0], D[1] - B[1])
assert AC[0] * BD[0] + AC[1] * BD[1] != 0
assert (A[0] - D[0]) ** 2 + 64 != (C[0] - B[0]) ** 2 + 64
print("all checks pass: answer 128 (choice index 2), variant 250")
