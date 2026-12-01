"""Checks for 2026-12-01-base-six-digit-sum-ten
(amc_practice_amc10_number_theory_template:c4-119). Run: python3 verify.py"""
from itertools import product
from math import comb


def digits(n, b):
    out = []
    while n:
        out.append(n % b)
        n //= b
    return out[::-1] or [0]


def ds(n, b):
    return sum(digits(n, b))


# ---- Main question: n < 6^4, base-6 digit sum 10, divisible by (ordinary) 10 ----
CHOICES = [21, 36, 73, 104, 146]
CORRECT_INDEX = 2
good = [n for n in range(1, 6**4) if ds(n, 6) == 10 and n % 10 == 0]
assert len(good) == 73 and CHOICES[CORRECT_INDEX] == 73

# Step A: 1, 6, 36, 216 are each (multiple of 5) + 1, so n = digit sum (mod 5)
for pv in (1, 6, 36, 216):
    assert pv % 5 == 1
assert all(n % 5 == ds(n, 6) % 5 for n in range(6**4))
allten = [n for n in range(1, 6**4) if ds(n, 6) == 10]
assert len(allten) == 146 and all(n % 5 == 0 for n in allten)

# Example on screen: 2341_6 = 565, multiple of 5, odd (last digit 1)
assert 2 * 216 + 3 * 36 + 4 * 6 + 1 == 565 and 565 % 5 == 0 and 565 % 2 == 1

# Step B: even <=> last base-6 digit even
assert all((n % 2 == 0) == (n % 6 % 2 == 0) for n in range(6**4))


# Step C/D: table method. pairs of digits 0..5 with sum t
def pairs(t, cap=5):
    return sum(1 for x, y in product(range(cap + 1), repeat=2) if x + y == t)


PAIRS = [pairs(t) for t in range(11)]
assert PAIRS == [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]


def triples(s, cap=5):
    return sum(1 for t in product(range(cap + 1), repeat=3) if sum(t) == s)


# fix first digit a = 0..5, the other two need sum s - a
assert [pairs(10 - a) for a in range(6)] == [1, 2, 3, 4, 5, 6] and triples(10) == 21
assert [pairs(8 - a) for a in range(6)] == [3, 4, 5, 6, 5, 4] and triples(8) == 27
assert [pairs(6 - a) for a in range(6)] == [5, 6, 5, 4, 3, 2] and triples(6) == 25
assert triples(10) + triples(8) + triples(6) == 73
# by last digit, matches brute force
for d0, s in ((0, 10), (2, 8), (4, 6)):
    assert sum(1 for n in good if n % 6 == d0) == triples(s)
assert not any(n % 6 in (1, 3, 5) for n in good)

# Solution 2: mirror d -> 5 - d, i.e. n -> 1295 - n (1295 = 5555_6)
assert digits(1295, 6) == [5, 5, 5, 5]
for n in allten:
    m = 1295 - n
    assert ds(m, 6) == 10 and (m % 2) != (n % 2) and m in allten
assert digits(1295 - 565, 6) == [3, 2, 1, 4]  # 2341 -> 3214
# stars and bars with caps
assert comb(13, 3) == 286 and comb(7, 3) == 35 and 4 * 35 == 140
assert 286 - 140 == 146 and 146 // 2 == 73
assert sum(1 for t in product(range(6), repeat=4) if sum(t) == 10) == 146
assert 12 > 10  # no two digits can be >= 6

# Traps
assert triples(10) == 21 == sum(1 for n in allten if n % 6 == 0)  # A: last digit 0 only (= multiples of six)
assert sum(1 for n in allten if n % 20 == 0) == 36             # B: that's multiples of twenty
assert 104 > 146 / 2                                           # D: more than half, impossible by mirror
assert len(allten) == 146                                      # E: forgets "even"

# ---- Variant: n < 4^4 = 256, base-4 digit sum 6, divisible by 6 -> 22 ----
var = [n for n in range(1, 4**4) if ds(n, 4) == 6 and n % 6 == 0]
assert len(var) == 22
assert all(pv % 3 == 1 for pv in (1, 4, 16, 64))
assert [pairs(6 - a, 3) for a in range(4)] == [1, 2, 3, 4] and triples(6, 3) == 10
assert [pairs(4 - a, 3) for a in range(4)] == [3, 4, 3, 2] and triples(4, 3) == 12
for d0, s in ((0, 6), (2, 4)):
    assert sum(1 for n in var if n % 4 == d0) == triples(s, 3)
allsix = [n for n in range(1, 4**4) if ds(n, 4) == 6]
assert len(allsix) == 44 and 44 // 2 == 22
assert all(ds(255 - n, 4) == 6 and (255 - n) % 2 != n % 2 for n in allsix)
print("all checks pass: answer 73 (C), variant 22")
