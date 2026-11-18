"""Verify every number in the prism + cylinder volume formula video (run: python3 verify.py).

Example sources:
  Ex 1 fish tank   - bank amc_practice_amc8_mixed_template:c1-879 (d1), used as is, no choices on screen. Answer 30 L.
  Ex 2 brick       - bank amc_practice_amc8_mixed_template:c1-913 (d3, review score 4.52); "tall tank" added (no spill),
                     choices replaced by ones with a story each: 12, 15, 16, 22, 48. Answer 16.
  Ex 3 paper tubes - own, adapted from bank amc_practice_amc10_mixed_template:c1-954 (6 by 10 sheet rolled two ways);
                     asks for the ratio (pi-free) instead of 150/pi. Choices 1, 3/5, 5/3, 25/9, 125/27. Answer 5/3.
"""
from fractions import Fraction as F
import math

# ---------- What it says: cylinder r = 3, h = 5 ----------
r, h = 3, 5
B_over_pi = r * r                      # base = 9 pi
assert B_over_pi == 9 and B_over_pi * h == 45   # volume 45 pi
assert abs(math.pi * 9 * 5 - 45 * math.pi) < 1e-12

# ---------- Proof: 4 x 3 base, 5 tall box, counted cube by cube ----------
L, W, H = 4, 3, 5
cubes = {(x, y, z) for x in range(L) for y in range(W) for z in range(H)}
layer0 = [c for c in cubes if c[2] == 0]
assert L * W == 12 and len(layer0) == 12          # base has 12 unit squares -> 12 cubes in a layer
assert len(cubes) == 60 == 12 * 5 == 4 * 3 * 5    # 5 layers of 12

# Cut straight down along the base diagonal: two triangular prisms, base area 1/2 * 4 * 3 = 6.
B_tri = F(1, 2) * 4 * 3
assert B_tri == 6 and B_tri * 5 == 30 == F(60, 2)
# numeric: fraction of the 4x3 base below the diagonal y = 3/4 x (fine grid midpoint count) -> 1/2
N = 400
below = sum(1 for i in range(N) for j in range(N)
            if (j + 0.5) * W / N < F(3, 4) * (i + 0.5) * L / N)
assert abs(below / (N * N) - 0.5) < 0.01

# Leaning stack (trap two): shift layer k by k/2 units sideways -> still 5 layers of 12 cubes = 60.
lean = {(x + F(k, 2), y, k) for (x, y, k) in cubes}
assert len(lean) == 60

# ---------- Example 1: fish tank 50 x 30, water 20 deep ----------
B1 = 50 * 30
assert B1 == 1500
V1 = B1 * 20
assert V1 == 30000 and F(V1, 1000) == 30          # 30 liters
# bank distractors (not shown; Ex 1 has no choices): 3, 300, 3000, 30000 -> wrong divisors
assert (V1 // 10000, V1 // 100, V1 // 10, V1) == (3, 300, 3000, 30000)

# ---------- Example 2: tank 20 x 20 bottom, water 12 deep, brick 10 x 10 x 40 on its 10 x 10 end ----------
water = 20 * 20 * 12
assert 20 * 20 == 400 and water == 4800
floor = 400 - 10 * 10
assert floor == 300
depth = F(water, floor)
assert depth == 16 and depth < 40                  # brick sticks out, so the water really is a 300-base prism
# independent check: fill level d with brick in place: water + brick part below d = 400 * d
def level(brick_h=40):
    lo, hi = F(0), F(100)
    for _ in range(80):
        mid = (lo + hi) / 2
        if 400 * mid - 100 * min(mid, brick_h) < water:
            lo = mid
        else:
            hi = mid
    return lo
assert abs(float(level()) - 16) < 1e-9
# distractors
assert 12 == 12                                     # forgot the brick
assert F(water, 100) == 48                          # divided by the brick's end
soaked = 10 * 10 * 12
assert soaked == 1200 and F(soaked, 400) == 3 and 12 + 3 == 15     # only the brick under the old line
assert 10 * 10 * 40 == 4000 and F(4000, 400) == 10 and 12 + 10 == 22  # whole brick as if under water
choices2 = [12, 15, 16, 22, 48]
assert [c for c in choices2 if c == depth] == [16]

# ---------- Example 3: 6 x 10 sheet rolled two ways ----------
# cylinder from circumference C and height h: r = C / (2 pi), V = pi r^2 h = C^2 h / (4 pi).
def vol_times_pi(C, hh):           # returns V * pi as an exact fraction
    r_times_pi = F(C, 2)           # r = (C/2) / pi
    base_times_pi = r_times_pi ** 2  # B = pi * r^2 = (C/2)^2 / pi
    return base_times_pi * hh
tall, short = vol_times_pi(6, 10), vol_times_pi(10, 6)
assert F(6, 2) == 3 and F(3) ** 2 == 9 and tall == 90           # r = 3/pi, B = 9/pi, V = 90/pi
assert F(10, 2) == 5 and F(5) ** 2 == 25 and short == 150       # r = 5/pi, B = 25/pi, V = 150/pi
ratio = short / tall
assert ratio == F(5, 3)
# float check with real pi
rt, rs = 6 / (2 * math.pi), 10 / (2 * math.pi)
vt, vs = math.pi * rt**2 * 10, math.pi * rs**2 * 6
assert abs(vt - 90 / math.pi) < 1e-9 and abs(vs - 150 / math.pi) < 1e-9 and abs(vs / vt - 5 / 3) < 1e-12
assert vs > vt                                         # hook: the short fat tube holds more
# distractors
assert F(1) != ratio                                   # "same paper, same volume"
assert tall / short == F(3, 5)                         # upside down
assert F(25, 9) == F(25) / 9                           # bases only: (25/pi) / (9/pi)
assert ratio ** 3 == F(125, 27)                        # cubing, as if scaled copies (they aren't: 6/10 != 10/6)
assert F(6, 10) != F(10, 6)
choices3 = [F(1), F(3, 5), F(5, 3), F(25, 9), F(125, 27)]
assert [c for c in choices3 if c == ratio] == [F(5, 3)]
# paper area is the same both ways, volume isn't
assert 6 * 10 == 10 * 6

# ---------- Traps ----------
# diameter 6 used as r: pi * 36 * 5 = 180 pi = 4 * 45 pi
assert 6 * 6 * 5 == 180 and 180 == 4 * 45
# units: 30000 cm^3 = 30 L
assert 30000 / 1000 == 30
# cone = 1/3 B h (numeric: integrate shrinking discs, base radius 3, height 5)
n = 200000
cone = sum(math.pi * (3 * (1 - (k + 0.5) / n)) ** 2 * (5 / n) for k in range(n))
assert abs(cone - math.pi * 9 * 5 / 3) < 1e-6

# ---------- Pro tips ----------
assert [12 * k for k in range(1, 6)] == [12, 24, 36, 48, 60]   # short: layer counter
assert 10 * 10 * 10 == 1000                            # a liter fills a 10 cm cube
assert F(4800, 300) == 16                              # h = V / B (example two)

print("all checks pass")
