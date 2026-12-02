"""Verify amc_practice_amc8_geometry_template:c1-358 (rhombus, side 25, diagonals sum 62) and every spoken number."""
import math
from fractions import Fraction as F

CHOICES = [168, 336, 625, 672, 961]
CORRECT_INDEX = 1
SIDE, DSUM = 25, 62

# --- Solve: half-diagonals a, b with a + b = 31, a^2 + b^2 = 625 (diagonals bisect at right angles)
s = DSUM / 2
# a, b are the roots of t^2 - s t + p = 0 with p = (s^2 - 625)/2  -> unique up to order
p = (s * s - SIDE ** 2) / 2
disc = s * s - 4 * p
assert disc > 0
a = (s - math.sqrt(disc)) / 2
b = (s + math.sqrt(disc)) / 2
assert (round(a, 9), round(b, 9)) == (7, 24)
area = 2 * a * b  # four right triangles, each a*b/2
assert round(area, 9) == 336 == CHOICES[CORRECT_INDEX]

# brute force over whole-number half-diagonals (solution 1 uses the 7-24-25 triangle)
pairs = [(x, y) for x in range(1, 25) for y in range(x, 25) if x * x + y * y == 625]
assert pairs == [(7, 24), (15, 20)]                      # the two whole-number triangles with long side 25
assert 15 + 20 == 35 and 7 + 24 == 31
# brute force on a fine grid of real half-diagonals: only (7, 24) fits both conditions
hits = [(x / 100, (3100 - x) / 100) for x in range(1, 3100)
        if abs((x / 100) ** 2 + ((3100 - x) / 100) ** 2 - 625) < 1e-9]
assert hits == [(7.0, 24.0), (24.0, 7.0)]

# --- Numbers spoken in the narration
assert 62 / 2 == 31
assert 7 * 7 == 49 and 24 * 24 == 576 and 49 + 576 == 625 and 25 * 25 == 625
assert 2 * 7 == 14 and 2 * 24 == 48 and 14 + 48 == 62
assert 14 * 48 == 672 and 672 // 2 == 336
assert F(7 * 24, 2) == 84 and 4 * 84 == 336                 # four right triangles of area 84
# solution 2: (a+b)^2 = a^2 + b^2 + 2ab
assert 31 * 31 == 961 and 961 - 625 == 336
assert (7 + 24) ** 2 == 7 ** 2 + 24 ** 2 + 2 * 7 * 24
assert 2 * 7 * 24 == 336                                   # area = 2ab
# "two triangles make a rectangle a by b": 4 triangles = 2 rectangles of a*b
assert 7 * 24 == 168 and 2 * 168 == 336

# --- Traps (bank choice_notes; stories as spoken)
assert 336 // 2 == 168 == CHOICES[0]             # halving the area once more (= a times b)
assert SIDE ** 2 == 625 == CHOICES[2]            # side squared (only a square has area side^2)
assert 14 * 48 == 672 == CHOICES[3]              # diagonals multiplied, never halved
assert 31 ** 2 == 961 == CHOICES[4]              # (a+b)^2 with a^2 + b^2 never taken away
# a rhombus leans: area = side^2 * sin(angle) < 625 unless it is a square
ang = 2 * math.atan(7 / 24)
assert abs(625 * math.sin(ang) - 336) < 1e-9 and 336 < 625
# area of a rhombus = half of d1*d2 (kite/rhombus inside its d1-by-d2 box)
assert F(14 * 48, 2) == 336

# --- Variant: side 17, diagonals add to 46
VS, VSUM = 17, 46
vs = VSUM // 2
assert vs == 23 and vs * vs == 529 and VS * VS == 289 and 529 - 289 == 240
vpairs = [(x, vs - x) for x in range(1, vs) if x * x + (vs - x) ** 2 == VS * VS]
assert vpairs == [(8, 15), (15, 8)]
assert 8 * 8 + 15 * 15 == 289 and 2 * 8 == 16 and 2 * 15 == 30 and 16 + 30 == 46
assert 16 * 30 == 480 and 480 // 2 == 240 and 2 * 8 * 15 == 240
VARIANT = 240

# --- Off-scale figure check (pre-pause figure). True ratio a:b = 7:24 = 0.29.
# Drawn half-diagonals (px): 70 (short, vertical) and 440 (long, horizontal) -> ratio 0.159
DA, DB = 70, 440
def nearest(v):
    return min(CHOICES, key=lambda c: abs(c - v))
side_px = math.hypot(DA, DB)
# ruler 1: the labelled side 25
k = SIDE / side_px
area_side_ruler = 2 * (DA * k) * (DB * k)
# ruler 2: the stated diagonal sum 62
k2 = DSUM / (2 * DA + 2 * DB)
area_sum_ruler = 2 * (DA * k2) * (DB * k2)
# ruler 3: side 25 and measured diagonals -> d1*d2/2 (same as ruler 1); ruler 4: long diagonal alone vs side
long_diag_side = 2 * DB * k
for v in (area_side_ruler, area_sum_ruler):
    assert nearest(v) != 336, v
print(f"off-scale: side ruler area {area_side_ruler:.0f} -> {nearest(area_side_ruler)}, "
      f"sum ruler area {area_sum_ruler:.0f} -> {nearest(area_sum_ruler)}; drawn long diagonal {long_diag_side:.1f} (true 48)")
# a square-ish drawing would leak: show why we don't use it
for r in (0.29, 0.5, 0.8):
    t = r / (1 + r)
    assert nearest(2 * 961 * t * (1 - t)) == 336   # sum ruler on these shapes lands on the answer

print("answer", CHOICES[CORRECT_INDEX], "variant", VARIANT, "OK")

# --- Variant figure off-scale check (drawn half-diagonals 80 and 400; true 8:15)
kv = 17 / math.hypot(80, 400)
kv2 = 46 / (2 * 80 + 2 * 400)
for v in (2 * 80 * kv * 400 * kv, 2 * 80 * kv2 * 400 * kv2):
    assert abs(v - 240) > 80, v
print("variant figure off-scale OK")
