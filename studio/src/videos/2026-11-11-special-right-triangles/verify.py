"""Verify every number in the special right triangles formula video (run: python3 verify.py)."""
import math
import random
from sympy import sqrt, Rational as R, simplify, nsimplify, atan, pi, deg, acos

def eq(a, b):
    return simplify(a - b) == 0

def ang(p, q, r):
    """Angle at q (degrees) in triangle p q r, numeric."""
    v1 = (p[0] - q[0], p[1] - q[1]); v2 = (r[0] - q[0], r[1] - q[1])
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))
    return math.degrees(math.acos(max(-1, min(1, c))))

# --- Hook: square side 5. Two sides = 10, diagonal = 5 root 2 (shorter than 10). ---
assert 5 + 5 == 10 and eq(sqrt(5**2 + 5**2), 5 * sqrt(2)) and 5 * math.sqrt(2) < 10

# --- What it says: 1 : 1 : root 2 and 1 : root 3 : 2, Pythagoras checks ---
assert 1**2 + 1**2 == 2 and eq(sqrt(2) ** 2, 2)
assert eq(1**2 + sqrt(3) ** 2, 4) and 1 + 3 == 4 and 2**2 == 4
assert math.sqrt(3) < 2  # the 2 (hypotenuse) is the longest side, not root 3
# bigger angle <-> longer side: 30/60/90 sides 1, root3, 2 increasing; law of sines check
for A, side in [(30, 1), (60, math.sqrt(3)), (90, 2)]:
    assert abs(side / math.sin(math.radians(A)) - 2) < 1e-12
for A, side in [(45, 1), (90, math.sqrt(2))]:
    assert abs(side / math.sin(math.radians(A)) - math.sqrt(2)) < 1e-12

# --- Proof 1: half a square, many x. Diagonal splits 90 into 45 + 45; x^2 + x^2 = d^2 -> d = x root 2 ---
for x in [R(1), R(2), R(3, 2), R(5), R(7, 3)]:
    d2 = x**2 + x**2
    assert eq(d2, 2 * x**2) and eq(sqrt(d2), x * sqrt(2)) and eq((x * sqrt(2)) ** 2, 2 * x**2)
# angles of the half-square triangle (0,0) (4,0) (0,4)
P = [(0, 0), (4, 0), (0, 4)]
assert abs(ang(P[1], P[0], P[2]) - 90) < 1e-9 and abs(ang(P[0], P[1], P[2]) - 45) < 1e-9 and abs(ang(P[0], P[2], P[1]) - 45) < 1e-9
assert 5 * sqrt(2) != 10

# --- Proof 2: half an equilateral triangle, side 2x. Angles 180/3 = 60; halves -> bottoms x, x; top 30; h = x root 3 ---
assert 180 / 3 == 60 and 180 - 60 - 90 == 30
for x in [R(1), R(2), R(5, 2), R(6)]:
    # both halves: hypotenuse 2x, shared height h -> bottom = sqrt((2x)^2 - h^2), same for both
    h2 = (2 * x) ** 2 - x**2
    assert eq((2 * x) ** 2, 4 * x**2) and eq(h2, 3 * x**2) and eq(sqrt(h2), x * sqrt(3))
# figure: equilateral (-2,0) (2,0) (0, 2 root 3), x = 2 drawing units
T = [(-2, 0), (2, 0), (0, 2 * math.sqrt(3))]
for i in range(3):
    assert abs(math.dist(T[i], T[(i + 1) % 3]) - 4) < 1e-12
F = (0, 0)  # foot of the height = midpoint
assert abs(ang(T[1], F, T[2]) - 90) < 1e-9 and abs(ang(F, T[2], T[1]) - 30) < 1e-9 and abs(ang(F, T[1], T[2]) - 60) < 1e-9

# --- Example 1 (bank amc_practice_amc10_geometry_template:c1-114, answer index 2: 6 + 6 root 3) ---
# angle B = 45, angle C = 30, altitude AD = 6. Coordinates D=(0,0), A=(0,6), B=(-6,0), C=(6 root 3, 0).
A, B, C, D = (0, 6), (-6, 0), (6 * math.sqrt(3), 0), (0, 0)
assert abs(ang(A, B, C) - 45) < 1e-9 and abs(ang(A, C, B) - 30) < 1e-9
assert 180 - 45 - 90 == 45 and 180 - 30 - 90 == 60   # angle BAD; angle CAD
BD, DC = 6, 6 * sqrt(3)       # 45-45-90: legs equal; 30-60-90: AD = 6 is the short leg (across from 30)
assert abs(math.dist(B, D) - 6) < 1e-12 and abs(math.dist(D, C) - float(DC)) < 1e-12
BC = BD + DC
assert eq(BC, 6 + 6 * sqrt(3)) and abs(math.dist(B, C) - float(BC)) < 1e-12

