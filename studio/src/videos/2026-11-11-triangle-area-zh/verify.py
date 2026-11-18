"""Verify every number in the triangle-area formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import math


def area(*pts):
    """Exact polygon area (shoelace)."""
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += F(x1) * F(y2) - F(x2) * F(y1)
    return abs(s) / 2


def half(b, h):
    return F(b) * F(h) / 2


# --- Hook (original): same base 6 on y=0, apexes on the parallel line y=4 -----------------------------
left = [(0, 0), (6, 0), (3, 4)]
right = [(9, 0), (15, 0), (19, 4)]           # slanted one: apex 10 to the right of its base's left end
assert area(*left) == area(*right) == 12      # it's a tie
# proof slide: left apex (3,4) -> (10,4) gives the right triangle moved 9 to the left
assert [(x + 9, y) for x, y in [(0, 0), (6, 0), (10, 4)]] == right
for x in range(-20, 30):                      # apex anywhere on y=4: area never changes
    assert area((0, 0), (6, 0), (x, 4)) == 12

# --- What it says: check base 6, height 4 -> 12 -------------------------------------------------------
assert half(6, 4) == 12 and 6 * 4 == 24 and 24 / 2 == 12

# --- Proof (symbolic, checked over many values) --------------------------------------------------------
for b, h in product(range(1, 15), repeat=2):
    # 1. right triangle = half the b-by-h rectangle; the 180-degree turn about the centre maps one half onto the other
    T1 = [(0, 0), (b, 0), (0, h)]
    T2 = [(b, 0), (b, h), (0, h)]
    rot = sorted((b - x, h - y) for x, y in T1)
    assert rot == sorted(T2)
    assert area(*T1) == area(*T2) == F(b * h, 2) and area(*T1) + area(*T2) == b * h
    # 2. foot of the height inside the base: p + q = b, two right triangles, each half its own rectangle
    for p in range(0, b + 1):
        q = b - p
        tri = [(0, 0), (b, 0), (p, h)]
        assert area(*tri) == half(p, h) + half(q, h) == F(p * h + q * h, 2) == half(b, h)
        # outside twins fill the rest of the rectangle
        if 0 < p < b:
            assert area((0, 0), (0, h), (p, h)) + area((b, 0), (b, h), (p, h)) == b * h - area(*tri)
    # 3. foot outside: extend the base by e; big right triangle minus small right triangle
    for e in range(1, 10):
        tri = [(0, 0), (b, 0), (b + e, h)]
        big = [(0, 0), (b + e, 0), (b + e, h)]
        small = [(b, 0), (b + e, 0), (b + e, h)]
        assert half(b + e, h) == half(b, h) + half(e, h)          # the multiply-out row
        assert area(*tri) == area(*big) - area(*small) == half(b, h)

# Proof figures as drawn: right triangle in a 6x4 box; acute apex (2,4) with p=2, q=4; obtuse base 4, e=2, h=3
assert area((0, 0), (6, 0), (2, 4)) == half(2, 4) + half(4, 4) == 12
assert area((0, 0), (4, 0), (6, 3)) == half(6, 3) - half(2, 3) == half(4, 3) == 6

# --- Example 1 (bank amc_practice_amc8_geometry_template:c1-277, d1): right triangle 9, 12, 15 ---------
assert 9**2 + 12**2 == 15**2                    # 9 and 12 are the legs (right angle between them)
assert 12 * 9 == 108 and half(12, 9) == 54      # answer 54 (bank correct_index 1 = 54, agrees)
# traps: forgot the half 108; slanted side as height 1/2*12*15 = 90; perimeter 36 (bank choice, not used)
assert half(12, 15) == 90 and 9 + 12 + 15 == 36

# --- Example 2 (bank amc_practice_amc8_geometry_template:c1-289, d3; choices changed from 24/30/36/48/60
#     to 12/24/36/48/60 so every wrong choice has a story) ----------------------------------------------
A, B, C, D = (0, 0), (12, 0), (12, 8), (0, 8)
E = (12, 4)    # midpoint of BC
Fp = (6, 8)    # midpoint of CD
assert E == ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2) and Fp == ((C[0] + D[0]) / 2, (C[1] + D[1]) / 2)
rect = 12 * 8
assert rect == 96
abe, ecf, fda = half(12, 4), half(4, 6), half(6, 8)
assert (abe, ecf, fda) == (24, 12, 24)
assert area(A, B, E) == abe and area(E, C, Fp) == ecf and area(Fp, D, A) == fda
assert abe + ecf + fda == 60 and 96 - 60 == 36
assert area(A, E, Fp) == 36                      # direct shoelace: answer 36 (bank says 36, agrees)
# no side of AEF is horizontal or vertical ("no side lies flat along the rectangle"), and none is 12 long
for P1, P2 in [(A, E), (E, Fp), (Fp, A)]:
    assert P1[0] != P2[0] and P1[1] != P2[1]
    assert math.dist(P1, P2) != 12
# wrong choices: 12 = ECF alone, 24 = ABE or FDA alone, 60 = the corners (forgot to subtract), 48 = 1/2*12*8
assert half(12, 8) == 48 == rect / 2
choices2 = [12, 24, 36, 48, 60]
assert sorted(choices2) == choices2 and choices2[2] == 36

# --- Example 3 (bank amc_practice_amc8_geometry_template:c1-868, d4; choices changed from 2/8/10/28/30
#     to 2/10/28/38/58 so every wrong choice has a story) -----------------------------------------------
# P = (x, y) inside 12x8 rectangle: [PAB] = 1/2*12*y = 18, [PBC] = 1/2*8*(12-x) = 20
sols = [(F(x, 4), F(y, 4)) for x in range(1, 48) for y in range(1, 32)
        if half(12, F(y, 4)) == 18 and half(8, 12 - F(x, 4)) == 20]
assert sols == [(7, 3)]
P = (7, 3)
assert 12 / 2 == 6 and 6 * 3 == 18 and 8 / 2 == 4 and 4 * 5 == 20 and 12 - 5 == 7
assert area(P, A, B) == 18 and area(P, B, C) == 20
# diagonal AC: y = 2x/3 passes through grid points (3,2), (6,4), (9,6); at x=7 it is 14/3 > 3, so P is below it
for gx, gy in [(3, 2), (6, 4), (9, 6)]:
    assert F(2 * gx, 3) == gy
assert F(2 * 7, 3) > 3
assert area(A, B, C) == 48
assert area(P, A, B) + area(P, B, C) + area(P, A, C) == area(A, B, C)   # P inside ABC: three pieces
assert 18 + 20 == 38 and 48 - 38 == 10 and area(P, A, C) == 10          # bank says 10, agrees
# wrong choices: 2 = 20 - 18; 38 = 18 + 20; 58 = 96 - 18 - 20 (= the other half ACD, 48, plus PAC); 28 = PDA = 1/2*8*7
assert 20 - 18 == 2 and 96 - 18 - 20 == 58
assert area(P, C, D) + area(P, D, A) == 58 == area(A, C, D) + area(P, A, C) and area(A, C, D) == 48
assert area(P, D, A) == half(8, 7) == 28
choices3 = [2, 10, 28, 38, 58]
assert sorted(choices3) == choices3 and choices3[1] == 10

# --- Common traps -------------------------------------------------------------------------------------
assert 12 * 9 == 108 and half(12, 15) == 90 and 15 != 9
# leaning triangle: base 4, height 3, extra piece 2 -> right answer 6, adding the piece -> 9
assert area((0, 0), (4, 0), (6, 3)) == half(4, 3) == 6 and half(4 + 2, 3) == 9

# --- Pro tips -----------------------------------------------------------------------------------------
# a line from a corner to the midpoint of the opposite side halves the area (equal bases, same height)
for (x, y) in product(range(-5, 12), range(1, 9)):
    for b in range(2, 12, 2):
        M = (b // 2, 0)
        assert area((0, 0), M, (x, y)) == area(M, (b, 0), (x, y)) == area((0, 0), (b, 0), (x, y)) / 2
# backwards: h = 2A / b (Example 3)
assert F(2 * 18, 12) == 3 and F(2 * 20, 8) == 5

# --- Short: reuses the proof and Example 1 (12, 9 -> 54) ------------------------------------------------
assert half(12, 9) == 54
print("all checks pass")
