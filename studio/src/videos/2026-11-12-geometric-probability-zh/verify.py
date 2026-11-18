"""Verify every number in the Geometric probability video and its short (run: python3 verify.py).

Exact areas with Fractions, plus a fine-grid / brute-force count for every region, plus a seeded Monte Carlo.
Sources: Ex1 = bank amc_practice_amc10_mixed_template:c1-491 (d1, choices hidden in the video),
Ex2 = bank amc_practice_amc10_mixed_template:c1-502 (d3), Ex3 = bank amc_practice_amc10_counting_template:c1-961 (d3),
hook / proof / traps = own (trap 2 numbers = bank c1-945, trap 3 = bank amc_practice_amc10_mixed_template:c1-484).
"""
from fractions import Fraction as F
import random

random.seed(7)


def grid_frac(inside, x0, x1, y0, y1, n=400):
    """Fraction of an n x n midpoint grid on [x0,x1]x[y0,y1] where inside(x, y) holds."""
    hit = 0
    for i in range(n):
        x = x0 + (x1 - x0) * (i + 0.5) / n
        for j in range(n):
            y = y0 + (y1 - y0) * (j + 0.5) / n
            hit += inside(x, y)
    return hit / n / n


def mc(inside, sample, N=200_000):
    return sum(inside(*sample()) for _ in range(N)) / N


def close(a, b, tol):
    assert abs(float(a) - float(b)) < tol, (a, b)


# --- Hook / says check: board 4 x 4, centred inner square 2 x 2 (half as wide) -> 1/4, not 1/2 ---
assert 4 * 4 == 16 and 2 * 2 == 4 and F(4, 16) == F(1, 4) and F(2, 4) == F(1, 2)
close(grid_frac(lambda x, y: 1 <= x <= 3 and 1 <= y <= 3, 0, 4, 0, 4), F(1, 4), 0.01)

