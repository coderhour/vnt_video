"""Checks for 2026-11-30-factorial-mod-899 (amc_practice_amc10_number_theory_template:c3-018)."""
from math import factorial, prod

F = factorial(25)

# The question: 25! mod 899, choices and bank's correct_index = 4 (643)
choices = [256, 261, 411, 638, 643]
ans = F % 899
assert ans == 643 and choices.index(ans) == 4

# Hook: 25! has 26 digits, and the remainder is bigger than 450
assert len(str(F)) == 26
assert ans > 450
assert [c > 450 for c in choices] == [False, False, False, True, True]

# Split 899
assert 899 == 900 - 1 == 30**2 - 1**2 == 29 * 31


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))


assert is_prime(29) and is_prime(31) and 29 > 25 and 31 > 25
assert F % 29 != 0 and F % 31 != 0

# Wilson's theorem demo with 7
assert factorial(6) == 720 and 721 == 7 * 103
assert (2 * 4) % 7 == 1 and (3 * 5) % 7 == 1 and 8 == 7 + 1 and 15 == 14 + 1
assert (1 * 6) % 7 == 6  # one below seven
for p in [5, 7, 11, 13, 17, 19, 23, 29, 31]:
    assert (factorial(p - 1) + 1) % p == 0

# Remainder by 29
assert (factorial(28) + 1) % 29 == 0
assert factorial(28) == F * 26 * 27 * 28
assert [26 - 29, 27 - 29, 28 - 29] == [-3, -2, -1] and (-3) * (-2) * (-1) == -6
assert (-6 * F) % 29 == (-1) % 29
assert (6 * F) % 29 == 1
assert 6 * 5 == 30 == 29 + 1
assert F % 29 == 5

# Remainder by 31
assert (factorial(30) + 1) % 31 == 0
assert [x - 31 for x in range(26, 31)] == [-5, -4, -3, -2, -1]
assert prod([-5, -4, -3, -2, -1]) == -120
assert 124 == 4 * 31 and (-120) % 31 == 4
assert (4 * F) % 31 == (-1) % 31
assert [30, 61, 92] == [-1 + 31 * k for k in (1, 2, 3)] and 92 == 4 * 23
assert F % 31 == 23

# Solution 1: build x = 29k + 5 with x leaving 23 by 31
assert 29 % 31 == (-2) % 31
# 5 - 2k == 23 (mod 31)  ->  2k == -18  ->  k == -9 == 22
assert (-9) + 31 == 22 and (5 - 2 * 22) % 31 == 23
assert 29 * 22 == 638 and 638 + 5 == 643
assert 643 - 23 == 620 == 20 * 31
ks = [k for k in range(31) if (29 * k + 5) % 31 == 23]
assert ks == [22]
# unique below 899
assert [x for x in range(899) if x % 29 == 5 and x % 31 == 23] == [643]

# Solution 2: test the choices
res = {c: (c % 29, c % 31) for c in choices}
assert res[261][0] == 0 and 261 == 9 * 29
assert res[638][0] == 0 and 638 == 22 * 29
assert res[256] == (24, 8 - 0) or res[256][0] == 24
assert 256 - 232 == 24 and 232 == 8 * 29
assert res[411] == (5, 8) and 411 - 406 == 5 and 406 == 14 * 29 and 411 - 403 == 8 and 403 == 13 * 31
assert res[643] == (5, 23)
assert [c for c in choices if res[c] == (5, 23)] == [643]

# Traps
# A: dropping the minus signs in both reductions -> remainders -5 and -23 -> -643 = 256
x = [x for x in range(899) if x % 29 == (-5) % 29 and x % 31 == (-23) % 31][0]
assert x == 256 == 899 - 643
# C: only the mod-31 sign slip: 8 instead of 23 (8 = 31 - 23)
assert 8 == 31 - 23
assert [x for x in range(899) if x % 29 == 5 and x % 31 == 8] == [411]
# D: 29 * 22 before adding 5
assert 29 * 22 == 638
# B: 261 = 9 * 29 would need 29 | 25!, impossible (29 prime > 25)
assert 261 == 9 * 29 and F % 29 != 0

# Variant: 15! mod 323, 323 = 18^2 - 1 = 17 * 19
G = factorial(15)
assert 323 == 18**2 - 1 == 17 * 19 and is_prime(17) and is_prime(19)
assert (factorial(16) + 1) % 17 == 0 and 16 - 17 == -1
assert G % 17 == 1
assert [16 - 19, 17 - 19, 18 - 19] == [-3, -2, -1]
assert (-6 * G) % 19 == (-1) % 19 and (6 * G) % 19 == 1 and 6 * 16 == 96 == 5 * 19 + 1
assert G % 19 == 16
assert 17 * 2 + 1 == 35 and 35 % 19 == 16 and 35 % 17 == 1
assert G % 323 == 35
assert [x for x in range(323) if x % 17 == 1 and x % 19 == 16] == [35]

print("all checks passed: 25! mod 899 =", ans, "| variant 15! mod 323 =", G % 323)

# Brief's p = 11 pairing echo: 2*6, 3*4, 5*9, 7*8 each leave 1 by 11
assert all((a * b) % 11 == 1 for a, b in [(2, 6), (3, 4), (5, 9), (7, 8)])
assert 643 == 22 * 29 + 5 == 20 * 31 + 23 and 256 == 8 * 29 + 24 and 256 + 643 == 899
print("brief checks passed")
