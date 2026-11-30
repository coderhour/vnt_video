"""Verify c1-234: a number with exactly 6 divisors summing to 124. Run: python3 verify.py"""

def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]

def is_prime(n):
    return n > 1 and all(n % k for k in range(2, int(n ** 0.5) + 1))

choices = [45, 48, 75, 92, 98]
correct_index = 2

# Brute force: every n with 6 divisors summing to 124 (sigma(n) >= n + 1, so n <= 123)
sols = [n for n in range(1, 124) if len(divs(n)) == 6 and sum(divs(n)) == 124]
assert sols == [75], sols
assert choices[correct_index] == 75

# Question scene: example 12 = 2*2*3, grid rows 1,2,4 cols 1,3
assert divs(12) == [1, 2, 3, 4, 6, 12]
grid = sorted(r * c for r in (1, 2, 4) for c in (1, 3))
assert grid == divs(12) and len(grid) == 3 * 2 == 6
# "A third prime would already make eight cells": 2*3*5 = 30 has 8 divisors (min with 3 primes)
assert len(divs(30)) == 8 == 2 * 2 * 2
# Six divisors <=> p^5 or p^2 q (check all n < 5000)
for n in range(2, 5000):
    if len(divs(n)) == 6:
        ps = [p for p in range(2, n + 1) if n % p == 0 and is_prime(p)]
        if len(ps) == 1:
            assert n == ps[0] ** 5
        else:
            assert len(ps) == 2 and any(n == p * p * q for p in ps for q in ps if p != q), n

# Strip: 2^5 divisors 1,2,4,8,16,32 sum 63; 3^5 = 243 > 124
assert divs(32) == [1, 2, 4, 8, 16, 32] and sum(divs(32)) == 63
assert 3 ** 5 == 243 > 124
# Grid sum formula, check on 12: 7 * 4 = 28
assert (1 + 2 + 4) * (1 + 3) == 28 == sum(divs(12))
for p in range(2, 60):
    for q in range(2, 60):
        if is_prime(p) and is_prime(q) and p != q:
            n = p * p * q
            assert sum(divs(n)) == (1 + p + p * p) * (1 + q)
            assert (p * p + p) % 2 == 0 and (1 + p + p * p) % 2 == 1
# 124 = 2*2*31, odd factors 1 and 31
assert 2 * 2 * 31 == 124
assert [d for d in divs(124) if d % 2] == [1, 31]
assert 1 + 2 + 4 == 7 > 1  # 1 + p + p^2 >= 7, so 1 is too small
assert 31 - 1 == 30 == 5 * 5 + 5 == 5 * 6
assert [p for p in range(2, 31) if p * p + p == 30] == [5]
assert 124 // 31 == 4 and 124 % 31 == 0 and 4 - 1 == 3 and is_prime(3)
assert 5 * 5 * 3 == 75

# Solution 2: 48 = 2^4 * 3: 5 rows x 2 cols = 10 divisors
assert 2 ** 4 * 3 == 48 and len(divs(48)) == 10 == 5 * 2
for n, t in [(45, 78), (92, 168), (98, 171)]:
    assert len(divs(n)) == 6 and sum(divs(n)) == t, n
assert divs(75) == [1, 3, 5, 15, 25, 75] and sum(divs(75)) == 124

# Traps
assert divs(48) == [1, 2, 3, 4, 6, 8, 12, 16, 24, 48] and sum(divs(48)) == 124  # sum matches, 10 divisors
assert 3 * 3 * 5 == 45 and (1 + 3 + 9) * (1 + 5) == 13 * 6 == 78   # squared the wrong prime
assert 92 // 2 == 46 and 92 + 46 == 138 > 124
assert 98 // 2 == 49 and 98 + 49 == 147 > 124

# Variant: 6 divisors summing to 84 -> 44
vs = [n for n in range(1, 84) if len(divs(n)) == 6 and sum(divs(n)) == 84]
assert vs == [44], vs
assert 63 < 84 < 243
assert 2 * 2 * 3 * 7 == 84
assert [d for d in divs(84) if d % 2] == [1, 3, 7, 21]
vals = [1 + p + p * p for p in (2, 3, 5)]
assert vals == [7, 13, 31]
odd84 = [1, 3, 7, 21]
assert [p for p in range(2, 84) if is_prime(p) and 1 + p + p * p in odd84] == [2]
assert 84 // 7 == 12 and 12 - 1 == 11 and is_prime(11)
assert 2 * 2 * 11 == 44 and divs(44) == [1, 2, 4, 11, 22, 44] and sum(divs(44)) == 84
assert 44 not in choices

print("all checks pass: answer 75 (index 2), variant 44")
