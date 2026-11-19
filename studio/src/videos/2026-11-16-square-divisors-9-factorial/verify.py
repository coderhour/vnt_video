"""Verify 2026-11-16-square-divisors-9-factorial (amc_practice_amc8_number_theory_template:c1-197).
How many positive divisors of 9! = 1*2*...*9 are perfect squares?  Choices 8, 10, 12, 16, 30; answer 12 (C)."""
from math import isqrt, prod
from collections import Counter

def factor(n):
    c, p = Counter(), 2
    while p * p <= n:
        while n % p == 0:
            c[p] += 1; n //= p
        p += 1
    if n > 1: c[n] += 1
    return c

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def is_sq(d): return isqrt(d) ** 2 == d

CHOICES = [8, 10, 12, 16, 30]
F9 = prod(range(1, 10))
assert F9 == 362880

# brute force answer
sq = [d for d in divisors(F9) if is_sq(d)]
assert len(sq) == 12 and CHOICES.index(12) == 2, sq
print("answer: 12 square divisors (choice C):", sq)

# hook: 9! has 160 divisors = 8*5*2*2
assert len(divisors(F9)) == 160 == 8 * 5 * 2 * 2

# Solution 1: prime counts, number by number
twos = {n: factor(n)[2] for n in range(2, 10) if factor(n)[2]}
threes = {n: factor(n)[3] for n in range(2, 10) if factor(n)[3]}
assert twos == {2: 1, 4: 2, 6: 1, 8: 3} and sum(twos.values()) == 7
assert threes == {3: 1, 6: 1, 9: 2} and sum(threes.values()) == 4
assert factor(F9) == {2: 7, 3: 4, 5: 1, 7: 1}
assert 2**7 * 3**4 * 5 * 7 == F9
# 6*6 = 2*3*2*3: two twos, two threes
assert factor(36) == {2: 2, 3: 2}
# even choices: twos 0,2,4,6 ; threes 0,2,4 ; fives/sevens 0
ev = lambda e: [k for k in range(e + 1) if k % 2 == 0]
assert ev(7) == [0, 2, 4, 6] and ev(4) == [0, 2, 4] and ev(1) == [0]
assert 4 * 3 * 1 * 1 == 12
# the table: rows times 9
table = [[2**a * 3**b for a in (0, 2, 4, 6)] for b in (0, 2, 4)]
assert table == [[1, 4, 16, 64], [9, 36, 144, 576], [81, 324, 1296, 5184]]
assert sorted(sum(table, [])) == sq
for row_above, row in zip(table, table[1:]):
    assert all(y == 9 * x for x, y in zip(row_above, row))

# Solution 2: square roots k with k*k | 9!  are exactly the divisors of 72 = 8 * 9
assert 2**3 == 8 and 3**2 == 9 and 8 * 9 == 72
assert 2 * 3 <= 7 < 2 * 4 and 2 * 2 <= 4 < 2 * 3   # three twos ok, four too many; two threes ok, three too many
roots = [k for k in range(1, isqrt(F9) + 1) if F9 % (k * k) == 0]
assert roots == divisors(72) == [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72]
pairs = [(a, 72 // a) for a in divisors(72) if a * a < 72]
assert pairs == [(1, 72), (2, 36), (3, 24), (4, 18), (6, 12), (8, 9)]
assert 72 * 72 == 5184 == max(sq) and 36 * 36 == 1296

# Traps
# A 8: forget 9 = 3*3 -> three threes -> 0 or 2 -> 4*2
assert len(ev(3)) == 2 and 4 * 2 == 8
# D 16: allow 0,2,4,6 threes -> 4*4 ; but only four threes
assert 4 * 4 == 16 and 3**6 > 0 and F9 % 3**6 != 0
# B 10: missing two of the twelve (e.g. the two biggest, 1296 and 5184)
assert len(sq) - 2 == 10 and sorted(sq)[-2:] == [1296, 5184]
# E 30: more than all 12 that exist
assert 30 > len(sq)

# Variant: 10! -> 2^8 3^4 5^2 7 -> 5*3*2*1 = 30
F10 = F9 * 10
assert factor(10) == {2: 1, 5: 1}
assert factor(F10) == {2: 8, 3: 4, 5: 2, 7: 1}
assert ev(8) == [0, 2, 4, 6, 8] and ev(2) == [0, 2]
v = sum(1 for d in divisors(F10) if is_sq(d))
assert v == 5 * 3 * 2 * 1 == 30
print("variant (10!): 30 square divisors")
print("all checks pass")
