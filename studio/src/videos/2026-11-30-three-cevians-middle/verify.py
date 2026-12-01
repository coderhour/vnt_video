"""Verify amc_practice_amc10_mock_test_template:c4-074 (three cevians, middle triangle).

Triangle ABC, area 120. D midpoint of BC, CE:EA = 1:2, AF:FB = 1:3.
AD, BE, CF form a small triangle. Answer: 12 (choice C, correct_index 2).
Run: python3 verify.py
"""
from fractions import Fraction as Fr
import random

CHOICES = [8, 10, 12, 15, 20]
CORRECT_INDEX = 2


def lerp(P, Q, t):
    return (P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t)


def cross(P1, P2, P3, P4):
    """Intersection of line P1P2 with line P3P4; returns (point, t along P1P2)."""
    x1, y1 = P1; x2, y2 = P2; x3, y3 = P3; x4, y4 = P4
    den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
    return lerp(P1, P2, t), t


def area(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def setup(A, B, C, d=Fr(1, 2), e=Fr(1, 3), f=Fr(1, 4)):
    """d = BD/BC, e = CE/CA, f = AF/AB."""
    D = lerp(B, C, d); E = lerp(C, A, e); F = lerp(A, B, f)
    P, tP = cross(A, D, B, E)     # AD ∩ BE
    Q, tQ = cross(B, E, C, F)     # BE ∩ CF
    R, tR = cross(C, F, A, D)     # CF ∩ AD
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, P=P, Q=Q, R=R, tP=tP, tQ=tQ, tR=tR)


def inner_fraction(A, B, C, **kw):
    s = setup(A, B, C, **kw)
    return area(s["P"], s["Q"], s["R"]) / area(A, B, C)


# ---- 1. Main answer, exact, on the bank's figure coordinates -------------
A, B, C = (Fr(100), Fr(30)), (Fr(40), Fr(200)), (Fr(280), Fr(200))
frac = inner_fraction(A, B, C)
assert frac == Fr(1, 10), frac
ans = frac * 120
assert ans == 12 and CHOICES[CORRECT_INDEX] == 12
s = setup(A, B, C)
print("bank figure: P, Q, R =", [tuple(float(v) for v in s[k]) for k in "PQR"])
print("bank figure: D, E, F =", [tuple(float(v) for v in s[k]) for k in "DEF"])

# ---- 2. Shape doesn't matter (random triangles, exact fractions) ----------
rng = random.Random(7)
for _ in range(300):
    pts = [(Fr(rng.randint(-50, 50)), Fr(rng.randint(-50, 50))) for _ in range(3)]
    if area(*pts) == 0:
        continue
    assert inner_fraction(*pts) == Fr(1, 10)

# ---- 3. Solution 1: seesaw (mass point) ratios and the three outer pieces --
# P on AD: A=1, B=2, C=2 -> D=4, AP:PD = 4:1 ; P on BE: BP:PE = 3:2
assert s["tP"] == Fr(4, 5)
_, tPonBE = cross(B, s["E"], A, s["D"]); assert tPonBE == Fr(3, 5)
# Q on BE: B=1, A=3, C=6 -> E=9, BQ:QE = 9:1
_, tQonBE = cross(B, s["E"], C, s["F"]); assert tQonBE == Fr(9, 10)
# R on CF: B=1, C=1, A=3 -> F=4, CR:RF = 4:1 ; R on AD: AR:RD = 2:3
assert s["tR"] == Fr(4, 5)
_, tRonAD = cross(A, s["D"], C, s["F"]); assert tRonAD == Fr(2, 5)
# Q on CF from C: 2/5
_, tQonCF = cross(C, s["F"], B, s["E"]); assert tQonCF == Fr(2, 5)

