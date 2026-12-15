"""Verify every number in 2026-12-15-swap-arcs-radius.

Question amc_practice_amc10_mock_test_template:c2-122:
ABCD inscribed in a circle, AB=1, BC=4, CD=8, DA=7. Radius?
Choices: sqrt17/2, 4, sqrt65/2, sqrt17, sqrt65; correct_index 2.
Run: python3 verify.py  (asserts; prints figure coordinates)
"""
from fractions import Fraction as F
from math import asin, sqrt, pi, cos, sin, isclose, degrees, radians, atan2

SIDES = (1, 4, 8, 7)  # AB, BC, CD, DA in order
CHOICES = [sqrt(17) / 2, 4.0, sqrt(65) / 2, sqrt(17), sqrt(65)]
CORRECT_INDEX = 2


def central(c, R):
    """Central angle (radians) of the minor arc cut off by a chord of length c."""
    return 2 * asin(c / (2 * R))


def closing_radii(sides, lo=None, hi=50.0, steps=400000):
    """Brute-force scan: every R where the 4 chords close into a convex loop.
    Case 1: centre inside -> sum of minor arcs = 2pi.
    Case 2: centre outside, longest side's arc is the major one -> others' minor arcs sum = longest's minor arc."""
    m = max(sides)
    lo = lo or m / 2 + 1e-12
    found = []
    prev = None
    for k in range(steps + 1):
        R = lo + (hi - lo) * k / steps
        f1 = sum(central(c, R) for c in sides) - 2 * pi
        rest = list(sides); rest.remove(m)
        f2 = sum(central(c, R) for c in rest) - central(m, R)
        if prev is not None:
            for i, (a, b) in enumerate(zip(prev, (f1, f2))):
                if a == 0 or a * b < 0:
                    found.append((i + 1, R))
        prev = (f1, f2)
    return found


# ---------- 1. Brute force: the only circle that fits, and the bank's answer ----------
roots = closing_radii(SIDES)
assert len(roots) == 1, roots
case, R_num = roots[0]
assert case == 1  # centre inside the quadrilateral
assert isclose(R_num, sqrt(65) / 2, rel_tol=1e-5), R_num

# Parameshvara's formula (exact cross-check)
a, b, c, d = SIDES
s = F(a + b + c + d, 2)
R2 = F((a * b + c * d) * (a * c + b * d) * (a * d + b * c)) / (16 * (s - a) * (s - b) * (s - c) * (s - d))
assert R2 == F(65, 4), R2  # R^2 = 65/4 -> R = sqrt65/2
best = min(range(5), key=lambda i: abs(CHOICES[i] - sqrt(R2)))
assert best == CORRECT_INDEX
print("answer: R = sqrt(65)/2 =", sqrt(65) / 2, "-> choice C, matches correct_index 2")
assert 4 < sqrt(65) / 2 < 4.04  # "just over four" (hook), on screen ~4.03

# Same circle for every ORDER of the four sides (arc-swap idea): brute force all 24 orders
from itertools import permutations
for p in set(permutations(SIDES)):
    r = closing_radii(p, steps=40000, hi=10.0)
    assert len(r) == 1 and isclose(r[0][1], sqrt(65) / 2, rel_tol=1e-3), (p, r)
print("every order of 1,4,8,7 closes on the same circle")

# Bigger circle -> every arc shorter -> loop falls short; smaller -> overshoots (case 1 sum)
for R in (4.0001, 4.02):
    assert sum(central(x, R) for x in SIDES) > 2 * pi
for R in (4.05, 5, 10):
    assert sum(central(x, R) for x in SIDES) < 2 * pi

