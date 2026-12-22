"""Checks for 2026-12-22-stick-cut-left-quarter (amc_practice_amc10_counting_template:c1-975).
Stick [0,1]; first cut x uniform on [0, 1/4]; second cut y uniform on [0, 1]. Answer 1/8 (choice B)."""
from fractions import Fraction as F
import random

def tri(x, y):
    lo, hi = min(x, y), max(x, y)
    p = (lo, hi - lo, 1 - hi)
    return all(2 * s < 1 for s in p)  # longest < sum of the others  <=> every piece < 1/2

# 1. exact grid enumeration (midpoint grid, exact Fractions): converges to 1/8
def grid(xmax, N=400, M=1600):
    good = 0
    for i in range(N):
        x = xmax * F(2 * i + 1, 2 * N)
        for j in range(M):
            y = F(2 * j + 1, 2 * M)
            good += tri(x, y)
    return F(good, N * M)

g = grid(F(1, 4), 200, 800)
assert abs(g - F(1, 8)) < F(1, 500), float(g)

# 2. Monte Carlo (seeded)
rnd = random.Random(975)
T = 400_000
mc = sum(tri(rnd.random() / 4, rnd.random()) for _ in range(T)) / T
assert abs(mc - 0.125) < 0.003, mc

# 3. Solution 1: for each first cut x in [0,1/4], y left of x always fails (right piece 1-x >= 3/4),
#    y right of x works exactly for 1/2 < y < x + 1/2: a window of length x.
for k in range(0, 101):
    x = F(k, 400)  # 0 .. 1/4
    assert 1 - x >= F(3, 4)
    # check the window on a fine grid of y
    M = 2000
    ok = [F(2 * j + 1, 2 * M) for j in range(M) if tri(x, F(2 * j + 1, 2 * M))]
    if ok:
        assert min(ok) > F(1, 2) and max(ok) < x + F(1, 2)
        assert all(y > x for y in ok)
    assert abs(F(len(ok), M) - x) <= F(2, M)
# average of x over [0,1/4] = midpoint 1/8 (linear)
avg = F(1, 2) * (0 + F(1, 4))
assert avg == F(1, 8)
# examples on screen: x=0 -> 0, x=1/8 -> 1/8, x=1/4 -> 1/4 (window = [1/2, x+1/2])
for x in (F(0), F(1, 8), F(1, 4)):
    assert (x + F(1, 2)) - F(1, 2) == x

# 4. Solution 2: rectangle [0,1/4] x [0,1] = 4 stacked squares of side 1/4 = 8 half-square triangles.
rect = F(1, 4) * 1
good_tri = F(1, 2) * F(1, 4) * F(1, 4)  # vertices (0,1/2), (1/4,1/2), (1/4,3/4)
assert rect / good_tri == 8 and good_tri / rect == F(1, 8)
# the good triangle is half of the square [0,1/4]x[1/2,3/4], below its diagonal y = x + 1/2
assert F(1, 2) + F(1, 4) == F(3, 4)

# 5. Traps (worded as "what you'd get if...")
choices = [F(1, 16), F(1, 8), F(3, 16), F(1, 4), F(1, 2)]
correct_index = 1
assert choices[correct_index] == F(1, 8)
# D 1/4: the classic both-cuts-free answer, and the window at its biggest (x = 1/4)
rnd = random.Random(1)
classic = sum(tri(rnd.random(), rnd.random()) for _ in range(T)) / T
assert abs(classic - 0.25) < 0.003, classic
# A 1/16: classic 1/4 times the 1/4 "zone"
assert F(1, 4) * F(1, 4) == F(1, 16)
# E 1/2: only checking the right piece (y > 1/2)
assert F(1, 2) == 1 - F(1, 2)
rnd = random.Random(2)
only_right = sum((1 - rnd.random()) < 0.5 for _ in range(T)) / T
assert abs(only_right - 0.5) < 0.005
# C 3/16: averaging only 1/8 and 1/4 (skipping the cuts near the end)
assert (F(1, 8) + F(1, 4)) / 2 == F(3, 16)

# 6. Variant: first cut within 1/3 of the left end -> 1/6
for k in range(0, 101):
    x = F(k, 300)  # 0 .. 1/3
    assert 1 - x >= F(2, 3) > F(1, 2)
    assert x < F(1, 2) and x + F(1, 2) <= F(5, 6) <= 1
gv = grid(F(1, 3), 150, 600)
assert abs(gv - F(1, 6)) < F(1, 400), float(gv)
assert F(1, 2) * F(1, 3) == F(1, 6)
rnd = random.Random(3)
mcv = sum(tri(rnd.random() / 3, rnd.random()) for _ in range(T)) / T
assert abs(mcv - 1 / 6) < 0.003, mcv

print("all checks pass: answer 1/8 (B); variant 1/6")