# --- Example 2 (bank amc_practice_amc10_geometry_template:c1-154, answer index 1: 4 root 3 - 4) ---
# angle A = 30, angle B = 135, BC = 4. H = foot from C on line AB extended past B.
choices2 = [2 * sqrt(3) - 2, 4 * sqrt(3) - 4, 8 * sqrt(3) - 8, 4 * sqrt(3) + 4, 8 * sqrt(3) + 8]
assert 180 - 135 == 45 and 180 - 45 - 90 == 45  # angle CBH (straight line at B), angle BCH
leg = 4 / sqrt(2)
assert eq(leg, 4 * sqrt(2) / 2) and eq(leg, 2 * sqrt(2))   # CH = BH = 2 root 2
CH = BH = 2 * sqrt(2)
AH = CH * sqrt(3)                           # CH is across from the 30 -> short leg; AH long leg
assert eq(AH, 2 * sqrt(6)) and eq(sqrt(2) * sqrt(3), sqrt(6))
area_ACH = R(1, 2) * AH * CH
assert eq(R(1, 2) * 2 * sqrt(6) * 2 * sqrt(2), 2 * sqrt(12)) and eq(2 * sqrt(12), 4 * sqrt(3)) and eq(sqrt(12), 2 * sqrt(3))
assert eq(area_ACH, 4 * sqrt(3))
area_BCH = R(1, 2) * BH * CH
assert eq(area_BCH, 4) and eq(2 * sqrt(2) * 2 * sqrt(2), 8)
area = area_ACH - area_BCH
assert eq(area, choices2[1])
# coordinate cross-check: A=(0,0), H=(2 root 6, 0), B = (2 root 6 - 2 root 2, 0), C = (2 root 6, 2 root 2)
a_, h_ = (0, 0), (2 * math.sqrt(6), 0)
b_ = (2 * math.sqrt(6) - 2 * math.sqrt(2), 0); c_ = (2 * math.sqrt(6), 2 * math.sqrt(2))
assert abs(ang(b_, a_, c_) - 30) < 1e-9 and abs(ang(a_, b_, c_) - 135) < 1e-9 and abs(math.dist(b_, c_) - 4) < 1e-12
shoelace = abs(a_[0] * (b_[1] - c_[1]) + b_[0] * (c_[1] - a_[1]) + c_[0] * (a_[1] - b_[1])) / 2
assert abs(shoelace - float(area)) < 1e-12
# wrong choices ("if you ..., you'd get ..."):
assert eq(2 * area, choices2[2])                       # forgot the one over two (both triangles): 8 root 3 - 8
assert eq(area_ACH + area_BCH, choices2[3])            # added the small triangle instead of taking it away
assert eq(2 * (area_ACH + area_BCH), choices2[4])      # both slips
# halved the four (30-60-90 rule) in the 45-45-90: CH = BH = 4 / 2 = 2, AH = 2 root 3
ch_w = bh_w = 2; ah_w = ch_w * sqrt(3)
assert eq(R(1, 2) * ah_w * ch_w - R(1, 2) * bh_w * ch_w, choices2[0])

# --- Example 3 (bank amc_practice_amc10_geometry_template:c1-869, answer index 2: 56 - 16 root 3 / 3) ---
choices3 = [56 - 32 * sqrt(3) / 3, 56 - 8 * sqrt(3), 56 - 16 * sqrt(3) / 3, 56 - 4 * sqrt(3), 56 - 8 * sqrt(3) / 3]
assert 2 + 12 + 2 + 12 == 28 and 2 * 28 == 56
# 30-60-90 with long leg 2: x root 3 = 2 -> x = 2/root3, hypotenuse 2x = 4/root3 = 4 root3 / 3
x3 = 2 / sqrt(3)
assert eq(x3 * sqrt(3), 2) and eq(2 * x3, 4 / sqrt(3)) and eq(4 / sqrt(3), 4 * sqrt(3) / 3)
side = 4 * sqrt(3) / 3
assert eq(4 * side, 16 * sqrt(3) / 3) and eq(56 - 4 * side, choices3[2])
# wrong choices
assert eq(4 * sqrt(3), 4 * sqrt(3)) and eq(56 - 4 * sqrt(3), choices3[3])   # 2 as hypotenuse -> side = root 3 (long leg of hyp-2)
assert eq(sqrt(3) * 1, sqrt(3))                                             # hyp 2 -> short 1, long root 3
assert eq(56 - 4 * (2 * sqrt(3)), choices3[1])                              # each side made 2 root 3 -> 56 - 8 root 3
assert not any(eq(56 - 16 * sqrt(3), c) for c in choices3)                  # multiplying instead of dividing (side 2/root3 -> 2 root3 times 2) is NOT a choice
assert eq(4 * 2 * sqrt(3), 8 * sqrt(3))
assert eq(56 - 8 * side, choices3[0])                                       # each hidden side taken away twice
assert eq(56 - 2 * side, choices3[4])                                       # only two sides taken away
assert eq(8 * side, 32 * sqrt(3) / 3) and eq(2 * side, 8 * sqrt(3) / 3)

