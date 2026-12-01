"""Verification for amc_practice_amc10_geometry_template:c1-624.
ABCD inscribed in a circle, AD a diameter, AB = BC = a, CD = c. Find AD.
Run: python3 verify.py  (asserts everything)."""
import math
from fractions import Fraction as F


def place(r, a):
    """Put A=(-r,0), D=(r,0); walk chords AB=BC=a along the upper arc. Return C and the CD length."""
    th = 2 * math.asin(a / (2 * r))          # central angle of chord a
    A = (-r, 0.0)
    B = (-r * math.cos(th), r * math.sin(th))
    C = (-r * math.cos(2 * th), r * math.sin(2 * th))
    D = (r, 0.0)
    return A, B, C, D


def cd_len(r, a):
    A, B, C, D = place(r, a)
    return math.dist(C, D)


def solve_diameter(a, c):
    """Brute force: bisection on r so that CD == c (CD shrinks as r... scan finely first)."""
    best = None
    r = a / 2 + 1e-9
    step = 1e-4
    prev = cd_len(r, a) - c if 2 * math.asin(a / (2 * r)) * 2 <= math.pi else None
    while r < 100:
        r2 = r + step
        if 4 * math.asin(min(1, a / (2 * r2))) <= math.pi:   # B, C stay on the same semicircle
            v = cd_len(r2, a) - c
            if prev is not None and prev * v <= 0:
                lo, hi = r, r2
                for _ in range(80):
                    mid = (lo + hi) / 2
                    if (cd_len(lo, a) - c) * (cd_len(mid, a) - c) <= 0:
                        hi = mid
                    else:
                        lo = mid
                best = 2 * (lo + hi) / 2
                break
            prev = v
        r = r2
    return best


# ---- main question: a=2, c=7 ----
d = solve_diameter(2, 7)
assert abs(d - 8) < 1e-6, d
choices = [math.sqrt(53), 8, 9, 2 * math.sqrt(21), 11]
correct_index = 1
assert min(range(5), key=lambda i: abs(choices[i] - d)) == correct_index
print("AD =", d, "-> choice B (8)")

# Geometry facts used in Solution 1 (r = 4)
r = 4
A, B, C, D = place(r, 2)
O = (0.0, 0.0)
M = ((A[0] + C[0]) / 2, (A[1] + C[1]) / 2)
assert abs(math.dist(A, B) - 2) < 1e-9 and abs(math.dist(B, C) - 2) < 1e-9 and abs(math.dist(C, D) - 7) < 1e-9
# Thales: angle ACD = 90, angle ABD = 90
dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
assert abs(dot(sub(A, C), sub(D, C))) < 1e-9
assert abs(dot(sub(A, B), sub(D, B))) < 1e-9
# O, M, B collinear and OB perpendicular to AC
cross = lambda u, v: u[0] * v[1] - u[1] * v[0]
assert abs(cross(sub(M, O), sub(B, O))) < 1e-9
assert abs(dot(sub(B, O), sub(C, A))) < 1e-9
# Midline OM = CD/2 = 7/2, BM = r - 7/2 = 1/2, M between O and B
assert abs(math.dist(O, M) - 3.5) < 1e-9
assert abs(math.dist(B, M) - (r - 3.5)) < 1e-9
assert abs(math.dist(O, M) + math.dist(M, B) - math.dist(O, B)) < 1e-9
# AM^2 = r^2 - 49/4 = 15/4 ; AM^2 + BM^2 = 4
AM2 = math.dist(A, M) ** 2
assert abs(AM2 - (r * r - 49 / 4)) < 1e-9 and abs(AM2 - 15 / 4) < 1e-9
assert abs(AM2 + math.dist(B, M) ** 2 - 4) < 1e-9

# Algebra of Solution 1: (r^2 - 49/4) + (r - 7/2)^2 = 4  <=>  2r^2 - 7r - 4 = 0 = (2r+1)(r-4)
for rr in [F(k, 7) for k in range(-50, 80)]:
    lhs = (rr * rr - F(49, 4)) + (rr - F(7, 2)) ** 2 - 4
    assert lhs == 2 * rr * rr - 7 * rr - 4 == (2 * rr + 1) * (rr - 4)
roots = [x for x in [F(-1, 2), F(4)] if 2 * x * x - 7 * x - 4 == 0]
assert roots == [F(-1, 2), F(4)]

