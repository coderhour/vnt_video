"""Verify 2026-11-16-divisor-product-n6 (amc_practice_amc8_mock_test_template:c2-180).
Smallest n > 1 whose divisors multiply to n^6. Choices 36, 48, 60, 72, 96; correct_index 2 (60)."""
from math import prod

def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def prod_is_power(n, k):
    return prod(divs(n)) == n ** k

CHOICES = [36, 48, 60, 72, 96]
CORRECT_INDEX = 2

# Answer by brute force
ans = next(n for n in range(2, 10**5) if prod_is_power(n, 6))
assert ans == 60 and CHOICES[CORRECT_INDEX] == ans, ans
# Nothing below 60 has 12 divisors
assert all(len(divs(n)) != 12 for n in range(1, 60))

# asked: divisors of 10, product 100 = 10^2 (not 10^6); n = 1 is excluded because 1 = 1^6
assert divs(10) == [1, 2, 5, 10] and prod(divs(10)) == 100 == 10 ** 2
assert prod(divs(1)) == 1 == 1 ** 6

# Solution 1: pairing on 12
assert divs(12) == [1, 2, 3, 4, 6, 12]
assert [(d, 12 // d) for d in divs(12)[:3]] == [(1, 12), (2, 6), (3, 4)]
assert prod(divs(12)) == 12 ** 3
# general rule: product^2 = n^(d(n)) for all n (pairing, squares included)
for n in range(1, 3000):
    assert prod(divs(n)) ** 2 == n ** len(divs(n))
# product = n^6  <=>  12 divisors (n > 1)
for n in range(2, 3000):
    assert prod_is_power(n, 6) == (len(divs(n)) == 12)
# six divisors gives only three pairs (e.g. 12 -> 12^3)
# checking the choices in order
assert divs(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36]               # 9
assert divs(48) == [1, 2, 3, 4, 6, 8, 12, 16, 24, 48]           # 10
assert divs(60) == [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60]   # 12
assert prod(divs(60)) == 60 ** 6

# Solution 2: divisor-count recipe and the four splits of 12
assert 60 == 2 * 2 * 3 * 5 and 3 * 2 * 2 == 12
def ndiv_from_exps(exps):
    return prod(e + 1 for e in exps)
splits = {(11,): 2 ** 11, (5, 1): 2 ** 5 * 3, (3, 2): 2 ** 3 * 3 ** 2, (2, 1, 1): 2 ** 2 * 3 * 5}
assert list(splits.values()) == [2048, 96, 72, 60]
assert 32 * 3 == 96 and 8 * 9 == 72 and 4 * 3 * 5 == 60
for exps, n in splits.items():
    assert ndiv_from_exps(exps) == 12 == len(divs(n))
# biggest power on the smallest prime is smallest for each shape (check the other orders)
assert 3 ** 3 * 2 ** 2 == 108 > 72
assert 3 ** 5 * 2 > 96 and 3 ** 3 * 2 ** 2 > 72 and 2 * 3 ** 2 * 5 > 60 and 2 * 3 * 5 ** 2 > 60

# Traps
assert prod_is_power(72, 6) and len(divs(72)) == 12             # D works, not smallest
assert prod_is_power(96, 6) and len(divs(96)) == 12             # E works, not smallest
assert len(divs(48)) == 10 and prod(divs(48)) == 48 ** 5        # B: five pairs
assert len(divs(36)) == 9 and prod(divs(36)) == 36 ** 4 * 6     # A: four pairs + lone 6
assert prod(divs(36)) != 36 ** 6
for n in (36, 48):
    assert not prod_is_power(n, 6)

# Variant: smallest n > 1 with product of divisors = n^4 -> 8 divisors -> 24
v = next(n for n in range(2, 10**4) if prod_is_power(n, 4))
assert v == 24
assert [2 ** 7, 2 ** 3 * 3, 2 * 3 * 5] == [128, 24, 30]
assert len(divs(24)) == 8 and [(d, 24 // d) for d in divs(24)[:4]] == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert all(len(divs(n)) != 8 for n in range(1, 24))

print("answer", ans, "choice", "ABCDE"[CORRECT_INDEX], "| variant", v, "| all checks pass")
