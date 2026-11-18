"""Verify every number in the area / volume scaling formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import math

# --- Hook / pro tip: double a cube's edge -> 8x volume, 4x surface area ---
for e in range(1, 20):
    assert (2 * e) ** 3 == 8 * e**3 and 6 * (2 * e) ** 2 == 4 * (6 * e * e)

# --- What it says: square side 3 -> 6, area 9 -> 36 = 4 * 9, 4 = 2^2 ---
assert 3 * 3 == 9 and 6 * 6 == 36 and 36 == 4 * 9 and 4 == 2**2

# --- Proof: scaling identities over many values (rectangle, triangle, box) ---
for k, w, h, d in product([F(1, 3), F(1, 2), F(3, 4), 2, 3, 5], range(1, 7), range(1, 7), range(1, 7)):
    assert (k * w) * (k * h) == k**2 * (w * h)                 # rectangle: one k per length
    assert F(1, 2) * (k * w) * (k * h) == k**2 * F(w * h, 2)   # triangle: half base times height
    assert (k * w) * (k * h) * (k * d) == k**3 * (w * h * d)   # box: three k's

def area(p):  # shoelace
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / F(2)

def sides(p):
    return sorted((p[i][0] - p[(i + 1) % 3][0]) ** 2 + (p[i][1] - p[(i + 1) % 3][1]) ** 2 for i in range(3))

# Tiling: small triangle T = A(0,0) B(4,0) C(1,3) (a general, scalene triangle, as in brief.md)
A, B, C = (F(0), F(0)), (F(4), F(0)), (F(1), F(3))
T = [A, B, C]
add = lambda p, v: (p[0] + v[0], p[1] + v[1])
sub = lambda p, q: (p[0] - q[0], p[1] - q[1])
# x2: big triangle (0,0) (8,0) (2,6); 3 corner copies by translation + the middle gap
big2 = [(F(0), F(0)), (F(8), F(0)), (F(2), F(6))]
corners2 = [[add(p, v) for p in T] for v in [(0, 0), (4, 0), (1, 3)]]
gap2 = [B, C, add(B, sub(C, A))]  # (4,0) (1,3) (5,3)
assert sides(gap2) == sides(T)                     # the gap is a copy (same three sides)
assert sum(area(t) for t in corners2) + area(gap2) == area(big2) == 4 * area(T)
# x3: rows of 1, 3, 5 copies -> 9 = 3^2 (upright copies by translation, upside-down ones = gap shape)
ups = [[add(p, (4 * i + 1 * j, 3 * j)) for p in T] for j in range(3) for i in range(3 - j)]
downs = [[add(p, (4 * i + 1 * j, 3 * j)) for p in gap2] for j in range(2) for i in range(2 - j)]
assert len(ups) == 6 and len(downs) == 3 and 1 + 3 + 5 == 9 == 3**2
big3 = [(F(0), F(0)), (F(12), F(0)), (F(3), F(9))]
assert sum(area(t) for t in ups + downs) == area(big3) == 9 * area(T)
# every piece lies inside big3 (barycentric check on vertices)
def inside(p, tri):
    (x1, y1), (x2, y2), (x3, y3) = tri
    den = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3)
    l1 = ((y2 - y3) * (p[0] - x3) + (x3 - x2) * (p[1] - y3)) / den
    l2 = ((y3 - y1) * (p[0] - x3) + (x1 - x3) * (p[1] - y3)) / den
    return l1 >= 0 and l2 >= 0 and 1 - l1 - l2 >= 0
assert all(inside(p, big3) for t in ups + downs for p in t)
assert all(inside(p, big2) for t in corners2 + [gap2] for p in t)
# cube: edge 1 -> 2: 2*2*2 = 8 unit cubes
assert len(list(product(range(2), repeat=3))) == 8 == 2**3

# --- Example 1 (bank amc_practice_amc10_geometry_template:c1-161, choices dropped): DE || BC, AD=3, DB=6, [ADE]=4 ---
AB = 3 + 6
k = F(AB, 3)
assert AB == 9 and k == 3 and k**2 == 9
big = 4 * k**2
assert big == 36 and big - 4 == 32
# coordinate check: A(0,0), B(9,0), C(3,6); D on AB with AD=3, E on AC with DE || BC
Ac, Bc, Cc = (F(0), F(0)), (F(9), F(0)), (F(3), F(6))
s = F(1, 3)
D, E = (Bc[0] * s, Bc[1] * s), (Cc[0] * s, Cc[1] * s)
assert (E[0] - D[0]) * (Cc[1] - Bc[1]) == (E[1] - D[1]) * (Cc[0] - Bc[0])     # DE parallel to BC
assert area([Ac, Bc, Cc]) / area([Ac, D, E]) == 9
# Trap 3: using AD:DB = 3:6 -> k = 2, big 16, trapezoid 12
assert F(6, 3) == 2 and 4 * 2**2 == 16 and 16 - 4 == 12

# --- Example 2 (adapted from bank amc_practice_amc10_mixed_template:c1-738: cone cup h=12, depth 9;
#     original asks the fraction 27/64; here the full cup holds 64 mL and we ask how much more) ---
k = F(9, 12)
assert k == F(3, 4) and k**3 == F(27, 64)
water = 64 * k**3
assert water == 27 and 64 - water == 37
# wrong choices: 27 = the water itself; k^2: 36 water, 28 more; k: 48 water, 16 more
assert 64 * k**2 == 36 and 64 - 36 == 28 and 64 * k == 48 and 64 - 48 == 16
choices2 = [16, 27, 28, 37, 48]
assert sorted(choices2) == choices2 and 37 in choices2
assert F(27, 64) < F(1, 2) == F(32, 64)     # three quarters of the height holds less than half the cup
# numeric cone check: volume of cone of height t in the cup is (t/12)^3 * 64 (radius proportional to height)
r2 = F(64 * 3, 12)  # pi r^2 = 16 -> V = (1/3) * 16 * 12 = 64
assert F(1, 3) * r2 * 12 == 64 and F(1, 3) * r2 * k**2 * 9 == 27

# --- Example 3 (bank amc_practice_amc10_geometry_template:c1-769, bases 7 and 17; choice 11 replaced by 169,
#     the x^2 step, because no natural step gives 11) ---
sols = [x for x in range(1, 200) if x * x - 49 == 289 - x * x]
assert sols == [13]
assert 289 + 49 == 338 and F(338, 2) == 169 and 13 * 13 == 169
assert 7**2 == 49 and 17**2 == 289 and 169 - 49 == 120 == 289 - 169
# brute-force geometry: triangle apex P(6,17), base (0,0)-(17,0); segment length at height y = 17(1 - y/17) = 17 - y
seg = lambda y: F(17) - y
assert seg(10) == 7 and seg(4) == 13 and seg(5) == 12
trap = lambda y0, y1: (seg(y0) + seg(y1)) / 2 * (y1 - y0)
assert trap(0, 10) == 120 and trap(0, 4) == 60 == trap(4, 10)
# endpoints in brief.md: left x = 6y/17, right x = 17 - 11y/17
L = lambda y: F(6) * y / 17
R = lambda y: 17 - F(11) * y / 17
assert R(10) - L(10) == 7 and R(4) - L(4) == 13 and R(5) - L(5) == 12
# wrong choices: 12 = (7+17)/2 = midline (cuts the height in half; bottom piece bigger); also x - 7 = 17 - x (area ~ k)
assert F(7 + 17, 2) == 12 and [x for x in range(30) if x - 7 == 17 - x] == [12]
assert trap(0, 5) == F(145, 2) > trap(5, 10) == F(95, 2)
# 10 = 17 - 7, 14 = 2 * 7, 169 = x^2
assert 17 - 7 == 10 and 2 * 7 == 14
# 11: no natural step (sqrt(7*17) is not whole)
assert math.isqrt(7 * 17) ** 2 != 7 * 17

# --- Trap 4: stretch a rectangle only sideways: area doubles ---
for w, h in product(range(1, 9), repeat=2):
    assert (2 * w) * h == 2 * (w * h)

# --- Pro tip: backwards: area ratio 9 -> sides 3; volume ratio 8 -> sides 2 ---
assert math.isqrt(9) == 3 and round(8 ** (1 / 3)) ** 3 == 8 and 2**3 == 8

# --- Short: square of 2 = 4, of 3 = 9, cube 8; use: area 4, sides x3, 4 * 9 = 36 (and 32 bottom part) ---
assert 2**2 == 4 and 3**2 == 9 and 2**3 == 8 and 4 * 9 == 36 and 36 - 4 == 32

# --- brief.md figure coordinates ---
# Figure E: A(3,9) B(0,0) C(12,0); D, E one third of the way from A
A_, B_, C_ = (F(3), F(9)), (F(0), F(0)), (F(12), F(0))
third = lambda P, Q: (P[0] + (Q[0] - P[0]) / 3, P[1] + (Q[1] - P[1]) / 3)
assert third(A_, B_) == (2, 6) and third(A_, C_) == (6, 6)          # DE horizontal, parallel to BC
assert area([A_, B_, C_]) == 9 * area([A_, (F(2), F(6)), (F(6), F(6))])
# Figure C: cup apex (0,0), rim half-width 4 at y=12, water half-width 3 at y=9 (same slant)
assert F(3, 9) == F(4, 12)
# Figure T: x-coordinates of the bases and the cut
assert (L(10), R(10)) == (F(60, 17), F(179, 17)) and (L(4), R(4)) == (F(24, 17), F(245, 17))
assert (L(5), R(5)) == (F(30, 17), F(234, 17)) and (L(17), R(17)) == (6, 6)   # legs meet at P(6,17)
print("all checks pass")
