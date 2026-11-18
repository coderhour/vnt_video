"""Verify every number and claim in the Inscribed Angle formula video and its short (run: python3 verify.py).

Figure coordinates in brief.md are printed at the end (maths coords, y up, circle centre O = (0, 0)).
"""
import math
import random
from math import isclose, comb


def pt(deg, r=5.0):
    t = math.radians(deg)
    return (r * math.cos(t), r * math.sin(t))


def ang(p, v, q):
    """Angle p-v-q in degrees (vertex v)."""
    a = math.atan2(p[1] - v[1], p[0] - v[0])
    b = math.atan2(q[1] - v[1], q[0] - v[0])
    d = abs(math.degrees(a - b)) % 360
    return min(d, 360 - d)


def near(a, b, eps=1e-7):
    return isclose(a, b, abs_tol=eps)


O = (0.0, 0.0)

# --- Figure F (hook, says, proof): A at 220 deg, B at 330 deg, C on the big arc. Arc AB (not containing C) = 110. ---
A, B = pt(220), pt(330)
assert near(ang(A, O, B), 110)
# hook: C slides along the big arc (330 -> 360 -> 220, i.e. 330..580 deg); the angle never changes (55).
for k in range(1, 250):
    C = pt(330 + k)
    assert near(ang(A, C, B), 55), k
# on the other (short) arc the angle is half of 360 - 110 = 250 -> 125 (not used on screen, the rule's "far arc")
assert near(ang(A, pt(275), B), 125)
assert 110 / 2 == 55

# --- Proof case 1 (centre inside): C at 110 deg, diameter C -> D at 290 deg. ---
C, D = pt(110), pt(290)
x, y = ang(A, C, O), ang(O, C, B)
assert near(ang(O, A, C), x) and near(ang(O, B, C), y)          # isosceles: equal base angles
assert near(ang(A, O, C), 180 - 2 * x)                         # triangle sum
assert near(ang(A, O, D), 2 * x) and near(ang(B, O, D), 2 * y)  # straight line C O D
assert near(ang(A, C, B), x + y) and near(ang(A, O, B), 2 * x + 2 * y)
assert near(x, 35) and near(y, 20)   # the builder may NOT show these numbers (proof uses letters only)
# O is inside triangle ACB: all three arcs < 180
arcs = [(330 - 220), (110 + 360 - 330), (220 - 110)]
assert sorted(arcs) == [110, 110, 140] and sum(arcs) == 360 and max(arcs) < 180

# --- Proof case 2 (centre outside): C at 0 deg (= 360), D at 180 deg. inscribed = y - x, central = 2y - 2x ---
C2, D2 = pt(0), pt(180)
# x = angle ACD (20), y = angle BCD (75): the ray CA lies between CD and CB, so angle ACB = y - x
aACD, aBCD = ang(A, C2, D2), ang(B, C2, D2)
assert near(aACD, 20) and near(aBCD, 75)
assert near(ang(A, C2, B), aBCD - aACD) and near(ang(A, C2, B), 55)
assert near(ang(A, O, D2), 2 * aACD) and near(ang(B, O, D2), 2 * aBCD)
assert near(ang(A, O, B), 2 * aBCD - 2 * aACD)
# O outside triangle A C2 B: arc from C2 (360) back to A (220) the long way = 220 > 180
assert 360 - 220 + 0 == 140 and (220 - 0) == 220 > 180

# --- Thales: AB a diameter -> 90 everywhere ---
for k in range(1, 180):
    assert near(ang(pt(0), pt(k), pt(180)), 90)
assert 180 / 2 == 90

# --- General theorem, random check: inscribed = half the arc on the far side ---
random.seed(7)
for _ in range(20000):
    a, b = random.uniform(0, 360), random.uniform(0, 360)
    c = random.uniform(0, 360)
    lo, hi = sorted([a, b])
    if min(abs(c - a), abs(c - b)) < 1e-3:
        continue
    far = (360 - (hi - lo)) if lo < c < hi else (hi - lo)   # arc AB NOT containing C
    assert isclose(ang(pt(a), pt(c), pt(b)), far / 2, abs_tol=1e-6)

