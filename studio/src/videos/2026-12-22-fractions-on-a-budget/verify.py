"""Checks for 2026-12-22-fractions-on-a-budget (amc_practice_amc10_mock_test_template:c3-004).

x, y, z > 1, x + 2y + 3z = 19. Minimise (x+8)/(x-1) + (2y+30)/(y-1) + (3z+72)/(z-1).
Answer 58 (choice C), at x = 5/2, y = 3, z = 7/2.
"""
from fractions import Fraction as F
import random

def E(x, y, z):
    return (x + 8) / (x - 1) + (2 * y + 30) / (y - 1) + (3 * z + 72) / (z - 1)

choices = [46, 52, 58, 64, 70]
correct_index = 2

# --- shift and split, exact algebra on random rationals ------------------
rng = random.Random(1)
for _ in range(200):
    x, y = F(rng.randint(101, 900), 100), F(rng.randint(101, 500), 100)
    z = (19 - x - 2 * y) / 3
    if z <= 1:
        continue
    u, v, w = x - 1, y - 1, z - 1
    assert (x + 8) / (x - 1) == 1 + 9 / u
    assert (2 * y + 30) / (y - 1) == 2 + 32 / v
    assert (3 * z + 72) / (z - 1) == 3 + 75 / w
    assert u + 2 * v + 3 * w == 13           # 19 - 1 - 2 - 3
    a, b, c = u, 2 * v, 3 * w                # budget pieces
    assert a + b + c == 13
    assert 32 / v == 64 / b and 75 / w == 225 / c
    assert E(x, y, z) == 6 + F(9) / a + F(64) / b + F(225) / c
    # Titu / Cauchy-Schwarz bound
    assert F(9) / a + F(64) / b + F(225) / c >= F(26 ** 2, 13)
    # the square trick: 9/a >= 12 - 4a etc (from (2a-3)^2 >= 0, a > 0)
    assert F(9) / a >= 12 - 4 * a
    assert F(64) / b >= 32 - 4 * b
    assert F(225) / c >= 60 - 4 * c
    assert E(x, y, z) >= 58

# the square identities: (2a-3)^2 = 4a^2 - 12a + 9, divide by a > 0
for a in [F(1, 3), F(3, 2), F(7)]:
    assert (2 * a - 3) ** 2 == 4 * a * a - 12 * a + 9
    assert (4 * a * a - 12 * a + 9) / a == 4 * a - 12 + 9 / a
assert 12 + 32 + 60 == 104 and 104 - 4 * 13 == 52

# --- the equality point (fair share a:b:c = 3:8:15) ------------------------
assert 3 + 8 + 15 == 26 and F(13, 26) == F(1, 2)
a, b, c = F(3, 2), F(4), F(15, 2)
assert (a, b, c) == (3 * F(1, 2), 8 * F(1, 2), 15 * F(1, 2)) and a + b + c == 13
assert (F(9) / a, F(64) / b, F(225) / c) == (6, 16, 30)
x, y, z = 1 + a, 1 + b / 2, 1 + c / 3
assert (x, y, z) == (F(5, 2), 3, F(7, 2))
assert x + 2 * y + 3 * z == 19
assert ((x + 8) / (x - 1), (2 * y + 30) / (y - 1), (3 * z + 72) / (z - 1)) == (7, 18, 33)
assert E(x, y, z) == 58
assert 2 * a - 3 == 0 and 2 * b - 8 == 0 and 2 * c - 15 == 0   # squares are zero there

# --- numeric brute force over the constraint surface -----------------------
best = 1e9
N = 600
for i in range(1, N):
    x = 1 + 13 * i / N                       # u in (0, 13)
    for j in range(1, N):
        y = 1 + (13 - (x - 1)) / 2 * j / N   # 2v in (0, 13 - u)
        z = (19 - x - 2 * y) / 3
        if z <= 1:
            continue
        best = min(best, E(x, y, z))
assert 58 - 1e-9 <= best < 58.05, best
# random search too
for _ in range(200000):
    u = rng.uniform(1e-3, 13); v = rng.uniform(1e-3, (13 - u) / 2)
    w = (13 - u - 2 * v) / 3
    if w <= 0:
        continue
    assert E(1 + u, 1 + v, 1 + w) >= 58 - 1e-9
assert choices[correct_index] == 58

# --- traps -----------------------------------------------------------------
assert F(676, 13) == 52                     # forget the + 6
assert 52 - 6 == 46                         # subtract the 6
assert 52 + 6 + 6 == 64                     # add the 6 twice
assert 70 > 58 and 64 > 58                  # reachable 58 beats both
# equal split a = b = c = 13/3 is NOT the best
eq = 6 + (9 + 64 + 225) * F(3, 13)
assert eq == F(972, 13) and eq > 58          # about 74.8
# a tempting wrong "fair share": proportional to 9 : 64 : 225 (the tops, not their roots)
t = F(13, 298)
wrong = 6 + F(9) / (9 * t) + F(64) / (64 * t) + F(225) / (225 * t)
assert wrong == 6 + 3 * F(298, 13) and wrong > 58

# --- variant: x, y > 1, x + 2y = 19, min (x+3)/(x-1) + (2y+16)/(y-1) = 7 ---
def V(x, y):
    return (x + 3) / (x - 1) + (2 * y + 16) / (y - 1)
for _ in range(200):
    x = F(rng.randint(101, 1700), 100)
    y = (19 - x) / 2
    if y <= 1:
        continue
    a, b = x - 1, 2 * (y - 1)
    assert a + b == 16                       # 19 - 1 - 2
    assert V(x, y) == 3 + F(4) / a + F(36) / b
    assert F(4) / a + F(36) / b >= F(8 ** 2, 16)
    assert F(4) / a >= 4 - a and F(36) / b >= 12 - b    # (a-2)^2, (b-6)^2 >= 0
    assert V(x, y) >= 7
# fair share 2 : 6, t = 16/8 = 2  ->  a = 4, b = 12
a, b = F(4), F(12)
assert a + b == 16 and (F(4) / a, F(36) / b) == (1, 3)
x, y = 1 + a, 1 + b / 2
assert (x, y) == (5, 7) and x + 2 * y == 19
assert ((x + 3) / (x - 1), (2 * y + 16) / (y - 1)) == (2, 5) and V(x, y) == 7
vbest = min(V(1 + 16 * i / 100000, (19 - (1 + 16 * i / 100000)) / 2) for i in range(1, 100000))
assert 7 - 1e-9 <= vbest < 7.001
# variant trap: forget the + 3 -> 4
assert 64 / 16 == 4
print("all checks pass: answer 58 (C); variant 7")
