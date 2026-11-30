"""Verify amc_practice_amc8_geometry_template:c1-133 (2026-11-29-polygon-angle-ratio).

Two regular polygons, interior angles in ratio 3:4. Greatest number of sides of the polygon
with the larger angle. Choices 10, 18, 24, 42, 48; correct_index 3 -> 42.
Exact arithmetic with Fractions; every number the narration states is checked below.
"""
from fractions import Fraction as F

def corner(n):  # interior angle of a regular n-gon
    return 180 - F(360, n)

def turn(n):
    return F(360, n)

CHOICES = [10, 18, 24, 42, 48]
CORRECT_INDEX = 3

# --- brute force: all pairs (a, b), a = smaller-angle polygon, b = larger ---
# integer form of 4*corner(a) == 3*corner(b), times a*b (fast); bounds far past any answer
pairs = [(a, b) for a in range(3, 1000) for b in range(3, 3000)
         if 4 * (180 * a * b - 360 * b) == 3 * (180 * a * b - 360 * a)]
assert all(4 * corner(a) == 3 * corner(b) for a, b in pairs)
print("pairs (a, b):", pairs)
assert pairs == [(4, 6), (5, 10), (6, 18), (7, 42)]
best = max(b for _, b in pairs)
assert best == 42 == CHOICES[CORRECT_INDEX]

# --- hook: square corner is 3/4 of hexagon corner ---
assert corner(4) == 90 and corner(6) == 120 and F(90, 120) == F(3, 4)
assert turn(4) == 90 and turn(6) == 60

# --- sol1: big corner < 180 -> small corner < 135 = octagon corner ---
assert F(3, 4) * 180 == 135 == corner(8)
assert all(corner(a) < 135 for a in range(3, 8)) and all(corner(a) >= 135 for a in range(8, 50))

# --- sol1 table: corner, 4/3 of it, big turn, sides ---
def row(a):
    c = corner(a); big = F(4, 3) * c; t = 180 - big
    return c, big, t, F(360) / t
assert row(3) == (60, 80, 100, F(360, 100)) and F(360, 100).denominator != 1   # triangle: out
assert row(4) == (90, 120, 60, 6)
assert row(5) == (108, 144, 36, 10)
assert row(6) == (120, 160, 20, 18)
c7, big7, t7, s7 = row(7)
assert c7 == F(900, 7) and big7 == F(1200, 7) and t7 == F(60, 7) and s7 == 42
assert F(360, 60) == 6 and 6 * 7 == 42
# bigger small corner -> smaller turn -> more sides (monotone over a = 3..7)
assert [row(a)[2] for a in range(3, 8)] == sorted([row(a)[2] for a in range(3, 8)], reverse=True)

# --- sol2: algebra ---
for a in range(3, 8):
    for b in range(3, 100):
        lhs = 4 * corner(a) == 3 * corner(b)
        assert lhs == (1 == F(8, a) - F(6, b))            # divide by 180
        assert lhs == (a * b == 8 * b - 6 * a)            # multiply by ab
        assert lhs == ((8 - a) * (b + 6) == 48)           # add 48, factor
# biggest factor: 8 - a = 1, b + 6 = 48
assert 8 - 7 == 1 and 48 - 6 == 42
# factor pairs of 48 with 8 - a in 1..5 (a = 3..7)
rows = {k: F(48, k) for k in range(1, 6)}
assert rows == {1: 48, 2: 24, 3: 16, 4: 12, 5: F(48, 5)}
assert [(8 - k, rows[k] - 6) for k in range(1, 5)] == [(7, 42), (6, 18), (5, 10), (4, 6)]
assert F(48, 5).denominator != 1  # triangle row fails

# --- traps (as spoken) ---
assert 48 == 48                                 # 48 = fixed product = b + 6 in the top row, not b
assert rows[2] == 24 and 8 - 2 == 6             # 24 = b + 6 in the 2 x 24 row (hexagon), six not taken away
assert row(6)[3] == 18 and row(5)[3] == 10      # real partners: hexagon -> 18, pentagon -> 10
assert F(4, 3) * corner(8) == 180               # octagon partner corner = 180, flat
bs = {b for _, b in pairs}
assert 24 not in bs and 48 not in bs            # 24 and 48 have no 3:4 partner at all
assert 10 in bs and 18 in bs and 10 < 42 and 18 < 42

# --- variant: ratio 2:3 -> greatest b = 20 ---
vpairs = [(a, b) for a in range(3, 1000) for b in range(3, 3000)
          if 3 * (180 * a * b - 360 * b) == 2 * (180 * a * b - 360 * a)]
assert all(3 * corner(a) == 2 * corner(b) for a, b in vpairs)
print("variant pairs:", vpairs)
assert vpairs == [(3, 4), (4, 8), (5, 20)]
assert F(2, 3) * 180 == 120 == corner(6)        # small corner under 120, a hexagon's corner
assert corner(5) == 108 and F(3, 2) * 108 == 162 and 180 - 162 == 18 and F(360, 18) == 20
assert max(b for _, b in vpairs) == 20

# --- intro/background facts ---
assert sum(turn(n) * n for n in (3, 4, 5)) == 3 * 360   # turns add to 360

# --- brief: thumb figure uses a 16-gon (not a choice, not the variant answer, not a real 3:4 partner) ---
assert 16 not in CHOICES and 16 != 20 and 16 not in {b for _, b in pairs}
print("all checks pass: answer 42 (choice D), variant 20")