# --- Example 1 (bank amc_practice_amc10_geometry_template:c1-446, d1, answer 40; choices hidden) ---
# A at 100, B at 215, C at 315 deg: arc BC (not containing A) = 100, so angle BAC = 50.
E1A, E1B, E1C = pt(100), pt(215), pt(315)
assert near(ang(E1B, E1A, E1C), 50)
assert near(ang(E1B, O, E1C), 100) and 2 * 50 == 100
assert near(ang(O, E1B, E1C), 40) and near(ang(O, E1C, E1B), 40)
assert 180 - 100 == 80 and 80 / 2 == 40
assert max(115, 100, 145) < 180 and 115 + 100 + 145 == 360        # acute: O inside the triangle
# Trap 1: corner A' on the SHORT arc BC (at 265 deg): angle = half of 360 - 100 = 260 -> 130
assert near(ang(E1B, pt(265), E1C), 130) and 360 - 100 == 260 and 260 / 2 == 130

# --- Example 2 (bank amc_practice_amc10_geometry_template:c1-053, d3, answer 900 = choice D) ---
gaps = [30, 50, 35, 45, 40, 55, 25, 42, 38]          # uneven small arcs, degrees (brief Figure S)
assert sum(gaps) == 360 and len(set(gaps)) == 9
pos = [90 + sum(gaps[:i]) for i in range(9)]           # P0 at the top, counter-clockwise
P = [pt(d) for d in pos]
tips = [ang(P[(i - 2) % 9], P[i], P[(i + 2) % 9]) for i in range(9)]
for i in range(9):
    far = sum(gaps[(i + 2 + j) % 9] for j in range(5))  # 5 small arcs from P(i+2) to P(i+7) = P(i-2)
    assert isclose(tips[i], far / 2, abs_tol=1e-6)
assert isclose(sum(tips), 900, abs_tol=1e-6)
assert 9 - 4 == 5                                      # 4 points are not on the far arc (i-2, i-1, i, i+1, i+2 minus ends)
# each small arc is on the far side of exactly 5 tips
for g in range(9):
    seen = sum(1 for i in range(9) if g in [(i + 2 + j) % 9 for j in range(5)])
    assert seen == 5
assert 5 * 360 == 1800 and 1800 / 2 == 900
# random spacings: always 900
for _ in range(2000):
    cuts = sorted(random.uniform(0, 360) for _ in range(9))
    Q = [pt(d) for d in cuts]
    s = sum(ang(Q[(i - 2) % 9], Q[i], Q[(i + 2) % 9]) for i in range(9))
    if min((cuts[(i + 1) % 9] - cuts[i]) % 360 for i in range(9)) > 1:
        assert isclose(s, 900, abs_tol=1e-6)
# wrong choices
assert (9 - 2) * 180 == 1260                           # nonagon inside-angle sum
five = [pt(90 + 72 * i) for i in range(5)]
assert isclose(sum(ang(five[(i - 2) % 5], five[i], five[(i + 2) % 5]) for i in range(5)), 180, abs_tol=1e-6)  # 5-point star
assert 4 * 360 / 2 == 720 and 3 * 360 / 2 == 540       # four arcs per tip / three arcs per tip

