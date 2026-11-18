"""Verify every number and claim in the trapezoid / parallelogram area formula video (run: python3 verify.py).

Example sources:
- Ex 1: own (right trapezoid, bases 5 and 11, height 8, slanted side 10), answer 64, no choices.
- Ex 2: bank amc_practice_amc8_geometry_template:c1-338 (d3), answer 112 (choice C); choices unchanged.
- Ex 3: bank amc_practice_amc8_geometry_template:c1-352 (d4), answer 100 (choice C); choices unchanged.
"""
from fractions import Fraction as F
import math


def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(F(s, 2))


def trap(b1, b2, h):
    return F(1, 2) * (b1 + b2) * h


def dist(p, q):
    return math.dist(p, q)


# --- Figure 1 (intro, names, check, proof2, proof3, traps L5, tips): b1 = 7 (bottom), b2 = 3 (top), h = 4 ---
T = [(0, 0), (7, 0), (5, 4), (2, 4)]
assert shoelace(T) == trap(7, 3, 4) == 20
assert 3 + 7 == 10 and F(10, 2) == 5 and 5 * 4 == 20  # check scene rows

# --- Figure 2 parallelogram (para, proof1, traps L4): base 9, slanted side 5, height 4 ---
P = [(0, 0), (9, 0), (12, 4), (3, 4)]
assert shoelace(P) == 9 * 4 == 36
assert dist((0, 0), (3, 4)) == 5 == dist((9, 0), (12, 4))  # slanted sides 5 (3-4-5)
assert 9 * 5 == 45 != 36  # trap: slanted side as height
# proof1: drop height from (3,4) to (3,0) (foot ON the base, since 3 < 9); cut triangle slides by (+9, 0)
cut = [(0, 0), (3, 0), (3, 4)]
moved = [(x + 9, y) for x, y in cut]
assert moved == [(9, 0), (12, 0), (12, 4)]
rect = [(3, 0), (12, 0), (12, 4), (3, 4)]
assert shoelace(rect) == shoelace(P) == 9 * 4
# the moved triangle fills exactly the right-end gap: rectangle = (parallelogram - cut) + moved
assert shoelace(P) - shoelace(cut) + shoelace(moved) == shoelace(rect)

# --- proof2: copy of T turned half a turn about the midpoint of the right leg (7,0)-(5,4) = (6,2) ---
c = (6, 2)
rot = lambda p: (2 * c[0] - p[0], 2 * c[1] - p[1])
copy = [rot(p) for p in T]
assert copy == [(12, 4), (5, 4), (7, 0), (10, 0)]
# the shared leg maps onto itself (ends swap)
assert rot((7, 0)) == (5, 4) and rot((5, 4)) == (7, 0)
# union = parallelogram (0,0) (10,0) (12,4) (2,4): bottom 7 + 3, top 3 + 7, both = b1 + b2
U = [(0, 0), (10, 0), (12, 4), (2, 4)]
assert shoelace(U) == shoelace(T) + shoelace(copy) == (7 + 3) * 4 == 40
assert (10 - 0) == (12 - 2) == 7 + 3  # top and bottom both b1 + b2, parallel (both horizontal) -> parallelogram
assert shoelace(T) == F(1, 2) * shoelace(U)
# symbolic: many trapezoids, rotation about mid-leg always gives base b1+b2, area 2 * trapezoid
for b1 in range(2, 12):
    for b2 in range(1, b1):
        for off in range(0, b1 - b2 + 1):
            for h in range(1, 6):
                t = [(0, 0), (b1, 0), (off + b2, h), (off, h)]
                m = (F(b1 + off + b2, 2), F(h, 2))
                cp = [(2 * m[0] - x, 2 * m[1] - y) for x, y in t]
                assert sorted(y for _, y in cp) == sorted([0, 0, h, h])
                assert shoelace(t) == trap(b1, b2, h)
                # copy's bottom is b2 (rotated top), so bottom line = b1 + b2
                bottom = [x for x, y in cp if y == 0]
                assert max(bottom) - min(bottom) == b2 and min(bottom) == b1

# --- proof3: diagonal (2,4)-(7,0) cuts T into two triangles, bases b1 and b2, same height h ---
t1 = [(0, 0), (7, 0), (2, 4)]  # base b1 on the bottom, apex on top line
t2 = [(2, 4), (5, 4), (7, 0)]  # base b2 on the top, apex on bottom line
assert shoelace(t1) == F(1, 2) * 7 * 4 and shoelace(t2) == F(1, 2) * 3 * 4
assert shoelace(t1) + shoelace(t2) == shoelace(T)

