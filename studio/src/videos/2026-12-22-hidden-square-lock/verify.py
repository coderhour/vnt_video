"""Checks for 2026-12-22-hidden-square-lock (amc_practice_amc10_number_theory_template:c3-013).
How many ordered pairs of positive integers (x, y) satisfy x^2 - 4xy + 5y^2 = 425?
Choices 6, 8, 10, 12, 16 -> 10 (index 2)."""
from math import isqrt


def f(x, y):
    return x * x - 4 * x * y + 5 * y * y


def brute(N, lim=400):
    return sorted((x, y) for x in range(1, lim) for y in range(1, lim) if f(x, y) == N)


def is_sq(n):
    return n >= 0 and isqrt(n) ** 2 == n


# ---- main question: brute force -------------------------------------------
sols = brute(425)
assert len(sols) == 10, sols
assert sols == [(10, 13), (19, 16), (30, 5), (30, 19), (35, 8), (35, 20),
                (42, 13), (45, 16), (45, 20), (46, 19)]
choices = [6, 8, 10, 12, 16]
assert choices.index(len(sols)) == 2  # correct_index 2 (C)
# y can't pass 20 (x^2 - 4xy + 5y^2 = (x-2y)^2 + y^2 >= y^2), so lim=400 is plenty
for x in range(1, 400):
    for y in range(1, 400):
        assert f(x, y) == (x - 2 * y) ** 2 + y * y  # completing the square

# ---- Solution 1: complete the square, two squares adding to 425 -----------
assert 425 / 2 == 212.5 and 14 ** 2 < 212.5 < 15 ** 2 and 20 ** 2 <= 425 < 21 ** 2
big = {b: 425 - b * b for b in range(15, 21)}
assert big == {15: 200, 16: 169, 17: 136, 18: 101, 19: 64, 20: 25}
hits = [(b, isqrt(r)) for b, r in big.items() if is_sq(r)]
assert hits == [(16, 13), (19, 8), (20, 5)]
assert not is_sq(425)  # x - 2y = 0 impossible
ys = sorted({v for p in hits for v in p})
assert ys == [5, 8, 13, 16, 19, 20]
per_y = {}
for y in ys:
    u = isqrt(425 - y * y)
    xs = [x for x in (2 * y + u, 2 * y - u) if x > 0]
    per_y[y] = xs
assert per_y == {5: [30], 8: [35], 13: [42, 10], 16: [45, 19], 19: [46, 30], 20: [45, 35]}
assert 2 * 5 - 20 == -10 and 2 * 8 - 19 == -3  # spoken "negative ten", "sixteen minus nineteen is negative"
assert sum(len(v) for v in per_y.values()) == 1 + 1 + 2 * 4 == 10
assert sorted((x, y) for y, xs in per_y.items() for x in xs) == sols

# ---- Solution 2: quadratic in x --------------------------------------------
for y in range(1, 30):
    disc = (4 * y) ** 2 - 4 * (5 * y * y - 425)
    assert disc == 16 * y * y - 4 * (5 * y * y - 425) == 4 * (425 - y * y)
table = {y: 425 - y * y for y in range(1, 21)}
assert [y for y, r in table.items() if is_sq(r)] == ys
assert table == {1: 424, 2: 421, 3: 416, 4: 409, 5: 400, 6: 389, 7: 376, 8: 361, 9: 344, 10: 325,
                 11: 304, 12: 281, 13: 256, 14: 229, 15: 200, 16: 169, 17: 136, 18: 101, 19: 64, 20: 25}
# minus root positive  <=>  2y > sqrt(425 - y^2)  <=>  5y^2 > 425  <=>  y^2 > 85  <=>  y >= 10
for y in range(1, 21):
    assert (4 * y * y > 425 - y * y) == (5 * y * y > 425) == (y * y > 85) == (y >= 10)
for y in ys:
    u = isqrt(425 - y * y)
    assert (2 * y - u > 0) == (y >= 10)
    assert 2 * y - u != 0

# ---- traps -----------------------------------------------------------------
both_signs_all = sum(2 for y in ys)  # D
assert both_signs_all == 12
plus_only = len(ys)  # A
assert plus_only == 6 and len(sols) - plus_only == 4  # misses the 4 minus-sign pairs
drop_y5_y8 = sum(2 for y in ys if y >= 10)  # B
assert drop_y5_y8 == 8 and f(30, 5) == 425 and f(35, 8) == 425
assert 16 > 12  # E: more than the 12 sign choices that exist

# ---- variant: x^2 - 4xy + 5y^2 = 65 ----------------------------------------
v = brute(65)
assert len(v) == 7, v
assert v == [(1, 4), (10, 1), (10, 7), (15, 4), (15, 8), (17, 8), (18, 7)]
assert 65 == 64 + 1 == 49 + 16
vy = sorted(y for y in range(1, 9) if is_sq(65 - y * y))
assert vy == [1, 4, 7, 8]
for y in range(1, 9):
    assert (5 * y * y > 65) == (y * y > 13) == (y >= 4)
assert 2 * 1 - 8 < 0 and 2 * 1 + 8 == 10
assert 2 * 4 - 7 == 1 and 2 * 4 + 7 == 15
assert 2 * 7 + 4 == 18 and 2 * 7 - 4 == 10 and 2 * 8 + 1 == 17 and 2 * 8 - 1 == 15
assert 1 + 2 * 3 == 7

print("all checks pass: answer 10 (C); variant 7")
