"""Verify amc_practice_amc10_mock_test_template:c3-014 (circle through A, tangent to BC at midpoint M)."""
from fractions import Fraction as F
import math


def place(ab, ac, bc):
    """B=(0,0), C=(bc,0), A above BC. Returns A=(x, y) with y^2 exact."""
    x = F(ab * ab - ac * ac + bc * bc, 2 * bc)
    y2 = ab * ab - x * x
    return x, y2


def radius(ab, ac, bc):
    x, y2 = place(ab, ac, bc)
    y = F(math.isqrt(y2.numerator), math.isqrt(y2.denominator))
    assert y * y == y2
    m = F(bc, 2)
    # center (m, R): (x-m)^2 + (y-R)^2 = R^2  ->  R = ((x-m)^2 + y^2) / (2y)
    R = ((x - m) ** 2 + y * y) / (2 * y)
    return x, y, m, R


# --- main question ---
x, h, m, R = radius(25, 39, 56)
assert (x, h, m) == (20, 15, 28)              # foot D at BD=20, height 15, BM=28
assert 15**2 + 20**2 == 25**2 and 15**2 + 36**2 == 39**2 and 20 + 36 == 56
DM = m - x
assert DM == 8
AM2 = DM**2 + h**2
assert AM2 == 289                              # AM = 17 (8-15-17)
assert R == F(289, 30)
# Solution 1: R^2 = 8^2 + (15-R)^2
assert R**2 == 8**2 + (15 - R) ** 2
assert R < 15                                  # center below A's height, so "up 15 - R" is right
# Solution 2: MQ/MA = MA/MP with MQ = h, MP = 2R
assert F(h, 1) / 17 == F(17, 1) / (2 * R)
assert 2 * R == F(289, 15)
# Thales: angle MAP = 90 deg, P = (28, 2R)
P = (m, 2 * R); A = (x, h); M = (m, 0)
assert (M[0] - A[0]) * (P[0] - A[0]) + (M[1] - A[1]) * (P[1] - A[1]) == 0

# Brute numeric check: scan centers above M, find circle through A tangent to y=0 at M.
best = min((abs(math.hypot(20 - 28, 15 - r) - r), r) for r in [i / 10000 for i in range(1, 300000)])
assert abs(best[1] - 289 / 30) < 1e-3, best

choices = [F(225, 34), F(17, 2), F(289, 30), F(289, 16), F(289, 15)]
assert choices.index(R) == 2                   # correct_index = 2 (C)

# --- traps ---
assert F(15**2, 17) / 2 == F(225, 34)          # A: AD^2/AM halved
assert F(17, 2) == choices[1]                  # B: AM as a diameter
cx, cy, r = F(24), F(15, 2), F(17, 2)          # circle on diameter AM
assert cy < r                                  # it crosses BC (not tangent)
assert F(289, 2 * 8) == choices[3]             # D: divide by 2*DM
assert 2 * R == choices[4]                     # E: the diameter

# circle stays inside-ish: check it meets line AB / AC only where expected (figure sanity)
def hits(p, q):
    # intersections of segment p->q with the circle centered (28,R)
    (x1, y1), (x2, y2) = p, q
    dx, dy = x2 - x1, y2 - y1
    fx, fy = x1 - 28, y1 - float(R)
    a = dx * dx + dy * dy; b = 2 * (fx * dx + fy * dy); c = fx * fx + fy * fy - float(R) ** 2
    disc = b * b - 4 * a * c
    if disc < 0: return []
    s = math.sqrt(disc)
    return [t for t in ((-b - s) / (2 * a), (-b + s) / (2 * a)) if -1e-9 <= t <= 1 + 1e-9]
print("circle vs AB t:", hits((0, 0), (20, 15)), " vs AC t:", hits((20, 15), (56, 0)))

# --- variant: 13, 15, 14 ---
vx, vh, vm, vR = radius(13, 15, 14)
assert (vx, vh, vm) == (5, 12, 7)
assert 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2 and 5 + 9 == 14
assert (vm - vx) ** 2 + vh**2 == 148
assert F(148, 12) == F(37, 3) and vR == F(37, 6)
assert vR**2 == 2**2 + (12 - vR) ** 2

print("main R =", R, "=", float(R), " variant R =", vR)
print("all checks passed")
