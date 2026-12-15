"""Checks for 2026-12-15-squeezed-between-squares (amc_practice_amc10_number_theory_template:c1-641).
N(n) = n^4 + 2n^3 + 2n^2 + 81. Sum of positive n with N a perfect square = 10 (n = 2, 8), choice C."""
from math import isqrt


def sq(x):
    return x >= 0 and isqrt(x) ** 2 == x


def N(n, c=81):
    return n**4 + 2 * n**3 + 2 * n**2 + c


# --- brute force (the sandwich proves nothing past n = 8; scan far anyway)
sols = [n for n in range(1, 200001) if sq(N(n))]
assert sols == [2, 8], sols
assert sum(sols) == 10
choices = [2, 8, 10, 16, 18]
assert choices.index(sum(sols)) == 2  # correct_index 2 -> C

# --- Solution 1: rewrite as a square plus an extra
for n in range(-50, 51):
    b = n * n + n
    assert b * b == n**4 + 2 * n**3 + n**2
    assert N(n) == b * b + n * n + 81
    assert (b + 1) ** 2 == b * b + 2 * b + 1
    # extra >= gap  <=>  81 >= (n+1)^2
    assert (n * n + 81 >= 2 * n * n + 2 * n + 1) == (81 >= (n + 1) ** 2)
assert N(3) == 234 == 12**2 + 9 + 81  # rewrite check line (n = 3)

# race table (extra n^2+81 vs gap 2n^2+2n+1)
race = {n: (n * n + 81, 2 * n * n + 2 * n + 1) for n in (7, 8, 9)}
assert race == {7: (130, 113), 8: (145, 145), 9: (162, 181)}
for n in range(9, 1000):  # strictly between b^2 and (b+1)^2
    b = n * n + n
    assert b * b < N(n) < (b + 1) ** 2
# n = 8: tie
assert 8 * 8 + 8 == 72 and N(8) == 73**2 == 5329

# small cases n = 1..7: value and the two squares around it (the on-screen table)
table = {}
for n in range(1, 8):
    v = N(n)
    r = isqrt(v)
    table[n] = (v, r, r * r, (r + 1) ** 2)
assert table[1] == (86, 9, 81, 100)
assert table[2] == (121, 11, 121, 144)
assert table[3] == (234, 15, 225, 256)
assert table[4] == (497, 22, 484, 529)
assert table[5] == (1006, 31, 961, 1024)
assert table[6] == (1881, 43, 1849, 1936)
assert table[7] == (3266, 57, 3249, 3364)
assert [n for n in table if sq(table[n][0])] == [2]

# --- Solution 2: difference of squares  (m-b)(m+b) = n^2+81, factors differ by 2b, small >= 1
def pairs(x):
    return [(d, x // d) for d in range(1, isqrt(x) + 1) if x % d == 0]

for n in range(1, 2000):
    b = n * n + n
    t = n * n + 81
    good = [(d, e) for d, e in pairs(t) if e - d == 2 * b]
    assert bool(good) == sq(N(n))
    for d, e in good:
        assert (b + d) ** 2 == N(n)
assert 8 * 8 + 81 == 145 and 2 * 72 == 144 and (1, 145) in pairs(145)
assert 2 * 2 + 81 == 85 and 2 * 6 == 12 and (5, 17) in pairs(85) and 6 + 5 == 11
assert 3 * 3 + 81 == 90 and 2 * 12 == 24
assert pairs(90) == [(1, 90), (2, 45), (3, 30), (5, 18), (6, 15), (9, 10)]
assert all(e - d != 24 for d, e in pairs(90))

# --- traps
assert 2 * 8 == 16                        # D: multiply instead of add
assert (-10 + 1) ** 2 == 81 and 8 + 10 == 18   # E: keep n+1 = -9 -> n = -10, drop the sign
assert N(-10) == 8281 == 91**2            # -10 really gives a square (but n must be positive)

# --- variant: n^4 + 2n^3 + 2n^2 + 25  -> only n = 4, sum 4
vs = [n for n in range(1, 200001) if sq(N(n, 25))]
assert vs == [4], vs
assert N(4, 25) == 441 == 21**2 and 4 * 4 + 4 == 20
assert (4 + 1) ** 2 == 25
assert [N(n, 25) for n in (1, 2, 3)] == [30, 65, 178]
assert 25 < 30 < 36 and 64 < 65 < 81 and 169 < 178 < 196
print("all checks pass: answer 10 (C), variant 4")