# ---------- 2. Solution 1: swap arcs, glue two right triangles ----------
# After swapping the arcs of BC and CD: order AB=1, BC'=8, C'D=4, DA=7
assert 1 ** 2 + 8 ** 2 == 65 == 4 ** 2 + 7 ** 2
# arcs: 1 and 8 together make a half circle, so do 4 and 7
R = sqrt(65) / 2
assert isclose(degrees(central(1, R) + central(8, R)), 180)
assert isclose(degrees(central(4, R) + central(7, R)), 180)
# Glue: right triangle legs 1,8 and legs 4,7 on hypotenuse sqrt65 -> all 4 corners are sqrt65/2 from the midpoint
H = sqrt(65)
P, Q = (-H / 2, 0.0), (H / 2, 0.0)
# third vertex of right triangle with PX=1, XQ=8 above PQ: foot at distance 1^2/H from P, height 1*8/H
X = (P[0] + 1 / H, 8 / H)
Y = (P[0] + 7 ** 2 / H, -4 * 7 / H)  # PY=7, YQ=4, below PQ
for V in (P, Q, X, Y):
    assert isclose(sqrt(V[0] ** 2 + V[1] ** 2), H / 2)
dist = lambda U, V: sqrt((U[0] - V[0]) ** 2 + (U[1] - V[1]) ** 2)
assert isclose(dist(P, X), 1) and isclose(dist(X, Q), 8) and isclose(dist(Q, Y), 4) and isclose(dist(Y, P), 7)
print("glued triangles: sides 1,8,4,7 in a loop, all corners on circle of diameter sqrt65")

# ---------- 3. Solution 2: opposite angles + law of cosines + law of sines ----------
# AC^2 = 1+16-8cosB = 64+49-112cosD, cosD = -cosB
cB = F(-96, 120)
assert cB == F(-4, 5)
assert 17 - 8 * cB == 113 + 112 * cB
AC2 = 17 - 8 * cB
assert AC2 == F(117, 5)
sB = F(3, 5)  # 3-4-5: sin^2 + cos^2 = 1, B obtuse but sine positive
assert sB ** 2 + cB ** 2 == 1
# 2R = AC / sin B  ->  4R^2 = AC^2 / sin^2 B
fourR2 = AC2 / sB ** 2
assert fourR2 == 65
# on-screen steps: (117/5) / (9/25) = 117/5 * 25/9 = 13*5 = 65
assert F(117, 5) * F(25, 9) == 65 and F(117, 9) == 13
# numeric check of AC from the constructed figure (below)
print("law of cosines: cosB = -4/5, AC^2 = 117/5, sinB = 3/5, (2R)^2 = 65")

# Ptolemy cross-check: AC*BD = 1*8 + 4*7 = 36
BD = 36 / sqrt(117 / 5)

# ---------- 4. Distances from the centre to each side (half-chords swap) ----------
for chord, dd in ((8, F(1, 2)), (1, F(4)), (4, F(7, 2)), (7, F(2))):
    assert F(chord, 2) ** 2 + dd ** 2 == F(65, 4)
print("centre is exactly 1/2 above side CD: R^2 = 4^2 + (1/2)^2")

# ---------- 5. Traps ----------
# A: AC as diameter (as if angle B were 90): AC = sqrt(1+16) = sqrt17 -> radius sqrt17/2
assert isclose(CHOICES[0], sqrt(1 + 16) / 2)
# real AC^2 = 117/5 = 23.4 != 17, angle B is obtuse (cos -4/5), not 90
assert AC2 != 17
# B: CD = 8 as diameter -> 4. But diameter sqrt65 > 8 (65 > 64): CD is a chord just shorter than a diameter
assert CHOICES[1] == 8 / 2 and 65 > 64
# D: sqrt17 = AC-as-diameter, not halved; E: sqrt65 = diameter, not halved
assert isclose(CHOICES[3], sqrt(17)) and isclose(CHOICES[4], 2 * sqrt(65) / 2)
# sqrt17 ~ 4.12: as a radius it'd be > 4 too, but it comes from a wrong right angle
print("traps:", [round(x, 3) for x in CHOICES])

