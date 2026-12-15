"""Verify c1-391 (amc_practice_amc8_geometry_template): Pick's rule, same edge dots, twice the inside dots.
Every number the narration states is checked here (brute-force dot counts for the example shapes)."""
from fractions import Fraction as F
from math import gcd
from itertools import product

CHOICES = [15, 16, 18, 19, 21]
CORRECT_INDEX = 0


def area(P):
    s = 0
    for i in range(len(P)):
        x1, y1 = P[i]; x2, y2 = P[(i + 1) % len(P)]
        s += x1 * y2 - x2 * y1
    return F(abs(s), 2)


def on_seg(p, a, b):
    (x, y), (x1, y1), (x2, y2) = p, a, b
    if (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1):
        return False
    return min(x1, x2) <= x <= max(x1, x2) and min(y1, y2) <= y <= max(y1, y2)


def inside(p, P):  # strictly inside (ray casting); edge points excluded first
    x, y = p; c = False
    for i in range(len(P)):
        (x1, y1), (x2, y2) = P[i], P[(i + 1) % len(P)]
        if (y1 > y) != (y2 > y) and x < x1 + F(y - y1) * (x2 - x1) / (y2 - y1):
            c = not c
    return c


def count(P):
    xs = [p[0] for p in P]; ys = [p[1] for p in P]
    B = I = 0
    for x in range(min(xs), max(xs) + 1):
        for y in range(min(ys), max(ys) + 1):
            if any(on_seg((x, y), P[i], P[(i + 1) % len(P)]) for i in range(len(P))):
                B += 1
            elif inside((x, y), P):
                I += 1
    return B, I


def pick(I, B):
    return I + F(B, 2) - 1


# Pick's rule itself: brute-force check on every lattice triangle in a 7x7 box
for a, b, c in product(product(range(7), range(7)), repeat=3):
    if a != (0, 0):
        continue
    P = [a, b, c]
    if area(P) == 0:
        continue
    B, I = count(P)
    assert area(P) == pick(I, B), P
print("Pick's rule holds on every lattice triangle in a 7x7 box")

# --- main solution ---
B = 8; A_nora = 9
I_nora = A_nora - F(B, 2) + 1          # 9 - 4 + 1
assert F(B, 2) == 4 and F(B, 2) - 1 == 3
assert I_nora == 6 and A_nora - 3 == 6
I_leo = 2 * I_nora
assert I_leo == 12
A_leo = pick(I_leo, B)
assert A_leo == 15 == CHOICES[CORRECT_INDEX]
print("Leo's area:", A_leo)

# answer is forced: ANY shape with B=8, A=9 has I=6, so ANY Leo shape has area 15
for I in range(0, 40):
    if pick(I, 8) == 9:
        assert I == 6

# test shape: 2 by 2 square
sq = [(0, 0), (2, 0), (2, 2), (0, 2)]
assert count(sq) == (8, 1) and area(sq) == 4 == pick(1, 8) == 2 * 2

# --- concrete shapes (sol1-check) ---
nora = [(0, 0), (6, 0), (2, 3)]
leo = [(0, 0), (6, 0), (2, 5)]       # top corner pulled up two rows
assert count(nora) == (8, 6) and area(nora) == 9 == F(6 * 3, 2)
assert count(leo) == (8, 12) and area(leo) == 15 == F(6 * 5, 2)
# base has 7 dots, slanted sides hit no dot except the corners, so 7 + 1 = 8
base_dots = sum(1 for x in range(0, 7) if on_seg((x, 0), (0, 0), (6, 0)))
assert base_dots == 7
for P in (nora, leo):
    for e in ((P[0], P[2]), (P[1], P[2])):
        dx, dy = e[1][0] - e[0][0], e[1][1] - e[0][1]
        assert gcd(abs(dx), abs(dy)) == 1   # no dot strictly between the ends
print("example triangles: Nora B=8 I=6 A=9, Leo B=8 I=12 A=15")

# --- solution 2: same edge part, each extra inside dot adds one unit ---
assert A_nora - 3 == 6 and I_leo - I_nora == 6 and A_nora + 6 == 15
for I in range(0, 30):
    assert pick(I + 1, 8) - pick(I, 8) == 1

# --- traps, as spoken ---
assert 2 * A_nora == 18 == CHOICES[2]                     # double Nora's area
assert 12 + 4 == 16 == CHOICES[1]                         # forgot the minus one
assert 12 + 8 - 1 == 19 == CHOICES[3]                     # all eight edge dots, not half
assert 2 * 9 == 18 and 18 + 4 - 1 == 21 == CHOICES[4]     # thought Nora had nine inside
print("traps: 18, 16, 19, 21 check")

# --- variant: Fern, ten edge dots, area 12, three times the inside dots ---
Bv = 10; Av = 12
assert F(Bv, 2) == 5 and F(Bv, 2) - 1 == 4
Iv = Av - 4
assert Iv == 8 and 3 * Iv == 24
Av2 = pick(24, Bv)
assert Av2 == 28
print("variant answer:", Av2)
# both variant shapes exist (search lattice triangles / quadrilaterals)
ex = {}
for b, c in product(product(range(12), range(12)), repeat=2):
    P = [(0, 0), b, c]
    if area(P) in (12, 28) and area(P) not in ex:
        if count(P) == (10, {12: 8, 28: 24}[area(P)]):
            ex[area(P)] = P
assert set(ex) == {12, 28}, ex
print("variant example shapes:", ex)
print("ALL OK")