# --- Example 1 (own): right trapezoid (0,0) (11,0) (5,8) (0,8): bases 11 and 5, height 8 (left side), slanted 10 ---
E1 = [(0, 0), (11, 0), (5, 8), (0, 8)]
assert dist((11, 0), (5, 8)) == 10
assert 5 + 11 == 16 and F(16, 2) == 8 and 8 * 8 == 64
assert shoelace(E1) == trap(5, 11, 8) == 64
# traps on it: forgot the half 16 * 8 = 128; slanted side as height 1/2 * 16 * 10 = 80
cp1 = [(16 - x, 8 - y) for x, y in E1]  # copy turned about (8,4), middle of the slanted side
assert cp1 == [(16, 8), (5, 8), (11, 0), (16, 0)] and shoelace(E1) + shoelace(cp1) == 16 * 8
assert 16 * 8 == 128 and F(1, 2) * 16 * 10 == 80

# --- Example 2 (c1-338): isosceles trapezoid, bases 8 and 20, perimeter 48 ---
legs = 48 - 8 - 20
assert legs == 20 and legs // 2 == 10
ends = 20 - 8
assert ends == 12 and ends // 2 == 6
assert 6**2 == 36 and 10**2 == 100 and 100 - 36 == 64 and math.isqrt(64) == 8
h2 = 8
E2 = [(0, 0), (20, 0), (14, 8), (6, 8)]  # A B C D
assert dist((0, 0), (6, 8)) == dist((20, 0), (14, 8)) == 10
assert 8 + 20 + 10 + 10 == 48
assert 8 + 20 == 28 and 28 // 2 == 14 and 14 * 8 == 112
assert shoelace(E2) == trap(8, 20, h2) == 112
choices2 = [56, 84, 112, 140, 224]
assert 28 * 8 == 224          # forgot the half
assert 112 // 2 == 56         # halved twice
assert 14 * 10 == 140         # leg 10 as the height
assert 14 * 6 == 84           # end piece 6 as the height
assert sorted(choices2) == choices2 and choices2[2] == 112

# --- Example 3 (c1-352): isosceles trapezoid ABCD, AB = 14 parallel to DC = 6, diagonals perpendicular ---
A, B, C, D = (0, 0), (14, 0), (10, 10), (4, 10)
assert dist(A, B) == 14 and dist(D, C) == 6
assert dist(A, D) == dist(B, C)  # isosceles
# diagonals AC and BD perpendicular
assert (C[0] - A[0]) * (D[0] - B[0]) + (C[1] - A[1]) * (D[1] - B[1]) == 0
# crossing point P = (7,7): on both diagonals and on the mirror line x = 7
Pt = (7, 7)
assert Pt[1] == Pt[0] and Pt[1] == -(Pt[0] - 14)  # AC: y = x ; BD: y = 14 - x
assert dist(Pt, A) == dist(Pt, B) and dist(Pt, D) == dist(Pt, C)
M, N = (7, 0), (7, 10)
# angle PAB = 45 deg; PM = AM = 7; PN = DN = 3
ang = math.degrees(math.atan2(Pt[1] - A[1], Pt[0] - A[0]))
assert abs(ang - 45) < 1e-12
assert dist(Pt, M) == dist(A, M) == 7 == 14 / 2
assert dist(Pt, N) == dist(D, N) == 3 == 6 / 2
assert 90 + 45 + 45 == 180
assert 7 + 3 == 10
assert 14 + 6 == 20 and 20 // 2 == 10 and 10 * 10 == 100
assert shoelace([A, B, C, D]) == trap(14, 6, 10) == 100
choices3 = [50, 60, 100, 140, 200]
assert 20 * 10 == 200   # forgot the half
assert 100 // 2 == 50   # halved twice
assert 14 * 10 == 140 and 6 * 10 == 60  # one base only
# fun fact: isosceles trapezoid with perpendicular diagonals -> height = average of bases (any sizes)
for b1 in range(2, 30):
    for b2 in range(1, b1):
        a, c2 = F(b1, 2), F(b2, 2)
        # A(-a,0) B(a,0) C(c2,h) D(-c2,h): AC . BD = 0  <=>  -(a+c2)^2 + h^2 = 0
        h = a + c2
        assert (c2 + a) * (-c2 - a) + h * h == 0
        assert h == F(b1 + b2, 2)

# --- Traps L5/L6: trapezoid on its side (Figure 1 turned a quarter turn) still has bases 7 and 3, height 4 ---
side = [(-y, x) for x, y in T]
assert shoelace(side) == 20

# --- Pro tips ---
# b2 = 0 -> triangle; b1 = b2 -> parallelogram
for b in range(1, 20):
    for h in range(1, 10):
        assert trap(b, 0, h) == F(1, 2) * b * h
        assert trap(b, b, h) == b * h
# backwards: b1 + b2 = 2A / h (Ex 1 numbers as a check)
assert F(2 * 64, 8) == 16 == 5 + 11
# midline joining the middles of the legs = average of the bases; area = midline * h
mL = ((0 + 2) / 2, (0 + 4) / 2)
mR = ((7 + 5) / 2, (0 + 4) / 2)
assert mL == (1, 2) and mR == (6, 2) and dist(mL, mR) == 5 == (7 + 3) / 2
assert 5 * 4 == shoelace(T)

print("all checks pass")
