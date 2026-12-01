"""Checks for 2026-12-01-gcd-sum-5184 (amc_practice_amc10_number_theory_template:c2-031).
Sum of gcd(a, b) over ordered pairs of positive integers with ab = 5184 = 2^6 * 3^4. Answer 374 (choice C)."""
from math import gcd
from fractions import Fraction

N = 5184
assert N == 2**6 * 3**4
pairs = [(a, N // a) for a in range(1, N + 1) if N % a == 0]
assert len(pairs) == 35 == 7 * 5
total = sum(gcd(a, b) for a, b in pairs)
assert total == 374

choices = [39, 223, 374, 748, 1296]
assert choices.index(total) == 2  # bank correct_index

# Hook: over 500 or under? -> under
assert total < 500

# Intro / asked examples
assert 64 * 81 == N and gcd(64, 81) == 1
assert gcd(12, 18) == 6

# Solution 1: counting choices; example 48, 108
assert 48 * 108 == N
assert 48 == 2**4 * 3**1 and 108 == 2**2 * 3**3
assert gcd(48, 108) == 12 == 2**min(4, 2) * 3**min(1, 3)

# twos row labels and threes column labels
twos = [2**min(i, 6 - i) for i in range(7)]
threes = [3**min(j, 4 - j) for j in range(5)]
assert twos == [1, 2, 4, 8, 4, 2, 1] and sum(twos) == 22
assert threes == [1, 3, 9, 3, 1] and sum(threes) == 17
# zero twos & six, one & five, two & four, three & three
assert [2**min(i, 6 - i) for i in (0, 1, 2, 3)] == [1, 2, 4, 8]

# The grid: cell (i, j) is the pair a = 2^i 3^j, and its gcd = twos[i] * threes[j]
grid = [[twos[i] * threes[j] for j in range(5)] for i in range(7)]
for i in range(7):
    for j in range(5):
        a = 2**i * 3**j
        assert gcd(a, N // a) == grid[i][j]
# example sits in row i=4 (label 4), column j=1 (label 3)
assert grid[4][1] == 12 and twos[4] == 4 and threes[1] == 3
row_sums = [sum(r) for r in grid]
assert row_sums == [17, 34, 68, 136, 68, 34, 17]
assert sum(row_sums) == 374
assert 1 + 3 + 9 + 3 + 1 == 17

# Solution 2: product of two sums; expanding brackets gives each cell once
assert 17 * (1 + 2 + 4 + 8 + 4 + 2 + 1) == 17 * 22 == 374
assert sorted(t * h for t in twos for h in threes) == sorted(c for r in grid for c in r)

# Traps
assert 22 + 17 == 39                      # A: added the sums
unordered = sum(gcd(a, b) for a, b in pairs if a <= b)
assert unordered == 223                   # B: each unordered pair once
assert (374 - 72) // 2 == 151 and 151 + 72 == 223 and gcd(72, 72) == 72 and 72 * 72 == N
assert 2 * 374 == 748                     # D: every ordered pair twice
assert max(row_sums) == 136 and 7 * 136 == 952 < 1000 < 1296   # E: too big

# Variant: ab = 900 = 2^2 3^2 5^2 -> (1+2+1)(1+3+1)(1+5+1) = 4*5*7 = 140
M = 900
assert M == 2**2 * 3**2 * 5**2
vp = [(a, M // a) for a in range(1, M + 1) if M % a == 0]
assert len(vp) == 27
vt = sum(gcd(a, b) for a, b in vp)
assert 1 + 2 + 1 == 4 and 1 + 3 + 1 == 5 and 1 + 5 + 1 == 7
assert vt == 4 * 5 * 7 == 140

# Recap rule: for any N, sum over ab = N of gcd = product over primes of the small sums
def small_sum(p, e):
    return sum(p**min(k, e - k) for k in range(e + 1))
def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f
for n in range(1, 3000):
    brute = sum(gcd(a, n // a) for a in range(1, n + 1) if n % a == 0)
    prod = 1
    for p, e in factor(n).items():
        prod *= small_sum(p, e)
    assert brute == prod, n

print("all checks pass: answer 374 (C); variant 140")
