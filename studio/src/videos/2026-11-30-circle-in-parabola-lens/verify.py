"""Checks for 2026-11-30-circle-in-parabola-lens (amc_practice_amc10_mixed_template:c1-672).

Region between y = x^2 - 4x + 3 and y = -x^2 + 4x - 3. Largest circle inside it.
Answer: sqrt(3)/2 (choice C, correct_index 2).
"""
from fractions import Fraction as F
import math

import numpy as np

lo = lambda x: x * x - 4 * x + 3
hi = lambda x: -x * x + 4 * x - 3

# 1. Completing the square: x^2 - 4x + 3 = (x-2)^2 - 1, so the lens is |y| <= 1 - (x-2)^2.
for x in range(-5, 6):
    assert lo(x) == (x - 2) ** 2 - 1 and hi(x) == 1 - (x - 2) ** 2
# curves meet at x = 1 and x = 3 on the x-axis; tips (1,0),(3,0); vertices (2,1),(2,-1)
assert lo(1) == hi(1) == 0 and lo(3) == hi(3) == 0 and hi(2) == 1 and lo(2) == -1

# 2. Brute force: best centre and radius over a grid of centres (distance to dense boundary samples).
xs = np.linspace(1, 3, 40001)
bnd = np.concatenate([np.stack([xs, hi(xs)], 1), np.stack([xs, lo(xs)], 1)])
best = (0, None)
for cx in np.linspace(1.6, 2.4, 41):
    for cy in np.linspace(-0.4, 0.4, 41):
        if not (lo(cx) < cy < hi(cx)):
            continue
        r = np.sqrt(((bnd - [cx, cy]) ** 2).sum(1)).min()
        if r > best[0]:
            best = (r, (cx, cy))
r_best, c_best = best
print("brute force best radius", r_best, "at", c_best)
assert abs(r_best - math.sqrt(3) / 2) < 1e-6
assert abs(c_best[0] - 2) < 1e-9 and abs(c_best[1]) < 1e-9

# 3. Solution 1: distance^2 from centre (2,0) to the top-curve point at height y is
#    x'^2 + y^2 with x'^2 = 1 - y  ->  y^2 - y + 1 = (y - 1/2)^2 + 3/4.
d2 = lambda y: (1 - y) + y * y
table = {y: d2(y) for y in [F(0), F(1, 4), F(1, 2), F(3, 4), F(1)]}
assert table == {F(0): 1, F(1, 4): F(13, 16), F(1, 2): F(3, 4), F(3, 4): F(13, 16), F(1): 1}
for k in range(0, 101):
    y = F(k, 100)
    assert d2(y) == (y - F(1, 2)) ** 2 + F(3, 4) >= F(3, 4)
# touch point: height 1/2, sideways sqrt(1/2) = sqrt2/2; legs 1/2 and sqrt2/2, hypotenuse sqrt3/2
assert F(1, 4) + F(1, 2) == F(3, 4)

# Radius 1 (reaching the top vertex) pokes out: at sideways 1/2 the circle is at height sqrt(3/4)
# but the curve is at 3/4.
assert math.sqrt(1 - 0.25) > 1 - 0.25  # 0.866 > 0.75

# 4. Solution 2: circle x^2 + y^2 = r^2 meets y = 1 - x^2 where (1 - y) + y^2 = r^2,
#    i.e. y^2 - y + (1 - r^2) = 0. Touch = one solution = discriminant 0: 1 - 4(1 - r^2) = 0.
r2 = F(3, 4)
assert 1 - 4 * (1 - r2) == 0
# double root y = 1/2 (inside 0..1)
assert F(1, 2) ** 2 - F(1, 2) + (1 - r2) == 0
# a slightly bigger radius gives two crossing heights inside 0..1 (circle pokes out)
rr = 0.9 ** 2
disc = 1 - 4 * (1 - rr)
ys = [(1 - math.sqrt(disc)) / 2, (1 + math.sqrt(disc)) / 2]
assert disc > 0 and all(0 < y < 1 for y in ys)

# 5. Choices: C is the answer; A = touch height, B = sideways leg, D = top vertex, E > 1 (diameter > lens height 2)
choices = [0.5, math.sqrt(2) / 2, math.sqrt(3) / 2, 1, math.sqrt(5) / 2]
assert min(range(5), key=lambda i: abs(choices[i] - r_best)) == 2
assert math.sqrt(5) / 2 * 2 > 2

# 6. Variant: y = x^2 - 2 and y = 2 - x^2. distance^2 = (2 - y) + y^2 = (y - 1/2)^2 + 7/4 -> r = sqrt7/2.
lo2 = lambda x: x * x - 2
hi2 = lambda x: 2 - x * x
xs2 = np.linspace(-math.sqrt(2), math.sqrt(2), 40001)
bnd2 = np.concatenate([np.stack([xs2, hi2(xs2)], 1), np.stack([xs2, lo2(xs2)], 1)])
best2 = (0, None)
for cx in np.linspace(-0.4, 0.4, 41):
    for cy in np.linspace(-0.4, 0.4, 41):
        if not (lo2(cx) < cy < hi2(cx)):
            continue
        r = np.sqrt(((bnd2 - [cx, cy]) ** 2).sum(1)).min()
        if r > best2[0]:
            best2 = (r, (cx, cy))
print("variant best radius", best2[0], "at", best2[1])
assert abs(best2[0] - math.sqrt(7) / 2) < 1e-6
v2 = lambda y: (2 - y) + y * y
for y in [F(0), F(1, 2), F(1), F(2)]:
    assert v2(y) == (y - F(1, 2)) ** 2 + F(7, 4)
assert v2(F(0)) == 2 and v2(F(2)) == 4 and v2(F(1, 2)) == F(7, 4)
assert 1 - 4 * (2 - F(7, 4)) == 0
# trap in the variant: radius 2 (top vertex) is far too big; tips at distance sqrt2 > sqrt7/2
assert math.sqrt(2) > math.sqrt(7) / 2
print("all checks pass")
