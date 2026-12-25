"""Verify 2026-12-24-eleven-power-ending (amc_practice_amc8_mixed_template:c1-345): remainder of 11^2026 divided by 100."""
from itertools import product
from math import prod

CHOICES = [1, 21, 41, 61, 81]
CORRECT_INDEX = 3
E = 2026
X = 11 ** E                                    # exact big integer
assert X % 100 == 61 == CHOICES[CORRECT_INDEX]
assert len(str(X)) == 2110                     # intro: "over two thousand digits"

# Solution 1: the pattern
assert 11 * 11 == 121 and 21 * 11 == 231 and 31 * 11 == 341
assert [11 ** k % 100 for k in range(1, 5)] == [11, 21, 31, 41]
assert 21 * 10 == 210 and 210 + 21 == 231
for m in range(1, 5000, 10):                   # m ends in 1: 10m ends in 10, so times 11 adds exactly one ten
    assert 10 * m % 100 == 10 and 11 * m % 100 == (m + 10) % 100
assert all(11 ** k % 100 == 10 * (k % 10) + 1 for k in range(1, 400))   # tens digit = ones digit of k
assert 11 ** 10 % 100 == 1                     # ten elevens: the tens digit rolls over to zero
R = [11 ** k % 100 for k in range(1, 61)]
assert [p for p in range(1, 31) if R[p:] == R[:-p]][0] == 10            # the cycle is exactly ten
assert E == 202 * 10 + 6

# Solution 2: 2026 brackets (10 + 1)
assert 100 + 10 + 10 + 1 == 121
for n in range(1, 11):                         # expand small cases literally
    P = [prod(t) for t in product((10, 1), repeat=n)]
    assert sum(P) == 11 ** n
    assert P.count(10) == n and P.count(1) == 1 and all(p % 100 == 0 for p in P if p > 10)
assert E * 10 == 20260 and 20260 + 1 == 20261 and 20261 % 100 == 61
assert (X - 20261) % 100 == 0

# Traps as spoken
assert E == 4 * 506 + 2 and 11 ** 2 % 100 == 21 == CHOICES[1]           # B: exponent divided by four
assert [2 ** k % 10 for k in range(1, 9)] == [2, 4, 8, 6] * 2           # powers of two: last digits, cycle of four
assert X % 10 == 1 == CHOICES[0]                                         # A: last digit only
assert 11 ** 4 == 14641 and 14641 % 100 == 41 == CHOICES[2]             # C: exponent ending in four
assert all(11 ** k % 100 == 41 for k in range(4, 200, 10))
assert 2 + 6 == 8 and 11 ** 8 % 100 == 81 == CHOICES[4]                 # E: two plus six
assert 26 == 2 * 10 + 6                                                  # twenty steps = two full cycles

# Variant: 31^2025 divided by 100
assert 31 ** 2025 % 100 == 51
assert [31 ** k % 100 // 10 for k in range(1, 5)] == [3, 6, 9, 2]
assert all(31 ** k % 100 == 10 * (3 * k % 10) + 1 for k in range(1, 200))
assert 31 ** 10 % 100 == 1 and 10 * 3 * 10 % 100 == 0 and 2025 % 10 == 5   # ten steps add thirty tens: no change
assert 3 * 5 == 15 and 10 * (15 % 10) + 1 == 51
assert 51 not in CHOICES
print("answer 61 (D), variant 51: all checks pass")
