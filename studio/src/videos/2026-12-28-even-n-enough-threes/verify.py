"""Checks for 2026-12-28-even-n-enough-threes
(amc_practice_amc10_number_theory_template:c3-007). Run: python3 verify.py"""
import json
from itertools import combinations
from math import comb, factorial
from pathlib import Path


def legendre(p, n):
    """how many factors p are in n!"""
    e, q = 0, p
    while q <= n:
        e += n // q
        q *= p
    return e


def ladder(n, b):
    """divide by b again and again: (quotient, remainder) rows"""
    out = []
    while n:
        out.append((n // b, n % b))
        n //= b
    return out


def coins(n, values):
    """biggest coins first"""
    out = []
    for c in sorted(values, reverse=True):
        while n >= c:
            out.append(c)
            n -= c
    return out


# ---- the question: brute force with exact big integers ----
evens = range(2, 501, 2)
assert len(evens) == 250
good = [n for n in evens if factorial(n) % 3 ** (n // 2 - 1) == 0]
print('good n:', good, len(good))
choices = [6, 15, 16, 20, 21]
assert choices[4] == len(good) == 21

# ---- hook: n = 20 needs nine threes, has eight ----
assert 20 // 2 - 1 == 9 and 20 // 3 == 6 and 20 // 9 == 2 and legendre(3, 20) == 8
assert factorial(20) % 3 ** 9 != 0 and factorial(20) % 3 ** 8 == 0

# ---- Solution 1: test n - 2F <= 2, and n - 2F = sum of remainders ----
powers = [1, 3, 9, 27, 81, 243]
assert 3 ** 6 > 500
for n in range(1, 501):
    F = legendre(3, n)
    assert F == sum(n // q for q in powers[1:])
    assert n - 2 * F == sum(r for _, r in ladder(n, 3)) == len(coins(n, powers)) > 0
    assert max(coins(n, powers).count(c) for c in powers) <= 2
    if n % 2 == 0:
        assert (n - 2 * F) % 2 == 0
        assert (F >= n / 2 - 1) == (n - 2 * F <= 2) == (n - 2 * F == 2) == (n in good)
assert ladder(20, 3) == [(6, 2), (2, 0), (0, 2)]
assert ladder(18, 3) == [(6, 0), (2, 0), (0, 2)] and 18 in good and 20 not in good

same = [2 * p for p in powers]
assert same == [2, 6, 18, 54, 162, 486] and 2 * 3 ** 6 > 500
diff = [a + b for a, b in combinations(powers, 2)]
assert len(diff) == comb(6, 2) == 6 * 5 // 2 == 15
assert max(diff) == 243 + 81 == 324 <= 500 and all(d % 2 == 0 for d in diff)
assert sorted(same + diff) == good

# ---- Solution 2: coins ----
assert coins(20, powers) == [9, 9, 1, 1]
assert 9 // 3 == 3 and 9 // 9 == 1 and legendre(3, 9) == 4 == (9 - 1) // 2
assert all(legendre(3, c) == (c - 1) // 2 and c % 2 == 1 for c in powers)

# ---- traps ----
assert choices[0] == len(same)                                   # A: only two of the same coin
assert choices[1] == len(diff)                                   # B: only two different coins
assert choices[2] == len(same) + comb(5, 2) == 6 + 10            # C: 243 left out of the pairs
assert len([d for a, b in combinations(powers, 2) if 243 not in (a, b) for d in [a + b]]) == 10
assert choices[3] == len(good) - 1 and 2 in good and 3 ** 0 == 1  # D: missed n = 2

# ---- variant: 2^(n-1) divides n!, n from 1 to 1000 ----
pw2 = [2 ** k for k in range(10)]
assert pw2[-1] == 512 and 2 ** 10 > 1000
var = [n for n in range(1, 1001) if factorial(n) % 2 ** (n - 1) == 0]
print('variant n:', var, len(var))
assert var == pw2 and len(var) == 10
for n in range(1, 1001):
    c = coins(n, pw2)
    assert n - legendre(2, n) == len(c) == len(set(c)) >= 1
assert [8 // 2, 8 // 4, 8 // 8] == [4, 2, 1] and legendre(2, 8) == 7 == 8 - 1

# ---- script format ----
N = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(N['captions']) <= set(lines)
assert all(len(N['captions'].get(l, l)) <= 95 for l in lines)

print('all checks passed')
