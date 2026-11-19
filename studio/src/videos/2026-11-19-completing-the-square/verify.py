"""Verify every number and claim in the completing-the-square video (run: python3 verify.py).

Example sources:
  Example 1: bank amc_practice_amc10_algebra_template:c1-526 (d1), smallest value of 2x^2 - 12x + 23 -> 5.
             Shown WITHOUT its choices (math-formula: Example 1 needs no choices); bank choices -13, 5, 11, 14, 23.
  Example 2: bank amc_practice_amc10_algebra_template:c1-465 (d3), sum of positive n with n^2 + 20n + 12 a square.
             Choices 3, 13, 16, 23, 36 (answer 16, C).
  Example 3: bank amc_practice_amc10_number_theory_template:c3-013 (d4), positive (x, y) with
             x^2 - 4xy + 5y^2 = 425. Choices 6, 8, 10, 12, 16 (answer 10, C).
  Pro tip circle: bank amc_practice_amc10_geometry_template:c1-963 (d1), x^2 - 6x + y^2 + 8y = 0 -> radius 5
             (used as a worked tip, no choices).
  Hook (x^2 + 10x + 25), check (x^2 + 6x at x = 1), tile proof (x^2 + 10x), vertex demo (x^2 + 10x + 30), traps: own.
"""
from fractions import Fraction as F
import math
import random


def is_sq(n):
    return n >= 0 and math.isqrt(n) ** 2 == n


xs = [F(k, 7) for k in range(-300, 301)]

# --- Hook: x^2 + 10x, add 25 -> (x + 5)^2 ---
for x in xs:
    assert x * x + 10 * x + 25 == (x + 5) ** 2

# --- What it says: x^2 + bx = (x + b/2)^2 - (b/2)^2, and the a-form, for many b, a ---
random.seed(19)
vals = [F(n, d) for n in range(-12, 13) for d in (1, 2, 3)]
for _ in range(20000):
    a = random.choice([v for v in vals if v != 0])
    b, c, x = random.choice(vals), random.choice(vals), random.choice(vals)
    assert x * x + b * x == (x + b / 2) ** 2 - (b / 2) ** 2
    assert a * x * x + b * x + c == a * (x + b / (2 * a)) ** 2 + (c - b * b / (4 * a))
    # vertex: smallest (a > 0) / largest (a < 0) value at x = -b/2a, equal to c - b^2/4a
    k = c - b * b / (4 * a)
    v = a * x * x + b * x + c
    assert (v >= k) if a > 0 else (v <= k)

# check: x^2 + 6x = (x + 3)^2 - 9; at x = 1: 1 + 6 = 7 and 16 - 9 = 7
assert 6 / 2 == 3 and 3 ** 2 == 9
assert 1 + 6 == 7 and (1 + 3) ** 2 == 16 and 16 - 9 == 7

# --- Proof (tiles): x^2 + 10x -> two 5-by-x strips -> missing 5x5 corner = 25 ---
assert 10 / 2 == 5 and 5 * 5 == 25
for x in xs:
    assert x * x + 2 * (5 * x) + 25 == (x + 5) ** 2              # x^2 tile + two strips + corner = big square
    assert x * x + 10 * x == (x + 5) ** 2 - 25
    assert (x + 5) ** 2 == x * x + 10 * x + 25                    # multiply-out row (true for every x, not just x > 0)
# figure areas in drawing units (brief: x drawn 6 units, each half strip 2.5 units, not to scale)
assert 6 * 6 + 2 * (2.5 * 6) + 2.5 * 2.5 == 8.5 * 8.5

# --- Vertex demo: y = x^2 + 10x + 30 = (x + 5)^2 + 5; lowest point (-5, 5) ---
for x in xs:
    y = x * x + 10 * x + 30
    assert y == (x + 5) ** 2 - 25 + 30 == (x + 5) ** 2 + 5
    assert y >= 5
assert (-5) ** 2 + 10 * (-5) + 30 == 5
assert F(-10, 2 * 1) == -5                                        # -b/2a
# "y = x^2 slid five left and five up": (x+5)^2 + 5 is x^2 shifted
for x in xs:
    u = x - 5  # point (x, x^2) moved left 5 -> (x - 5, x^2), up 5 -> (x - 5, x^2 + 5)
    assert (u + 5) ** 2 + 5 == x * x + 5
# negative a opens down, vertex is the top: -(x - 2)^2 + 7 <= 7 (pro tip line "if a is negative")
for x in xs:
    assert -(x - 2) ** 2 + 7 <= 7

# --- Example 1 (c1-526): 2x^2 - 12x + 23 ---
assert -6 / 2 == -3 and (-3) ** 2 == 9 and 2 * 9 == 18 and -18 + 23 == 5
for x in xs:
    e = 2 * x * x - 12 * x + 23
    assert e == 2 * (x * x - 6 * x) + 23
    assert x * x - 6 * x == (x - 3) ** 2 - 9
    assert e == 2 * (x - 3) ** 2 - 18 + 23 == 2 * (x - 3) ** 2 + 5
    assert e >= 5
