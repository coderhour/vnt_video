"""Verify every number in the Pythagorean theorem formula video (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import math

# --- What it says: 3-4-5 check, and the proof's areas (a, b symbolic -> check many values) ---
assert 3**2 + 4**2 == 5**2 == 25
for a, b in product(range(1, 12), repeat=2):
    c2 = a * a + b * b
    # big square (a+b)^2 = 4 triangles + tilted square c^2
    assert (a + b) ** 2 == 4 * F(a * b, 2) + c2
    # rearranged: same big square = 4 triangles (two a-by-b rectangles) + a^2 + b^2
    assert (a + b) ** 2 == 2 * (a * b) + a * a + b * b

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-818): ladder 17, foot 8 from wall ---
h = math.isqrt(17**2 - 8**2)
assert h * h == 289 - 64 == 225 and h == 15
# traps: 17-8 = 9 (choice A), 17+8 = 25 (choice E), using 17 as a leg: sqrt(17^2+8^2)=sqrt(353) not whole, 17 itself (D), 12 (B)
assert 17 - 8 == 9 and 17 + 8 == 25 and math.isqrt(353) ** 2 != 353

# --- Example 2 (bank amc_practice_amc8_geometry_template:c1-431): tangent circles r=4, R=9, common outer tangent PQ ---
# Centres distance 13 (touching), drop from small centre parallel to PQ: vertical gap 9-4 = 5.
pq = math.isqrt(13**2 - 5**2)
assert pq == 12 and pq * pq == 144
# numeric check by coordinates: tangent line y=0, small circle centre (0,4), big centre (x,9), touching => dist 13
x = math.sqrt(13**2 - 5**2)
assert abs(math.dist((0, 4), (x, 9)) - 13) < 1e-12 and abs(x - 12) < 1e-12
assert 2 * math.sqrt(4 * 9) == 12  # pro-tip: PQ = 2*sqrt(rR)
# wrong choices: 5 = 9-4, 13 = 4+9, 36 = 4*9, 14 = ? (no clean story: "just a near miss", say so)

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-773): rectangle AB=8, AD=10, fold A-E, D lands on BC ---
# Coordinates: A(0,0), B(8,0), C(8,10), D(0,10). E on CD (y=10). D' on BC (x=8).
bd = math.isqrt(10**2 - 8**2)          # AD' = AD = 10
assert bd == 6
cd_ = 10 - bd                           # D'C = 4
# DE = x, EC = 8 - x, ED' = x: (8-x)^2 + 4^2 = x^2  ->  64 - 16x + x^2 + 16 = x^2  ->  x = 5
xs = [F(x) for x in range(0, 9) if (8 - x) ** 2 + cd_**2 == x * x]
assert xs == [5]
assert 64 + 16 == 80 and F(80, 16) == 5
# coordinate check: E=(5,10), D'=(8,6): reflection of D(0,10) over line AE maps to D'
E, Dp = (5, 10), (8, 6)
assert math.dist(E, (0, 10)) == math.dist(E, Dp) == 5 and math.dist((0, 0), Dp) == 10
# AE is the perpendicular bisector of D D': midpoint (4,8) lies on AE (y = 2x), and DD' ⟂ AE
assert 8 == 2 * 4 and ((8 - 0) * 5 + (6 - 10) * 10 == 0)
# wrong choices: 6 = BD' (D), 8 = full side (E), 4 = D'C (B), 3 = EC = 8 - 5 (A)
assert 8 - 5 == 3

# --- Pro tips: triples and multiples ---
for a, b, c in [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (6, 8, 10), (9, 12, 15)]:
    assert a * a + b * b == c * c
# Trap: (5, 12, 13) * k still works; adding the same number does not: (4,5,6)
assert 4**2 + 5**2 != 6**2
# Converse: 6, 8, 11 -> 36+64=100 < 121 => obtuse;  6, 8, 9 -> 100 > 81 => acute
assert 6**2 + 8**2 < 11**2 and 6**2 + 8**2 > 9**2
print("all checks pass")
