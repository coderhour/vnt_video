"""verify.py: amc_practice_amc8_geometry_template:c1-813 (incircle radius 3, leg BC = 8, find AC)."""
from fractions import Fraction as F
from math import hypot, isqrt

CHOICES = [11, 12, 13, 15, 17]
CORRECT_INDEX = 3


# --- 1. brute force: exact rational AC on a fine grid, then exact check of the inradius formula
def inradius(a, b):
    c2 = a * a + b * b
    c = isqrt(c2)
    if c * c != c2:
        return None
    return F(a + b - c, 2)


hits = [b for b in range(1, 1000) if inradius(8, b) == 3]
assert hits == [15], hits
# continuous check: r(AC) = (8 + AC - sqrt(64 + AC^2)) / 2 is strictly increasing, so 15 is the only solution
rs = [(8 + x / 100 - hypot(8, x / 100)) / 2 for x in range(1, 100000)]
assert all(b > a for a, b in zip(rs, rs[1:]))
assert abs((8 + 15 - hypot(8, 15)) / 2 - 3) < 1e-12
assert CHOICES[CORRECT_INDEX] == 15
# only one choice gives inradius 3
assert [c for c in CHOICES if abs((8 + c - hypot(8, c)) / 2 - 3) < 1e-9] == [15]

# --- 2. Solution 1: equal tangent pieces + square border
piece_C = 3            # corner square at C
piece_B = 8 - 3        # 5
assert piece_B == 5
# piece from A = x: AC = x + 3, AB = x + 5, so AB - AC = 2
for x in range(1, 100):
    if (x + 3) ** 2 + 64 == (x + 5) ** 2:
        assert x == 12
AC, AB = 15, 17
assert AB - AC == 2 and AC == 12 + 3 and AB == 12 + 5
# border of square on AC grown by 2: two strips AC x 2 plus a 2 x 2 corner = 4 AC + 4
assert (AC + 2) ** 2 - AC ** 2 == 2 * (AC * 2) + 2 * 2 == 4 * AC + 4 == 64
assert 64 - 4 == 60 and 60 // 4 == 15
assert 8 ** 2 + 15 ** 2 == 64 + 225 == 289 == 17 ** 2
assert 15 + 2 == 17

# --- 3. Solution 2: area two ways
area_legs = F(1, 2) * 8 * AC            # 4 AC
assert area_legs == 4 * AC == 60
perim = 8 + AC + (AC + 2)               # 2 AC + 10
assert perim == 2 * AC + 10 == 40
area_slices = F(3, 2) * perim           # 3 AC + 15
assert area_slices == 3 * AC + 15 == 60 == area_legs
# solve 4 s = 3 s + 15 for all s: only 15
assert [s for s in range(1, 1000) if 4 * s == 3 * s + 15] == [15]

# --- 4. traps (as spoken)
assert 12 == AC - 3                     # 12 = piece from A; plus 3 from C is 15
assert 12 + 3 == 15
assert 17 == AB                         # hypotenuse, not AC
# 13: "what you'd get if you spotted the pieces 5 and 12 and grabbed 5-12-13"
assert piece_B == 5 and 12 == AC - 3 and 5 ** 2 + 12 ** 2 == 13 ** 2
# test 13: AB would be 15; 64 + 169 = 233, not 225
assert 13 ** 2 == 169 and 64 + 169 == 233 and 15 ** 2 == 225 and 233 != 225
# 11: "what you'd get if you added the leg 8 and the radius 3"
assert 8 + 3 == 11
# test 11: AB would be 13; 64 + 121 = 185, not 169
assert 11 ** 2 == 121 and 64 + 121 == 185 and 13 ** 2 == 169 and 185 != 169

# --- 5. variant: BC = 7, r = 3 -> AC = 24 (AB = 25)
vh = [b for b in range(1, 2000) if inradius(7, b) == 3]
assert vh == [24], vh
vrs = [(7 + x / 100 - hypot(7, x / 100)) / 2 for x in range(1, 200000)]
assert all(b > a for a, b in zip(vrs, vrs[1:]))
assert 7 - 3 == 4                       # piece from B
assert 4 - 3 == 1                       # AB is one longer than AC
assert (24 + 1) ** 2 - 24 ** 2 == 2 * 24 + 1 == 49 == 7 ** 2
assert 49 - 1 == 48 and 48 // 2 == 24
assert 7 ** 2 + 24 ** 2 == 25 ** 2 and 24 - 3 == 21

# --- 6. off-scale pre-pause figure: drawn leg ratio AC/BC = 1.2, circle truly tangent to the DRAWN triangle
def nearest(v):
    return min(CHOICES, key=lambda c: abs(c - v))


for ratio in (1.2,):
    a, b = 1.0, ratio                   # drawn BC, AC
    c = hypot(a, b)
    rd = (a + b - c) / 2
    ac_by_bc = 8 * b / a                # BC = 8 as ruler
    ac_by_r = 3 * b / rd                # r = 3 as ruler
    ac_by_sum = 11 * b / (a + rd)       # BC + r = 11 as ruler
    ac_by_diam = 6 * b / (2 * rd)       # diameter 6 as ruler (same as r)
    ests = (ac_by_bc, ac_by_r, ac_by_sum, ac_by_diam)
    print(f"ratio {ratio}: AC est by BC {ac_by_bc:.2f}, by r {ac_by_r:.2f}, by BC+r {ac_by_sum:.2f}")
    for e in ests:
        assert nearest(e) != 15, e
        assert abs(e - 15) > 2.5, e
    # hypotenuse not drawn to look like 17 either
    ab_by_bc = 8 * c / a
    assert nearest(ab_by_bc) != 17, ab_by_bc

# pixel coordinates for the brief (pre-pause): C=(300,780), B=(700,780), A=(300,300)
C, B, A = (300, 780), (700, 780), (300, 300)
a_px, b_px = 400, 480
c_px = hypot(a_px, b_px)
r_px = (a_px + b_px - c_px) / 2
print(f"pre-pause r_px={r_px:.1f}, center=({C[0] + r_px:.1f}, {C[1] - r_px:.1f}), AB_px={c_px:.1f}")
# post-pause to scale: 30 px per unit: BC=240, AC=450, r=90
s = 30
assert (8 * s + 15 * s - 17 * s) / 2 == 3 * s
print("all checks passed; answer 15 (choice D), variant 24")