assert 2 * 9 - 12 * 3 + 23 == 18 - 36 + 23 == 5                  # check at x = 3
# bank choices -13, 5, 11, 14, 23; answer 5 (index 1)
ex1_choices = [-13, 5, 11, 14, 23]
assert min(2 * x * x - 12 * x + 23 for x in xs) == 5 and ex1_choices[1] == 5
# Trap three: forgetting the 2 on the corner: 2(x-3)^2 - 9 + 23 -> 14 (a bank choice)
assert -9 + 23 == 14 and 14 in ex1_choices
# Trap one: forgetting to take the corner out: (x+5)^2 = x^2 + 10x + 25, not x^2 + 10x (differs by 25)
assert all((x + 5) ** 2 - (x * x + 10 * x) == 25 for x in xs)
# Trap two: (x - 3)^2 is zero at x = +3, not -3
assert (3 - 3) ** 2 == 0 and (-3 - 3) ** 2 == 36

# --- Example 2 (c1-465): n^2 + 20n + 12 = m^2, n positive ---
assert 20 / 2 == 10 and 10 ** 2 == 100 and 100 - 12 == 88
for n in range(-50, 51):
    assert n * n + 20 * n + 12 == (n + 10) ** 2 - 88
brute = [n for n in range(1, 100000) if is_sq(n * n + 20 * n + 12)]
assert brute == [3, 13], brute
assert sum(brute) == 16
# factor pairs: (n+10-m)(n+10+m) = 88, both positive (their sum 2(n+10) > 0 and product > 0),
# same parity (sum is even), not both odd (88 even) -> both even; smaller first since m >= 0
pairs = [(d, 88 // d) for d in range(1, 89) if 88 % d == 0 and d <= 88 // d]
assert pairs == [(1, 88), (2, 44), (4, 22), (8, 11)]
even = [(d, e) for d, e in pairs if d % 2 == 0 and e % 2 == 0]
assert even == [(2, 44), (4, 22)]
assert (2 + 44, 4 + 22) == (46, 26) and (46 // 2, 26 // 2) == (23, 13) and (23 - 10, 13 - 10) == (13, 3)
assert 13 ** 2 + 20 * 13 + 12 == 169 + 260 + 12 == 441 == 21 ** 2
assert 3 ** 2 + 20 * 3 + 12 == 9 + 60 + 12 == 81 == 9 ** 2
ex2_choices = [3, 13, 16, 23, 36]
assert ex2_choices[2] == 16
# wrong choices: 3 or 13 = keep one n; 23 = stop at n + 10 = 23; 36 = add the two n+10 values (23 + 13)
assert 23 + 13 == 36

# --- Example 3 (c3-013): x^2 - 4xy + 5y^2 = 425, x, y positive integers ---
for x in range(-30, 31):
    for y in range(-30, 31):
        assert x * x - 4 * x * y == (x - 2 * y) ** 2 - 4 * y * y
        assert x * x - 4 * x * y + 5 * y * y == (x - 2 * y) ** 2 + y * y
assert -4 / 2 == -2                                               # half of -4y is -2y; (2y)^2 = 4y^2
brute3 = sorted((x, y) for x in range(1, 200) for y in range(1, 200) if x * x - 4 * x * y + 5 * y * y == 425)
assert len(brute3) == 10, brute3
assert 20 ** 2 == 400 < 425 < 441 == 21 ** 2                       # y from 1 to 20
table = {y: 425 - y * y for y in range(1, 21)}
hits = {y: math.isqrt(r) for y, r in table.items() if is_sq(r)}
assert hits == {5: 20, 8: 19, 13: 16, 16: 13, 19: 8, 20: 5}, hits
tries = [(2 * y + s * d, y) for y, d in hits.items() for s in (1, -1)]
assert len(tries) == 12
out = [(x, y) for x, y in tries if x <= 0]
assert sorted(out) == [(-10, 5), (-3, 8)]
assert 2 * 5 - 20 == -10 and 2 * 8 - 19 == -3
good = sorted((x, y) for x, y in tries if x > 0)
assert good == brute3
# smallest x among the other minus cases: y=13: 26-16=10, y=16: 32-13=19, y=19: 38-8=30, y=20: 40-5=35
assert [2 * y - hits[y] for y in (13, 16, 19, 20)] == [10, 19, 30, 35]
assert min(x for x, _ in good) == 10
# check one: (10, 13)
assert 10 ** 2 - 4 * 10 * 13 + 5 * 13 ** 2 == 100 - 520 + 845 == 425
ex3_choices = [6, 8, 10, 12, 16]
assert ex3_choices[2] == 10
# wrong: 12 = no positive check; 6 = plus sign only; 8 = drop y = 5 and y = 8 entirely; 16 > 12 tries
assert len([1 for y in hits]) == 6
assert len([1 for y in hits if y not in (5, 8)]) * 2 == 8
assert 16 > len(tries)
# also d = x - 2y can't be 0 (425 not a square)
assert not is_sq(425)

# --- Pro tip: circle x^2 - 6x + y^2 + 8y = 0 -> (x-3)^2 + (y+4)^2 = 25, center (3, -4), radius 5 ---
assert (-6 / 2) ** 2 == 9 and (8 / 2) ** 2 == 16 and 9 + 16 == 25
for x in range(-10, 11):
    for y in range(-10, 11):
        assert x * x - 6 * x + y * y + 8 * y == (x - 3) ** 2 + (y + 4) ** 2 - 25
assert math.isqrt(25) == 5
# bank c1-963 choices 3, 4, 5, 7, 25; answer 5; 25 = r^2 read as r
assert [3, 4, 5, 7, 25][2] == 5

print("all checks passed")
