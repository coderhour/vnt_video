"""Checks for amc_practice_amc10_mixed_template:c1-716 (2026-12-01-slanted-tangent-circles).

Two different circles pass through (0,0) and (10,0) and are tangent to y = x + 10.
Radius of the smaller one?  Choices: 5, 5√2, 10, 10√2, 25√2; correct_index 1 (5√2).
"""
from fractions import Fraction as F
from math import sqrt, isclose, hypot

# ---------- brute force: scan centres on the perpendicular bisector numerically ----------
def dist_to_line(px, py, a, b, c):  # line a x + b y + c = 0
    return abs(a * px + b * py + c) / hypot(a, b)

def circles(A, B, line, lo=-500, hi=500, steps=200000):
    """All circles through A, B tangent to the line: centre on the bisector, f(k) = dist - radius = 0."""
    (ax, ay), (bx, by) = A, B
    assert ay == by == 0
    h = (ax + bx) / 2
    f = lambda k: dist_to_line(h, k, *line) - hypot(h - ax, k)
    out, prev_k, prev = [], lo, f(lo)
    for i in range(1, steps + 1):
        k = lo + (hi - lo) * i / steps
        v = f(k)
        if prev == 0 or prev * v < 0:
            a, b = prev_k, k
            for _ in range(80):
                m = (a + b) / 2
                if f(a) * f(m) <= 0: b = m
                else: a = m
            out.append(((h, (a + b) / 2), hypot(h - ax, (a + b) / 2)))
        prev_k, prev = k, v
    return out

found = circles((0, 0), (10, 0), (1, -1, 10))  # y = x + 10  <=>  x - y + 10 = 0
assert len(found) == 2, found
(c1, r1), (c2, r2) = sorted(found, key=lambda t: t[1])
assert isclose(c1[1], 5, abs_tol=1e-9) and isclose(c2[1], -35, abs_tol=1e-9)
assert isclose(r1, 5 * sqrt(2)) and isclose(r2, 25 * sqrt(2))
choices = [5, 5 * sqrt(2), 10, 10 * sqrt(2), 25 * sqrt(2)]
assert min(range(5), key=lambda i: abs(choices[i] - r1)) == 1  # bank correct_index = 1

# ---------- Solution 1: centre (5,k), r^2 = 25 + k^2, slanted distance = (15-k)/√2 ----------
# line at x = 5 is y = 15, so the straight-up gap is 15 - k (centre below the line)
for k in (5, -35):
    assert 15 - k > 0
    lhs = F((15 - k) ** 2, 2); rhs = 25 + k * k
    assert lhs == rhs
# expansion rows on screen
for k in range(-50, 51):
    assert (15 - k) ** 2 == 225 - 30 * k + k * k
    assert (15 - k) ** 2 - 2 * (25 + k * k) == -(k * k + 30 * k - 175)
    assert k * k + 30 * k - 175 == (k - 5) * (k + 35)
assert 25 + 25 == 50 and 35 ** 2 == 1225 and 25 + 1225 == 1250
assert 50 == 2 * 5 ** 2 and 1250 == 2 * 25 ** 2
# 45-45-90: centre C=(5,5), straight-up point U=(5,15), foot of perpendicular T=(0,10)
C, U, T = (5, 5), (5, 15), (0, 10)
assert T[1] == T[0] + 10                                   # T on the line
vCT = (T[0] - C[0], T[1] - C[1]); vTU = (U[0] - T[0], U[1] - T[1])
assert vCT[0] * vTU[0] + vCT[1] * vTU[1] == 0               # right angle at T
assert vCT[0] ** 2 + vCT[1] ** 2 == vTU[0] ** 2 + vTU[1] ** 2 == 50   # isosceles legs √50
assert (U[1] - C[1]) ** 2 == 2 * 50                         # gap 10 is the hypotenuse

# ---------- Solution 2: tangent-secant from P = (-10, 0) ----------
P = (-10, 0)
assert P[1] == P[0] + 10
PA, PB = 10, 20
assert PA * PB == 200 and 200 == 2 * 10 ** 2               # PT = 10√2
for T, centre, r2 in (((0, 10), (5, 5), 50), ((-20, -10), (5, -35), 1250)):
    assert T[1] == T[0] + 10
    assert (T[0] - P[0]) ** 2 + (T[1] - P[1]) ** 2 == 200   # PT^2 = 200
    d = centre[0] - T[0]                                   # go d right, d down
    assert (T[0] + d, T[1] - d) == centre
    assert d * d * 2 == r2 == centre[0] ** 2 + centre[1] ** 2 == (centre[0] - 10) ** 2 + centre[1] ** 2
assert (5 - 0, 10 - 5) == (5, 5) and (5 - (-20)) == 25

# ---------- traps ----------
assert 15 - 5 == 10                     # C: straight-up gap from (5,5)
assert sqrt(200) == 2 * r1 or isclose(sqrt(200), 2 * r1)   # D: tangent length PT = small diameter
assert isclose(10 * sqrt(2), 2 * r1)
# A: centre height k = 5 ; E: bigger circle 25√2 (checked above)

# ---------- Variant: through (0,0), (14,0), tangent to y = x + 2; LARGER radius ----------
vf = circles((0, 0), (14, 0), (1, -1, 2))
assert len(vf) == 2
(vc1, vr1), (vc2, vr2) = sorted(vf, key=lambda t: t[1])
assert isclose(vc1[1], -1, abs_tol=1e-9) and isclose(vc2[1], -17, abs_tol=1e-9)
assert isclose(vr1, 5 * sqrt(2)) and isclose(vr2, 13 * sqrt(2))
# Solution-1 rows: centre (7,k), line at x=7 is y=9, gap 9-k
for k in range(-50, 51):
    assert (9 - k) ** 2 - 2 * (49 + k * k) == -(k * k + 18 * k + 17)
    assert k * k + 18 * k + 17 == (k + 1) * (k + 17)
assert 17 ** 2 == 289 and 49 + 289 == 338 == 2 * 13 ** 2
assert 9 - (-17) > 0 and 9 - (-1) > 0
# Solution-2 check: P = (-2,0), PA*PB = 2*16 = 32 = 2*4^2, T = (2,4) or (-6,-4)
assert 2 * 16 == 32 == 2 * 4 ** 2
assert (7 - (-6), -4 - 13) == (13, -17)   # from (-6,-4): 13 right, 13 down -> (7,-17)

print("all checks passed: answer 5√2 (choice B); variant larger radius 13√2")