# --- Example 3 (bank amc_practice_amc10_geometry_template:c5-063, d4, answer 24 = choice C) ---
R = 13
ab = 2 * math.degrees(math.asin(12 / 13))               # arc AB so that chord AB = 24 (only for drawing)
cd = 180 - ab
assert isclose(2 * R * math.sin(math.radians(cd / 2)), 10)
aA = 200.0
aB = aA + ab
aC = aB + 95                                            # arc BC = 95
aD = aC + cd                                            # arc DA = 85
assert isclose(aD + 85, aA + 360)
pA, pB, pC, pD = (pt(d, R) for d in (aA, aB, aC, aD))
dist = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])
assert isclose(dist(pC, pD), 10) and isclose(dist(pA, pB), 24)
# diagonals perpendicular
v1 = (pC[0] - pA[0], pC[1] - pA[1]); v2 = (pD[0] - pB[0], pD[1] - pB[1])
assert abs(v1[0] * v2[0] + v1[1] * v2[1]) < 1e-9
# the steps, forwards (any arc split BC/DA works: check many)
for bc in range(5, 175):
    da = 180 - bc
    qA, qB, qC, qD = (pt(d, R) for d in (aA, aA + ab, aA + ab + bc, aA + ab + bc + cd))
    u = (qC[0] - qA[0], qC[1] - qA[1]); w = (qD[0] - qB[0], qD[1] - qB[1])
    assert abs(u[0] * w[0] + u[1] * w[1]) < 1e-8          # perpendicular iff arcs AB + CD = 180
    # crossing point P: angles BAC + ABD = 90, = half arc BC + half arc DA
    assert isclose(ang(qB, qA, qC) + ang(qA, qB, qD), 90, abs_tol=1e-7)
    assert isclose(ang(qB, qA, qC), bc / 2, abs_tol=1e-7) and isclose(ang(qA, qB, qD), da / 2, abs_tol=1e-7)
# conversely: perpendicular diagonals force arc AB + arc CD = 180 (random cyclic quads)
for _ in range(20000):
    a = sorted(random.uniform(0, 360) for _ in range(4))
    qA, qB, qC, qD = (pt(d, R) for d in a)
    u = (qC[0] - qA[0], qC[1] - qA[1]); w = (qD[0] - qB[0], qD[1] - qB[1])
    cos = (u[0] * w[0] + u[1] * w[1]) / (math.hypot(*u) * math.hypot(*w))
    if abs(cos) < 1e-4:
        assert isclose((a[1] - a[0]) + (a[3] - a[2]), 180, abs_tol=0.05)
# slide chord CD clockwise by arc BC (95 deg): C -> B, D -> D' = antipode of A
pDp = pt(aD - 95, R)
assert isclose(dist(pt(aC - 95, R), pB), 0, abs_tol=1e-9) and isclose(dist(pB, pDp), 10)
assert isclose(dist(pA, pDp), 26)                               # diameter
assert isclose(ang(pA, pB, pDp), 90)                            # Thales
assert 26 ** 2 == 676 and 10 ** 2 == 100 and 676 - 100 == 576 and 24 ** 2 == 576
# wrong choices: sqrt69 (radius as hypotenuse), 12 (distance from O to CD), 26 (diameter), 2*sqrt194 (adding)
assert 13 ** 2 - 10 ** 2 == 69
assert 13 ** 2 - 5 ** 2 == 144 and 12 ** 2 == 144
assert isclose(math.hypot((pC[0] + pD[0]) / 2, (pC[1] + pD[1]) / 2), 12)
assert 676 + 100 == 776 == 4 * 194
assert 24 not in (math.sqrt(69), 12, 26, 2 * math.sqrt(194))

# --- Short: hook (55 / 110 figure), proof (x, y letters), use = Example 1 (50 -> 100 -> 40) ---
assert 2 * 50 == 100 and (180 - 100) / 2 == 40

print("all checks pass")
print("Figure F: A", tuple(round(c, 3) for c in A), "B", tuple(round(c, 3) for c in B),
      "C", tuple(round(c, 3) for c in pt(110)), "D", tuple(round(c, 3) for c in pt(290)), "C2", pt(0), "D2", tuple(round(c, 3) for c in pt(180)))
print("Example 1: A", tuple(round(c, 3) for c in E1A), "B", tuple(round(c, 3) for c in E1B), "C", tuple(round(c, 3) for c in E1C),
      "A' (trap)", tuple(round(c, 3) for c in pt(265)))
print("Example 2 star angles:", [round(p, 1) for p in pos], "tips", [round(t, 1) for t in tips])
print("Example 3 (deg):", round(aA, 2), round(aB, 2), round(aC % 360, 2), round(aD % 360, 2), "D'", round((aD - 95) % 360, 2), "arcAB", round(ab, 3))
for n, p in zip("ABCD", (pA, pB, pC, pD)):
    print(" ", n, tuple(round(c, 3) for c in p))
print("  D'", tuple(round(c, 3) for c in pDp))
