"""Verify 2026-12-24-ten-towers-mod-7 (amc_practice_amc8_number_theory_template:c1-505): (10^10 + 10^100 + 10^1000) mod 7."""
CHOICES = [1, 3, 4, 5, 6]
CORRECT_INDEX = 3
P = [10 ** 10, 10 ** 100, 10 ** 1000]          # exact big integers
assert sum(P) % 7 == 5 == CHOICES[CORRECT_INDEX]
assert str(P[2]) == "1" + "0" * 1000           # a one with a thousand zeros

# Solution 1: remainders of powers of ten
assert [10 ** k % 7 for k in range(1, 8)] == [3, 2, 6, 4, 5, 1, 3]
assert 10 == 7 + 3 and 3 * 10 == 28 + 2 and 2 * 10 == 14 + 6
assert 6 * 10 == 56 + 4 and 4 * 10 == 35 + 5 and 5 * 10 == 49 + 1 and 1 * 10 == 7 + 3
assert all(x % 7 == 0 for x in (28, 14, 56, 35, 49))
assert all(10 ** k % 7 == 10 ** (k % 6 or 6) % 7 for k in range(1, 300))   # cycle length six
assert 10 == 6 + 4 and 100 == 96 + 4 and 1000 == 996 + 4 and 96 % 6 == 0 and 996 % 6 == 0
assert 4 * 10 == 36 + 4 and 36 % 6 == 0        # one more zero keeps the four
assert [p % 7 for p in P] == [4, 4, 4]
assert 4 + 4 + 4 == 12 == 7 + 5

# Solution 2: 1000 = 1001 - 1
assert 1001 == 7 * 143 == 7 * 11 * 13 and 1000 == 1001 - 1
for e, k in ((10, 3), (100, 33), (1000, 333)):
    assert e == 3 * k + 1 and k % 2 == 1 and 10 ** e == 1000 ** k * 10
    assert (10 ** e - (-10)) % 7 == 0          # acts like negative ten
assert 3 * -10 == -30 and 35 % 7 == 0 and -30 + 35 == 5
assert (sum(P) + 30) % 7 == 0

# Traps as spoken
assert P[0] % 7 == 4 == CHOICES[2]                                       # C: only the first power
assert 10 + 100 + 1000 == 1110 == 6 * 185 and 10 ** 1110 % 7 == 1 == CHOICES[0]   # A: exponents added
assert 10 ** 6 % 7 == 1 and 1 + 1 + 1 == 3 == CHOICES[1]                 # B: all exponents taken as multiples of six
assert 4 + 1 + 1 == 6 == CHOICES[4]                                      # E: only the last two taken as multiples of six

# Variant: 10^20 + 10^200 + 10^2000
assert 20 == 18 + 2 and 200 == 198 + 2 and 2000 == 1998 + 2
assert all(x % 6 == 0 for x in (18, 198, 1998))
assert [10 ** e % 7 for e in (20, 200, 2000)] == [2, 2, 2]
assert (10 ** 20 + 10 ** 200 + 10 ** 2000) % 7 == 6 == 2 + 2 + 2
print("answer 5 (D), variant 6: all checks pass")
