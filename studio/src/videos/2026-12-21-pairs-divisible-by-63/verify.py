"""Checks for 2026-12-21-pairs-divisible-by-63 (amc_practice_amc10_mixed_template:c3-008).
How many ordered pairs (a, b), 1 <= a, b <= 42, make a^2 + ab + b^2 divisible by 63?  Answer: 52 (E)."""
import random

f = lambda a, b: a * a + a * b + b * b
R = range(1, 43)

# Brute force
pairs = [(a, b) for a in R for b in R if f(a, b) % 63 == 0]
assert len(pairs) == 52
choices = [13, 26, 28, 48, 52]
assert choices.index(52) == 4  # bank correct_index = 4 (E)
assert 42 * 42 == 1764

# Solution 1, nine part: identity a^2+ab+b^2 = (a-b)^2 + 3ab
for _ in range(1000):
    a, b = random.randint(-99, 99), random.randint(-99, 99)
    assert f(a, b) == (a - b) ** 2 + 3 * a * b
# by 3: exactly when a = b (mod 3)
for a in range(-30, 31):
    for b in range(-30, 31):
        assert (f(a, b) % 3 == 0) == ((a - b) % 3 == 0)
        # by 9: exactly when both are multiples of 3
        assert (f(a, b) % 9 == 0) == (a % 3 == 0 and b % 3 == 0)
# "a square is a multiple of 3 only if the number is"
assert all((n * n % 3 == 0) == (n % 3 == 0) for n in range(-50, 51))
assert f(1, 4) == 21 and 21 % 3 == 0 and 21 % 9 != 0
# every pair in the answer has both a, b multiples of 3
assert all(a % 3 == 0 and b % 3 == 0 for a, b in pairs)

# Reduction: a=3x, b=3y, x,y in 1..14, need 7 | x^2+xy+y^2
S = range(1, 15)
red = [(x, y) for x in S for y in S if f(x, y) % 7 == 0]
assert sorted((3 * x, 3 * y) for x, y in red) == sorted(pairs)
assert all(f(3 * x, 3 * y) == 9 * f(x, y) for x in S for y in S)

# Only remainders by 7 matter: adding 7 changes the sum by a multiple of 7
assert all((f(x + 7, y) - f(x, y)) % 7 == 0 and (f(x, y + 7) - f(x, y)) % 7 == 0 for x in range(-20, 20) for y in range(-20, 20))

# The 7 by 7 table: 13 green cells; row 0 only (0,0); each other row exactly y = 2x, 4x
table = {(x, y): f(x, y) % 7 for x in range(7) for y in range(7)}
green = sorted(c for c, v in table.items() if v == 0)
assert len(green) == 13
assert [y for y in range(7) if table[(0, y)] == 0] == [0]
for x in range(1, 7):
    assert sorted(y for y in range(7) if table[(x, y)] == 0) == sorted({2 * x % 7, 4 * x % 7})
assert all(f(x, 2 * x) == 7 * x * x and f(x, 4 * x) == 21 * x * x for x in range(1, 50))
# row x = 1 values 1 + y + y^2 for y = 0..6
assert [f(1, y) for y in range(7)] == [1, 3, 7, 13, 21, 31, 43]
assert 1 + 6 * 2 == 13
# 1..14 has each remainder by 7 exactly twice
assert all(sum(1 for x in S if x % 7 == r) == 2 for r in range(7))
assert 4 * 13 == 52

# Solution 2: hidden factors (x-2y)(x-4y) = x^2 - 6xy + 8y^2; gap to our sum = 7xy - 7y^2
for _ in range(1000):
    x, y = random.randint(-99, 99), random.randint(-99, 99)
    p = (x - 2 * y) * (x - 4 * y)
    assert p == x * x - 6 * x * y + 8 * y * y
    assert f(x, y) - p == 7 * x * y - 7 * y * y
    assert (f(x, y) % 7 == 0) == (p % 7 == 0)
# 2y and 4y hit every remainder by 7 once as y goes 1..7
assert sorted(2 * y % 7 for y in range(1, 8)) == list(range(7))
assert sorted(4 * y % 7 for y in range(1, 8)) == list(range(7))
assert [2 * y % 7 for y in range(1, 8)] == [2, 4, 6, 1, 3, 5, 0]
A = {(x, y) for x in S for y in S if (x - 2 * y) % 7 == 0}
B = {(x, y) for x in S for y in S if (x - 4 * y) % 7 == 0}
assert len(A) == 28 and len(B) == 28
assert all(sum(1 for y in S if (x - 2 * y) % 7 == 0) == 2 for x in S)
assert A & B == {(x, y) for x in (7, 14) for y in (7, 14)} and len(A & B) == 4
assert len(A | B) == 28 + 28 - 4 == 52 and A | B == set(red)

# Traps
assert 13 == 13                      # A: one 7x7 block only
assert 13 * 2 == 26                  # B: doubled once instead of x4
assert 4 * (1 + 6) == 28             # C: one partner per nonzero row
assert 4 * 12 == 48                  # D: forgot the (0,0) cell
assert 2 * 2 == 4

# Variant: 1 <= a, b <= 78, divisible by 117 = 9 * 13  -> 100
assert 9 * 13 == 117 and 78 == 3 * 26 and 26 == 2 * 13
V = [(a, b) for a in range(1, 79) for b in range(1, 79) if f(a, b) % 117 == 0]
assert len(V) == 100
assert all(a % 3 == 0 and b % 3 == 0 for a, b in V)
assert f(1, 3) == 13 and f(1, 9) == 91 == 7 * 13
assert [y for y in range(13) if f(1, y) % 13 == 0] == [3, 9]
t13 = [(x, y) for x in range(13) for y in range(13) if f(x, y) % 13 == 0]
assert len(t13) == 25 == 1 + 12 * 2
for x in range(1, 13):
    assert sorted(y for y in range(13) if f(x, y) % 13 == 0) == sorted({3 * x % 13, 9 * x % 13})
assert 4 * 25 == 100

print("all checks pass: answer 52 (E), variant 100")