T = area(A, B, C)
sc = lambda x: x / T * 120
ABD, BCE, CAF = sc(area(A, B, s["D"])), sc(area(B, C, s["E"])), sc(area(C, A, s["F"]))
assert (ABD, BCE, CAF) == (60, 40, 30)
ABP, BCQ, CAR = sc(area(A, B, s["P"])), sc(area(B, C, s["Q"])), sc(area(C, A, s["R"]))
assert (ABP, BCQ, CAR) == (48, 36, 24)
assert ABP == Fr(4, 5) * 60 and BCQ == Fr(9, 10) * 40 and CAR == Fr(4, 5) * 30
assert ABP + BCQ + CAR + sc(area(s["P"], s["Q"], s["R"])) == 120   # they tile ABC
assert 120 - 48 - 36 - 24 == 12

# ---- 4. Solution 2: easy right triangle on a grid --------------------------
gA, gB, gC = (Fr(0), Fr(20)), (Fr(0), Fr(0)), (Fr(10), Fr(0))
g = setup(gA, gB, gC)
assert area(gA, gB, gC) == 100
assert g["D"] == (5, 0) and g["F"] == (0, 15) and g["E"] == (Fr(20, 3), Fr(20, 3))
# lines: AD y = 20 - 4x ; BE y = x ; CF y = 15 - 3/2 x
for x, y in [g["A"], g["D"], g["P"], g["R"]]:
    assert y == 20 - 4 * x
for x, y in [g["B"], g["E"], g["P"], g["Q"]]:
    assert y == x
for x, y in [g["C"], g["F"], g["Q"], g["R"]]:
    assert y == 15 - Fr(3, 2) * x
assert g["P"] == (4, 4) and g["Q"] == (6, 6) and g["R"] == (2, 12)
# box 4 wide (x 2..6), 8 tall (y 4..12) = 32; cut 8, 2, 12 -> 10
assert (6 - 2) * (12 - 4) == 32
cut1 = area(g["R"], (2, 4), g["P"]); cut2 = area(g["P"], (6, 4), g["Q"]); cut3 = area(g["Q"], (6, 12), g["R"])
assert (cut1, cut2, cut3) == (8, 2, 12)
assert area(g["P"], g["Q"], g["R"]) == 32 - 8 - 2 - 12 == 10
assert Fr(10, 100) * 120 == 12

# ---- 5. Traps --------------------------------------------------------------
# 20 = corner triangle AEF = 1/4 * 2/3 of the whole (also CDE = 1/2 * 1/3)
assert sc(area(A, s["E"], s["F"])) == 20 == Fr(1, 4) * Fr(2, 3) * 120
assert sc(area(C, s["D"], s["E"])) == 20
# 10: the fraction 1/10, or the grid triangle (area 100) not scaled back
assert area(g["P"], g["Q"], g["R"]) == 10
# 15, 8 would need the outer pieces to total 105, 112; they total 108
assert 120 - 15 == 105 and 120 - 8 == 112 and 48 + 36 + 24 == 108

# ---- 6. Variant: area 70, BD:DC = CE:EA = AF:FB = 1:2 -> 10 -----------------
vA, vB, vC = (Fr(3), Fr(17)), (Fr(0), Fr(0)), (Fr(21), Fr(0))
v = setup(vA, vB, vC, d=Fr(1, 3), e=Fr(1, 3), f=Fr(1, 3))
VT = area(vA, vB, vC)
vs = lambda x: x / VT * 70
assert v["tP"] == Fr(6, 7)                     # A=1, C=2, B=4, D=6 -> AP = 6/7 AD
assert vs(area(vA, vB, v["D"])) == Fr(70, 3)   # ABD = 1/3 of 70
assert vs(area(vA, vB, v["P"])) == 20 == Fr(6, 7) * Fr(70, 3)
assert vs(area(vB, vC, v["Q"])) == 20 and vs(area(vC, vA, v["R"])) == 20
assert vs(area(v["P"], v["Q"], v["R"])) == 10 == 70 - 3 * 20
for _ in range(100):
    pts = [(Fr(rng.randint(-40, 40)), Fr(rng.randint(-40, 40))) for _ in range(3)]
    if area(*pts) == 0:
        continue
    assert inner_fraction(*pts, d=Fr(1, 3), e=Fr(1, 3), f=Fr(1, 3)) == Fr(1, 7)

print("all checks passed: answer 12 (C); variant 10")