# Solution 2: Ptolemy  AC*BD = AB*CD + BC*AD
AC, BD = math.dist(A, C), math.dist(B, D)
assert abs(AC * BD - (2 * 7 + 2 * 8)) < 1e-9 and abs(AC * BD - 30) < 1e-9
assert abs(AC - math.sqrt(15)) < 1e-9 and abs(BD - math.sqrt(60)) < 1e-9
assert abs(BD - 2 * AC) < 1e-9          # "BD is twice AC" (used in the traps)
# Ptolemy algebra: (d^2-49)(d^2-4) = (14+2d)^2 = 4(d+7)^2 ; divide by (d+7):
# (d-7)(d^2-4) = 4(d+7) ; d^3 - 7d^2 - 4d + 28 = 4d + 28 ; d^3 - 7d^2 - 8d = 0 ; d(d-8)(d+1) = 0
for dd in [F(k, 3) for k in range(-40, 60)]:
    assert (dd**2 - 49) * (dd**2 - 4) - 4 * (dd + 7) ** 2 == (dd + 7) * ((dd - 7) * (dd**2 - 4) - 4 * (dd + 7))
    assert (dd - 7) * (dd**2 - 4) - 4 * (dd + 7) == dd**3 - 7 * dd**2 - 8 * dd == dd * (dd - 8) * (dd + 1)
# only positive root with d > 7 (AC real) is 8
assert [x for x in (0, 8, -1) if x > 7] == [8]

# ---- traps ----
# A: sqrt(53) = sqrt(7^2 + 2^2)
assert 7**2 + 2**2 == 53
# C: 9 = 2 + 7 ; E: 11 = 2 + 2 + 7 ; broken path A-B-C-D is longer than straight AD
assert 2 + 7 == 9 and 2 + 2 + 7 == 11 and 2 + 2 + 7 > 8
# each wrong choice fails Ptolemy (and the Solution-1 equation 2r^2 - 7r = 4)
def ptolemy_gap(dd):
    return math.sqrt(dd * dd - 49) * math.sqrt(dd * dd - 4) - (14 + 2 * dd)
for i, ch in enumerate(choices):
    if ch * ch > 49:
        g = ptolemy_gap(ch)
        assert (abs(g) < 1e-9) == (i == correct_index), (i, g)
# D: 2*sqrt(21): left side sqrt(35*80)=sqrt(2800) ~ 52.9, right side 14+4sqrt(21) ~ 32.3
dD = 2 * math.sqrt(21)
assert abs(math.sqrt(dD**2 - 49) * math.sqrt(dD**2 - 4) - math.sqrt(2800)) < 1e-9
assert round(math.sqrt(2800)) == 53 and round(14 + 2 * dD) == 32
# C: d = 9: left sqrt(32*77) ~ 49.6, right 32
assert round(math.sqrt(32 * 77)) == 50 and 14 + 18 == 32
# sqrt(53): AC = 2 and BD = 7 there, product 14, but right side is 14 + 2 sqrt(53) > 14
assert math.sqrt(53 - 49) == 2 and math.sqrt(53 - 4) == 7
print("traps: all wrong choices fail Ptolemy")

# ---- variant: AB = BC = 3, CD = 17 -> AD = 18 (NOT a scaled copy: 3/2 != 17/7) ----
dv = solve_diameter(3, 17)
assert abs(dv - 18) < 1e-6, dv
rv = 9
assert (rv * rv - F(289, 4)) + (rv - F(17, 2)) ** 2 == 9       # AM^2 + BM^2 = 3^2, the 289/4 cancel
assert 2 * rv * rv - 17 * rv - 9 == 0 and (2 * rv + 1) * (rv - 9) == 0
assert F(3, 2) != F(17, 7)
# Ptolemy check for the variant: sqrt(35)*sqrt(315) = 105 = 3*17 + 3*18
assert 18**2 - 17**2 == 35 and 18**2 - 3**2 == 315 and 35 * 315 == 105**2 and 3 * 17 + 3 * 18 == 105
# the variant answer is not one of the original choices' values used as traps (avoid 9)
assert 18 not in (8, 9, 11)
print("variant: AB=BC=3, CD=17 -> AD =", dv)

# ---- figure check: bank SVG coordinates match the true shape (scale 115/4) ----
s = 115 / 4
cx, cy = 115, 115
pts = {"A": (0, 115), "B": (14.4, 59.3), "C": (53.9, 17.6), "D": (230, 115)}
assert abs(math.dist(pts["A"], pts["B"]) / s - 2) < 0.02
assert abs(math.dist(pts["B"], pts["C"]) / s - 2) < 0.02
assert abs(math.dist(pts["C"], pts["D"]) / s - 7) < 0.02
for p in pts.values():
    assert abs(math.dist(p, (cx, cy)) - 115) < 0.3
print("all checks passed")
