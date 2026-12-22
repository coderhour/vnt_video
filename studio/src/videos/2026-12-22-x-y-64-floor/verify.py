"""Checks for 2026-12-22-x-y-64-floor (amc_practice_amc10_algebra_template:c2-042).
Smallest value of f(x, y) = x + y + 64/(x y^2) over positive reals. Answer 8 (choice C)."""
from fractions import Fraction as F
import math

def f(x, y):
    return x + y + 64 / (x * y * y)

# 1. Numeric search: coarse grid, then refine around the best point.
best = min((f(i / 50, j / 50), i / 50, j / 50) for i in range(1, 501) for j in range(1, 501))
v, bx, by = best
for step in (0.01, 0.001, 0.0001):
    pts = [(f(bx + a * step, by + b * step), bx + a * step, by + b * step)
           for a in range(-20, 21) for b in range(-20, 21) if bx + a * step > 0 and by + b * step > 0]
    v, bx, by = min(pts)
assert abs(v - 8) < 1e-6 and abs(bx - 2) < 1e-3 and abs(by - 4) < 1e-3, (v, bx, by)

# Exact equality point.
assert F(2) + 4 + F(64, 2 * 16) == 8

choices = [6, 7, 8, 9, 12]
correct_index = 2
assert choices[correct_index] == 8

# 2. Solution 1: freeze y. x * 64/(x y^2) = 64/y^2 is fixed, so x + 64/(x y^2) >= 2*sqrt(64/y^2) = 16/y,
#    equality at x = 8/y. Then y + 16/y >= 2*sqrt(16) = 8, equality y = 4, x = 2.
def two_term_min(k):  # min of t + k/t over t > 0
    return 2 * math.sqrt(k)
for y in [0.5, 1, 2, 3, 4, 5, 8]:
    m = min(f(x / 1000, y) for x in range(1, 40000))
    assert abs(m - (y + 16 / y)) < 1e-3, (y, m)
    assert abs(f(8 / y, y) - (y + 16 / y)) < 1e-12
assert two_term_min(16) == 8
# Square reason: t + k/t - 2 sqrt k = (sqrt t - sqrt(k/t))^2 >= 0
for t in [0.3, 1, 2, 4, 7]:
    for k in [16, 64]:
        assert abs((t + k / t - 2 * math.sqrt(k)) - (math.sqrt(t) - math.sqrt(k / t)) ** 2) < 1e-9
# Product-16 table for the "equal is best" warm-up: 1+16, 2+8, 4+4
assert [a + 16 // a for a in (1, 2, 4)] == [17, 10, 8]
# Product-64/y^2 at y = 4 is 4: pairs (1,4)->5, (2,2)->4

# 3. Solution 2: split y = y/2 + y/2. Product x*(y/2)*(y/2)*64/(x y^2) = 16 for all x, y.
for x, y in [(1, 1), (2, 4), (3.7, 0.4), (10, 2)]:
    assert abs(x * (y / 2) * (y / 2) * 64 / (x * y * y) - 16) < 1e-9
assert 4 * 16 ** 0.25 == 8  # 4 * 2
# Equality: all four parts equal 2 -> x = 2, y/2 = 2, 64/(x y^2) = 2.
assert (2, 4 / 2, 4 / 2, 64 / (2 * 16)) == (2, 2, 2, 2)
# Without splitting, the 3-term product x*y*64/(x y^2) = 64/y is NOT fixed:
assert 2 * 1 * 64 / (2 * 1) == 64 and 2 * 4 * 64 / (2 * 16) == 16  # 64/y changes with y

# 4. Traps.
# 12: three-term AM-GM as if the product were 64: 3 * cbrt(64) = 12. Also f(2, 2) = 12 (real, but beaten).
assert round(3 * 64 ** (1 / 3), 9) == 12 and f(2, 2) == 12
# 9: the hook try x = y = 4 gives 4 + 4 + 1 = 9; beaten by (2, 4) -> 8.
assert f(4, 4) == 9
# equal x = y never gets below about 8.35 (> 8), so "keep x and y equal" misses 8.
eq = min(f(t / 10000, t / 10000) for t in range(1, 100000))
assert 8.3 < eq < 8.4, eq
# 6: writing 2 + 2 + 2, as if all three terms could be 2 at once. x = 2, y = 2 makes the last term 8.
assert 64 / (2 * 2 ** 2) == 8
# 6 and 7 are below the proven floor 8: a fine random scan never goes below 8.
import random
rng = random.Random(1)
assert min(f(rng.uniform(0.01, 20), rng.uniform(0.01, 20)) for _ in range(200000)) >= 8

# 5. Hook trial values: (4, 4) -> 9, (2, 2) -> 12, (3, 4) -> 8.33...
assert f(3, 4) == 3 + 4 + 64 / 48

# 6. Variant: smallest value of a + b + 4/(a^2 b), a, b > 0. Answer 4 at a = 2, b = 1.
def g(a, b):
    return a + b + 4 / (a * a * b)
vb = min(g(i / 100, j / 100) for i in range(1, 600) for j in range(1, 600))
assert abs(vb - 4) < 1e-3, vb
assert g(2, 1) == 4
# Split a into a/2 + a/2: product (a/2)(a/2) b * 4/(a^2 b) = 1, so sum >= 4 * 1 = 4; all four parts = 1.
for a, b in [(1, 1), (2, 1), (0.3, 5)]:
    assert abs((a / 2) * (a / 2) * b * 4 / (a * a * b) - 1) < 1e-12
# Freeze route: b + 4/(a^2 b) >= 2*sqrt(4/a^2) = 4/a; a + 4/a >= 4 at a = 2; then b = 2/a = 1.
for a in [0.5, 1, 2, 3]:
    m = min(g(a, j / 1000) for j in range(1, 20000))
    assert abs(m - (a + 4 / a)) < 1e-3
print("all checks pass: answer 8 (C); variant 4")