# ---------- 6. Variant: AB=7, BC=15, CD=24, DA=20 ----------
V = (7, 15, 24, 20)
assert 7 ** 2 + 24 ** 2 == 625 == 15 ** 2 + 20 ** 2
rv = closing_radii(V, hi=100.0)
assert len(rv) == 1 and isclose(rv[0][1], 12.5, rel_tol=1e-5), rv
a, b, c, d = V
s = F(sum(V), 2)
R2v = F((a * b + c * d) * (a * c + b * d) * (a * d + b * c)) / (16 * (s - a) * (s - b) * (s - c) * (s - d))
assert R2v == F(625, 4)
# variant traps: half of 24 = 12 (too small), 25 forgot to halve
assert 12 < 12.5 < 25
print("variant 7,15,24,20: radius 25/2 (diameter 25)")

# ---------- 7. Figure coordinates (screen px, y DOWN) ----------
# centre (620, 450), 1 unit = 90 px -> R = 362.8 px. CD horizontal, below the centre.
CX, CY, U = 620, 450, 90
Rp = R * U


def pt(theta_deg):
    t = radians(theta_deg)
    return (CX + Rp * cos(t), CY - Rp * sin(t))  # theta math-style (counter-clockwise), screen y down


th = {k: degrees(central(x, R)) for k, x in zip(("AB", "BC", "CD", "DA"), SIDES)}
# D and C symmetric about the vertical: CD's arc is the bottom arc, centred at 270 deg
tC = 270 + th["CD"] / 2          # C bottom-right
tB = tC + th["BC"]               # going counter-clockwise (up the right side)
tA = tB + th["AB"]
tD = tA + th["DA"]
assert isclose((tD - 270) % 360, 360 - th["CD"] / 2)
pts = {"A": pt(tA), "B": pt(tB), "C": pt(tC), "D": pt(tD)}
for k in "ABCD":
    print(f"  {k}: angle {tA if k == 'A' else tB if k == 'B' else tC if k == 'C' else tD:7.2f} deg  screen ({pts[k][0]:.1f}, {pts[k][1]:.1f})")
d2 = lambda U_, V_: sqrt((U_[0] - V_[0]) ** 2 + (U_[1] - V_[1]) ** 2) / U
assert isclose(d2(pts["A"], pts["B"]), 1) and isclose(d2(pts["B"], pts["C"]), 4)
assert isclose(d2(pts["C"], pts["D"]), 8) and isclose(d2(pts["D"], pts["A"]), 7)
assert isclose(d2(pts["A"], pts["C"]) ** 2, 117 / 5) and isclose(d2(pts["B"], pts["D"]), BD)
# angle B obtuse in the figure (so it does NOT look like a right angle)
ax, ay = pts["A"][0] - pts["B"][0], pts["A"][1] - pts["B"][1]
cx_, cy_ = pts["C"][0] - pts["B"][0], pts["C"][1] - pts["B"][1]
angB = degrees(atan2(abs(ax * cy_ - ay * cx_), ax * cx_ + ay * cy_))
assert isclose(cos(radians(angB)), -0.8, abs_tol=1e-9)
print(f"  angle B = {angB:.2f} deg (obtuse, cos = -4/5); angle D = {180 - angB:.2f}")
# diagonals: are they perpendicular? (they are: 1^2+8^2 = 4^2+7^2) -> never call it out, but don't hide it
# swapped point C' : arc BC' = arc of 8, arc C'D = arc of 4
tC2 = tB - th["CD"]
Cp = pt(tC2)
assert isclose(d2(pts["B"], Cp), 8) and isclose(d2(Cp, pts["D"]), 4)
# A C' passes through the centre (diameter)
assert isclose((tC2 - tA) % 360, 180, abs_tol=1e-9)
print(f"  C' (after swap): angle {tC2 % 360:.2f} deg  screen ({Cp[0]:.1f}, {Cp[1]:.1f}); A C' is a diameter")
print("  arcs (deg):", {k: round(v, 2) for k, v in th.items()})
print("ALL CHECKS PASS")
