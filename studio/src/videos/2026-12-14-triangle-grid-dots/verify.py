"""Verify 2026-12-14-triangle-grid-dots (amc_practice_amc8_mock_test_template:c2-228).
Triangle (0,0), (20,0), (0,21): lattice points strictly inside. Run: python3 verify.py"""
from fractions import Fraction as F
from math import gcd

CHOICES = [180, 190, 200, 209, 210]
CORRECT_INDEX = 1


def inside(a, b):
    """lattice points strictly inside (0,0),(a,0),(0,b): x>0, y>0, b*x + a*y < a*b"""
    return [(x, y) for x in range(1, a) for y in range(1, b) if b * x + a * y < a * b]


def on_slant_interior(a, b):
    return [(x, y) for x in range(1, a) for y in range(1, b) if b * x + a * y == a * b]


pts = inside(20, 21)
ANS = len(pts)
assert ANS == 190 == CHOICES[CORRECT_INDEX], ANS

# --- Solution 1: the sandwich ---
slant = lambda x: F(21) - F(21, 20) * x          # height of the slanted side at x
assert slant(0) == 21 and slant(20) == 0
assert F(21, 20) == 1 + F(1, 20)                 # drops 21/20 = 1 + 1/20 per step
for k in range(1, 20):
    assert slant(k) == (21 - k) - F(k, 20)        # one per step plus k extra twentieths
    assert F(k, 20) <= F(19, 20) < 1              # extra slip never reaches a whole step
    assert slant(k) < 21 - k                       # upper row x+y=21: dot just above the side -> outside
    assert slant(k) > 20 - k                       # lower row x+y=20: dot below the side -> inside
assert slant(1) == 20 - F(1, 20)                 # "just under one, twenty"
# inside dots == staircase x+y<=20
assert set(pts) == {(x, y) for x in range(1, 20) for y in range(1, 20) if x + y <= 20}
cols = [sum(1 for (x, y) in pts if x == k) for k in range(1, 20)]
assert cols == list(range(19, 0, -1))            # 19, 18, ..., 1
assert cols[0] == 19 and cols[1] == 18 and cols[-1] == 1
assert 19 + 1 == 20 and 18 + 2 == 20
assert 9 * 20 + 10 == 190 and 9 * 20 == 180      # nine pairs of twenty plus the ten in the middle
assert sum(range(1, 20)) == 190

# --- Solution 2: spin into a rectangle ---
rect_inside = [(x, y) for x in range(1, 20) for y in range(1, 21)]
assert len(rect_inside) == 19 * 20 == 380
assert gcd(20, 21) == 1
assert on_slant_interior(20, 21) == []           # side hits no dot before the far corner
# half-turn about the midpoint of the slant (10, 10.5) swaps the halves: (x,y)->(20-x,21-y)
other = {(20 - x, 21 - y) for (x, y) in pts}
assert other.isdisjoint(pts) and len(other | set(pts)) == 380
assert 380 // 2 == 190

# --- Traps (as spoken) ---
assert 20 * 21 / 2 == 210 == CHOICES[4]          # E: the area
assert 190 + 19 == 209 == CHOICES[3]             # D: one extra dot in each of 19 columns
assert sum(21 - k for k in range(1, 20)) == 209  # (counting the upper row x+y=21 too)
assert all(slant(k) < 21 - k for k in range(1, 20))  # those 19 extra dots are outside
assert 20 * 20 // 2 == 200 == CHOICES[2]         # C: halving a 20 by 20 block
assert (380 - 20) // 2 == 180 == CHOICES[0]      # A: taking 20 diagonal dots away, then halving

# --- Variant: (0,0), (12,0), (0,9) ---
v = inside(12, 9)
VAR = len(v)
assert VAR == 43
assert 11 * 8 == 88
assert gcd(12, 9) == 3 and (9 // 3, 12 // 3) == (3, 4)   # drops 3 for every 4 across
assert on_slant_interior(12, 9) == [(4, 6), (8, 3)]
assert 88 - 2 == 86 and 86 // 2 == 43

# --- figure check: no labelled ruler near the answer before the pause ---
# only labels shown pre-pause: 20, 21 (legs/corners); far from 190 and every choice.
print("answer", ANS, "variant", VAR, "OK")