# numeric union perimeter: rect1 [-6,6]x[-1,1]; rect2 = rect1 rotated 60 degrees about the origin
def rect(theta):
    u = (math.cos(theta), math.sin(theta)); n = (-math.sin(theta), math.cos(theta))
    return [(6 * u[0] * s + 1 * n[0] * t, 6 * u[1] * s + 1 * n[1] * t) for s, t in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
def inside(p, theta):  # strictly inside rect rotated by theta
    u = (math.cos(theta), math.sin(theta)); n = (-math.sin(theta), math.cos(theta))
    a = p[0] * u[0] + p[1] * u[1]; b = p[0] * n[0] + p[1] * n[1]
    return abs(a) < 6 - 1e-12 and abs(b) < 1 - 1e-12
th = math.radians(60)
per = 0.0; N = 200000
for poly, other in [(rect(0), th), (rect(th), 0)]:
    for i in range(4):
        p, q = poly[i], poly[(i + 1) % 4]
        L = math.dist(p, q)
        out = sum(1 for k in range(N) if not inside((p[0] + (q[0] - p[0]) * (k + .5) / N, p[1] + (q[1] - p[1]) * (k + .5) / N), other))
        per += L * out / N
assert abs(per - float(choices3[2])) < 1e-3, per
# overlap rhombus vertices (brief): (-1/root3, 1), (root3, 1), (1/root3, -1), (-root3, -1); each side 4/root3
rh = [(-1 / math.sqrt(3), 1), (math.sqrt(3), 1), (1 / math.sqrt(3), -1), (-math.sqrt(3), -1)]
for i in range(4):
    assert abs(math.dist(rh[i], rh[(i + 1) % 4]) - 4 / math.sqrt(3)) < 1e-12
# zoom triangle: P=(-1/root3, 1), Q=(root3, 1) on rect1's top edge, F = foot across rect2 = (2/root3, 0)
Pz, Qz, Fz = rh[0], rh[1], (2 / math.sqrt(3), 0)
assert abs(math.dist(Pz, Fz) - 2) < 1e-12 and abs(ang(Pz, Fz, Qz) - 90) < 1e-9
assert abs(ang(Pz, Qz, Fz) - 60) < 1e-9 and abs(ang(Qz, Pz, Fz) - 30) < 1e-9
assert abs(math.dist(Fz, Qz) - 2 / math.sqrt(3)) < 1e-12   # short leg (across from 30)
# F lies on rect2's far long edge
n2 = (-math.sin(th), math.cos(th)); assert abs(Fz[0] * n2[0] + Fz[1] * n2[1] + 1) < 1e-12
assert abs(Qz[0] * n2[0] + Qz[1] * n2[1] + 1) < 1e-12 and abs(Pz[0] * n2[0] + Pz[1] * n2[1] - 1) < 1e-12

# --- Traps (exactly true) ---
assert eq(6 / sqrt(3), 2 * sqrt(3)) and not eq(6 / sqrt(3), 6 * sqrt(3))   # trap four
assert not eq(5 * sqrt(2), 10)                    # diagonal is not twice the side
# short leg is half the hypotenuse (10 -> 5), long leg 5 root 3 (not 10)
assert eq(sqrt(10**2 - 5**2), 5 * sqrt(3))
# converse: right triangle, legs equal -> 45-45-90; hypotenuse twice a leg -> 30-60-90
for x in [1, 2.5, 7]:
    assert abs(math.degrees(math.atan2(x, x)) - 45) < 1e-9
    other = math.sqrt((2 * x) ** 2 - x * x)
    assert abs(math.degrees(math.atan2(x, other)) - 30) < 1e-9
# 30-30-120 isosceles = two 30-60-90 back to back: sides 2,2 -> base 2 root 3
assert eq(2 * (2 * sqrt(3) / 2), 2 * sqrt(3)) and abs(ang((-math.sqrt(3), 0), (0, 1), (math.sqrt(3), 0)) - 120) < 1e-9
print("all checks pass")
