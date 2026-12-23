"""Verify amc_practice_amc8_geometry_template:c1-774: circle radius 5, square on a tangent line with its two top
corners on the circle -> area 64 (choice index 2). Also the variant (radius 17, rectangle twice as tall as wide -> 512),
every spoken number and trap story. Run: python3 verify.py"""
from fractions import Fraction as F
import math

R = 5
CHOICES = [25, 50, 64, 80, 100]
CORRECT_INDEX = 2

# Coordinates: center O = (0, 0), tangent line y = -R (touch point T = (0, -R)).
# A square of side s on the line, centered on x = 0 (the vertical through O bisects the top chord):
# top corners (+-s/2, s - R).  Brute force over fine steps of s for every square whose top corners are on the circle.
def corner_d2(s, r=R):
    return (s / 2) ** 2 + (s - r) ** 2

sols = [s for s in (F(k, 1000) for k in range(1, 20001)) if corner_d2(s) == R * R]
assert sols == [8], sols
# A continuous scan too (sign changes of d^2 - 25 for s > 0): exactly one positive root.
xs = [i / 1000 for i in range(1, 20001)]
roots = [x for a, x in zip(xs, xs[1:]) if (corner_d2(a) - 25) * (corner_d2(x) - 25) <= 0 and corner_d2(x) != 25 or corner_d2(x) == 25]
assert all(abs(r - 8) < 0.01 for r in roots), roots
# Also off-centre squares can't work: both top corners on the circle at the same height => symmetric about x = 0.
s = 8
assert s * s == CHOICES[CORRECT_INDEX] == 64
# The square is wider than the touch point and its sides poke out: side x = 4 meets the circle at y = -3 (inside -5..3).
assert 4 ** 2 + 3 ** 2 == 25 and -5 < -3 < 3

# ---- spoken numbers, Solution 1 (table on half the side) ----
def leg_up(half): return 2 * half - R
assert leg_up(3) == 1 and 6 - 5 == 1 and 3 ** 2 + 1 ** 2 == 10 and 10 < 25      # "nine plus one is ten", inside
assert leg_up(4) == 3 and 8 - 5 == 3 and 4 ** 2 + 3 ** 2 == 16 + 9 == 25        # three-four-five
assert 8 * 8 == 64
# ---- Solution 2 (algebra, half side x): x^2 + (2x-5)^2 = 25 -> 5x^2 - 20x + 25 = 25 -> 5x^2 = 20x -> x = 4
for x in range(-20, 21):
    assert (2 * x - 5) ** 2 == 4 * x * x - 20 * x + 25
    assert x * x + (2 * x - 5) ** 2 == 5 * x * x - 20 * x + 25
assert [x for x in range(-50, 51) if 5 * x * x == 20 * x] == [0, 4]   # x = 0 is no square
assert 2 * 4 == 8

# ---- traps (as spoken) ----
# 25: radius times itself -> 5 by 5 square; top at the center's height; corners inside the circle.
assert R * R == 25 and 5 - R == 0 and corner_d2(5) < 25
# 100: diameter 10 as side; half 5, upright 10 - 5 = 5; 25 + 25 = 50 > 25 -> corners outside.
assert 2 * R == 10 and 10 * 10 == 100 and 10 / 2 == 5 and 10 - 5 == 5 and 5 ** 2 + 5 ** 2 == 50 > 25 and corner_d2(10) == 50
# 50: all four corners on the circle -> diagonal = diameter 10 -> area 10*10/2 = 50.
assert 10 * 10 / 2 == 50 and math.isclose((math.sqrt(50) * math.sqrt(2)), 10)
# 80 and 50 as real squares fail too (for the brief only, not spoken):
assert corner_d2(math.sqrt(80)) > 25 and corner_d2(math.sqrt(50)) < 25
assert sorted(set(CHOICES) - {64}) == [25, 50, 80, 100]

# ---- variant: radius 17, rectangle twice as tall as wide; half width x, height 4x, upright 4x - 17 ----
RV = 17
def var_d2(x): return x * x + (4 * x - RV) ** 2
vs = [x for x in (F(k, 100) for k in range(1, 3001)) if var_d2(x) == RV * RV]
assert vs == [8], vs
for x in range(-30, 31):
    assert var_d2(x) == 17 * x * x - 136 * x + 289           # "seventeen squareds cancel: 17x^2 = 136x"
assert 17 ** 2 == 289 and 17 * 8 == 136 and 136 / 17 == 8
assert 2 * 8 == 16 and 4 * 8 == 32 and 32 - 17 == 15 and 8 ** 2 + 15 ** 2 == 64 + 225 == 289
assert 16 * 32 == 512
assert 512 not in CHOICES

# ---- figure scale (brief): the figure is RIGID. The radius fixes the square: side / radius = 8/5 for every drawing with
# the base on the tangent and both top corners on the circle, so it can't be drawn off-scale. Bank SVG: r = 90 px,
# side 144 px = 8/5 * 90 (to scale). Accepted (precedent: 2026-12-14-three-arcs-leaves); no rulers shown pre-pause.
assert sols == [8] and F(8, 5) * 90 == 144
# 80 trap as spoken: triangle from the touch point T with legs s/2 and s and a slanted side of 10 (the diameter):
# s^2/4 + s^2 = 100 -> s^2 = 80.  The real T-to-corner distance is sqrt(4^2 + 8^2) = sqrt(80) < 10 (not a diameter).
s2 = F(100) / (F(1, 4) + 1)
assert s2 == 80 and 4 ** 2 + 8 ** 2 == 80 < 100
print("all checks pass: area 64 (index 2), variant 512")