# --- Proof: 16 equal cells, each 1/16; any 6 cells -> 6/16 = shaded area / total area ---
cells = {(0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (0, 2)}   # brief.md staircase
assert len(cells) == 6 and F(6, 16) == F(6 * 1, 16 * 1)
close(grid_frac(lambda x, y: (int(x), int(y)) in cells, 0, 4, 0, 4), F(6, 16), 0.005)
# curvy region: quarter disc radius 4 at (0,0); cells fully inside -> fraction tends to the area ratio pi/16*4 = pi/4
import math
prev_err = 1
for n in (8, 16, 32, 128):
    s = 4 / n
    full = sum(1 for i in range(n) for j in range(n) if ((i + 1) * s) ** 2 + ((j + 1) * s) ** 2 <= 16)
    err = abs(full / n / n - math.pi / 4)
    assert err < prev_err      # the finer the cut, the closer
    prev_err = err
# two random numbers -> point in unit square; 10 x 10 cells each (1/10)(1/10) = 1/100, all equal
assert F(1, 10) * F(1, 10) == F(1, 100) and 10 * 10 == 100
cnt = [0] * 100
for _ in range(200_000):
    x, y = random.random(), random.random()
    cnt[int(10 * x) + 10 * int(10 * y)] += 1
assert all(abs(c / 2000 - 1) < 0.12 for c in cnt)

# --- Example 1 (c1-491, answer 21/25): square side 10, within 3 of a side ---
assert 10 * 10 == 100 and 10 - 3 - 3 == 4 and 4 * 4 == 16 and 100 - 16 == 84 and F(84, 100) == F(21, 25)
in1 = lambda x, y: min(x, 10 - x, y, 10 - y) <= 3
close(grid_frac(in1, 0, 10, 0, 10), F(21, 25), 0.005)
# trap 1: four strips 3 x 10 = 120 > 100; corners (4 of 3 x 3 = 36) counted twice: 120 - 36 = 84
assert 4 * 3 * 10 == 120 and 120 > 100 and 120 - 4 * 9 == 84

# --- Example 2 (c1-502, answer 13/32; choices 3/8, 13/32, 1/2, 19/32, 5/8) ---
O, Q = (0, 0), (3, 4)
M = (F(3, 2), F(2))
assert M == (F(O[0] + Q[0], 2), F(O[1] + Q[1], 2))
# perpendicular direction: (3, 4) turned a right angle -> (4, -3): 4 across, 3 down, slope -3/4
assert 3 * 4 + 4 * (-3) == 0
slope = F(-3, 4)
yl = M[1] + slope * (0 - M[0])        # left edge x = 0
yr = M[1] + slope * (4 - M[0])        # right edge x = 4
assert F(3, 2) * F(3, 4) == F(9, 8) and yl == 2 + F(9, 8) == F(25, 8)
assert F(5, 2) * F(3, 4) == F(15, 8) and yr == 2 - F(15, 8) == F(1, 8)
assert 0 < yr < yl < 4                 # line crosses both side edges, not top/bottom
avg = (yl + yr) / 2
assert avg == F(13, 8) and avg * 4 == F(13, 2) and F(13, 2) / 16 == F(13, 32)
# points on the line are equidistant from O and Q
for t in [F(k, 7) for k in range(0, 29)]:
    x, y = t, M[1] + slope * (t - M[0])
    assert x * x + y * y == (x - 3) ** 2 + (y - 4) ** 2
in2 = lambda x, y: x * x + y * y < (x - 3) ** 2 + (y - 4) ** 2
close(grid_frac(in2, 0, 4, 0, 4), F(13, 32), 0.005)
close(mc(in2, lambda: (4 * random.random(), 4 * random.random())), F(13, 32), 0.01)
assert 1 - F(13, 32) == F(19, 32)
# 1/2 would need the line through the square's centre (2,2); it misses it
assert 2 + slope * (2 - M[0]) != 2
# 3/8: line from (0,3) to (4,0): triangle area 6, 6/16 = 3/8, far side 5/8; same tilt, misses the midpoint
assert F(3, 4 - 0) == -slope and F(1, 2) * 4 * 3 == 6 and F(6, 16) == F(3, 8) and 1 - F(3, 8) == F(5, 8)
assert 3 - F(3, 4) * M[0] != M[1]

# --- Example 3 (c1-961, answer 31/72; choices 11/36, 31/72, 7/16, 5/9, 41/72) ---
# a = Ana's minutes after 6:00, b = Ben's. Ana waits 10 for Ben (a <= b: meet iff b - a <= 10);
# Ben waits 20 for Ana (b <= a: meet iff a - b <= 20).
meet = lambda a, b: (b - a <= 10) if a <= b else (a - b <= 20)
assert 60 * 60 == 3600
assert 60 - 10 == 50 and F(1, 2) * 50 * 50 == 1250     # miss: b > a + 10, triangle (0,10),(0,60),(50,60)
assert 60 - 20 == 40 and F(1, 2) * 40 * 40 == 800      # miss: a > b + 20, triangle (20,0),(60,0),(60,40)
assert 1250 + 800 == 2050 and 3600 - 2050 == 1550 and F(1550, 3600) == F(31, 72)
close(grid_frac(meet, 0, 60, 0, 60), F(31, 72), 0.005)
close(mc(meet, lambda: (60 * random.random(), 60 * random.random())), F(31, 72), 0.01)
# wrong choices
assert 1 - F(31, 72) == F(41, 72)                               # miss instead of meet
assert 1 - F(50, 60) ** 2 == F(11, 36)                          # both wait 10
assert 1 - F(40, 60) ** 2 == F(5, 9)                            # both wait 20
assert F(10 + 20, 2) == 15 and 1 - F(45, 60) ** 2 == F(7, 16)   # both wait the average, 15
assert len({F(11, 36), F(31, 72), F(7, 16), F(5, 9), F(41, 72)}) == 5
# tip: ten-minute blocks -> 6 x 6 square, triangles 5*5/2 and 4*4/2
assert 6 * 6 == 36 and F(25, 2) + 8 == F(41, 2) and (36 - F(41, 2)) / 36 == F(31, 72)

# --- Trap 2 (c1-945 numbers): x in [0,4], y in [0,2], P(x < y) ---
assert 4 * 2 == 8 and F(1, 2) * 2 * 2 == 2 and F(2, 8) == F(1, 4)
close(grid_frac(lambda x, y: x < y, 0, 4, 0, 2), F(1, 4), 0.005)
assert F(1, 2) * 4 * 4 / 16 == F(1, 2)          # wrong 4 x 4 square

# --- Trap 3 (c1-484): within 1 of a corner of a 4 x 4 square: four quarter circles = one circle, pi/16 ---
in3 = lambda x, y: min(math.hypot(x - cx, y - cy) for cx in (0, 4) for cy in (0, 4)) <= 1
close(grid_frac(in3, 0, 4, 0, 4), math.pi / 16, 0.003)
assert 4 * F(1, 4) == 1                          # four quarters = one whole circle, area pi * 1^2

print("all checks pass")
