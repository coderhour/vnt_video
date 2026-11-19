#!/usr/bin/env python3
"""Brute-force checks for 2026-11-19-coin-problems (AMC 10 Core Formula: coin problems / Chicken McNugget theorem).

Formula: coins a, b with gcd(a, b) = 1, any number of each (zero allowed):
  largest amount that can't be made = ab - a - b;  number of positive amounts that can't be made = (a-1)(b-1)/2.
Sources:
  proof / hook / check : own numbers, coins 5 and 7.
  Example 1            : bank amc_practice_amc10_number_theory_template:c1-564 (d2), cartons of 8 and 11 -> 69 (shown without choices).
  Example 2            : bank amc_practice_amc10_number_theory_template:c1-591 (d3), at least one 5 and one 12 -> 60 (C).
  Example 3            : bank amc_practice_amc10_number_theory_template:c1-596 (d4), a + b = 24, 60 gaps -> 119 (C).
  Traps / pro tip      : own numbers (4 and 6; 6, 9, 20).
"""
from math import gcd
from itertools import product


def makeable(n, coins, at_least_one=False):
    """Can n be paid with nonnegative (or, with at_least_one, positive) counts of each coin?"""
    if at_least_one:
        n -= sum(coins)
        if n < 0:
            return False
    ok = [False] * (n + 1)
    ok[0] = True
    for v in range(1, n + 1):
        ok[v] = any(v >= c and ok[v - c] for c in coins)
    return ok[n]


def gaps(coins, limit=2000, at_least_one=False):
    return [n for n in range(1, limit) if not makeable(n, coins, at_least_one)]


# --- the formula, checked for every coprime pair up to 20
for a in range(2, 21):
    for b in range(a + 1, 21):
        if gcd(a, b) != 1:
            continue
        g = gaps((a, b), limit=a * b + 1)
        assert max(g) == a * b - a - b, (a, b)
        assert len(g) == (a - 1) * (b - 1) // 2, (a, b)
        assert a * b - a - b == (a - 1) * (b - 1) - 1 == 2 * len(g) - 1      # Ex 3 shortcut
        # pairing used in the count proof: for 0 <= n <= F exactly one of n, F - n is makeable
        F = a * b - a - b
        for n in range(F + 1):
            assert makeable(n, (a, b)) != makeable(F - n, (a, b)), (a, b, n)
        # column proof: in column r (mod a) the first makeable amount is k*b with k in 0..a-1
        firsts = sorted(min(m for m in range(0, a * b) if m % a == r and makeable(m, (a, b))) for r in range(a))
        assert firsts == sorted(k * b for k in range(a)), (a, b)
print("formula: ab - a - b and (a-1)(b-1)/2 hold for every coprime pair up to 20")

# --- coins 5 and 7 (hook, says, check, proof)
g57 = gaps((5, 7), 100)
assert g57 == [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23], g57
assert 5 * 7 - 5 - 7 == 23 and (4 * 6) // 2 == 12
assert all(makeable(n, (5, 7)) for n in range(24, 200))
# proof grid: 5 columns (remainder mod 5), rows 0-4, 5-9, ..., 30-34; sevens open columns
cols = {k * 7: (k * 7) % 5 for k in range(5)}
assert cols == {0: 0, 7: 2, 14: 4, 21: 1, 28: 3}, cols
for start, col in cols.items():   # everything at/below the first green in its column is green, above it red
    colvals = [n for n in range(0, 35) if n % 5 == col]
    for n in colvals:
        assert makeable(n, (5, 7)) == (n >= start), (n, start)
assert 28 - 5 == 23
# column gap counts (column 0..4 by remainder): col0 0, col1 4 (1,6,11,16), col2 1 (2), col3 5 (3,8,13,18,23), col4 2 (4,9)
assert [len([n for n in g57 if n % 5 == r]) for r in range(5)] == [0, 4, 1, 5, 2]
# pairs (n, 23 - n) for n = 0..11: exactly one green each
pairs = [(n, 23 - n) for n in range(12)]
assert all(makeable(x, (5, 7)) != makeable(y, (5, 7)) for x, y in pairs)
# count proof, the "partner is always made" step: every gap n is 7k - 5j (1 <= k <= 4, j >= 1), and 23 - n = 7(4-k) + 5(j-1) >= 0 in both coefficients
assert 11 == 3 * 7 - 2 * 5 and 12 == 7 + 5 and 23 - 11 == 12
for n in g57:
    reps = [(k, j) for k in range(1, 5) for j in range(1, 40) if n == 7 * k - 5 * j]
    assert reps, n
    k, j = reps[0]
    assert 23 - n == 7 * (4 - k) + 5 * (j - 1) and 4 - k >= 0 and j - 1 >= 0, (n, k, j)
print("5 and 7: gaps", g57, "largest 23, count 12")

# --- Example 1: cartons of 8 and 11 (bank c1-564, correct index 2 = 69)
assert gcd(8, 11) == 1
assert 88 - 8 - 11 == 69 and max(gaps((8, 11), 300)) == 69
assert [69 - 11 * k for k in range(7)] == [69, 58, 47, 36, 25, 14, 3]
assert all((69 - 11 * k) % 8 for k in range(7))
assert 70 == 6 * 8 + 2 * 11
print("Ex1: 69")

# --- Example 2: at least one 5 and one 12 (bank c1-591, choices 43, 55, 60, 61, 72; correct index 2 = 60)
assert gcd(5, 12) == 1 and 60 - 5 - 12 == 43 and 43 + 17 == 60
g2 = gaps((5, 12), 400, at_least_one=True)
assert max(g2) == 60
assert [60 - 12 * k for k in range(1, 5)] == [48, 36, 24, 12] and all((60 - 12 * k) % 5 for k in range(1, 5))
assert 60 - 12 * 5 == 0            # five twelves leaves zero fives: not allowed
assert not makeable(43, (5, 12), True) and not makeable(55, (5, 12), True)   # true gaps, just not the largest
assert 61 == 5 * 5 + 3 * 12 and 72 == 12 * 5 + 1 * 12
assert 43 + 12 == 55               # "adds back only the twelve"
print("Ex2: 60")

# --- Example 3: a < b, a + b = 24, coprime, exactly 60 gaps (bank c1-596, choices 59, 107, 119, 120, 143; index 2 = 119)
sols = [(a, 24 - a) for a in range(2, 12) if gcd(a, 24 - a) == 1 and len(gaps((a, 24 - a), a * (24 - a) + 1)) == 60]
assert sols == [(11, 13)], sols
assert 10 + 12 == 22 and 10 * 12 == 120
assert [(x, 22 - x) for x in range(1, 12) if x * (22 - x) == 120] == [(10, 12)]
assert 11 * 13 == 143 and 143 - 11 - 13 == 119 and 2 * 60 - 1 == 119
assert 2 * 12 - 1 == 23            # shortcut checked on 5 and 7
assert 59 == 2 * 13 + 3 * 11 and 107 == 4 * 13 + 5 * 11
assert makeable(120, (11, 13)) and 120 == 5 * 13 + 5 * 11 and makeable(143, (11, 13))
print("Ex3: 119")

# --- Traps
assert gcd(4, 6) == 2 and 24 - 4 - 6 == 14 and 14 == 4 + 4 + 6
assert all(not makeable(n, (4, 6)) for n in range(1, 500, 2))   # every odd amount is impossible
# Pro tip: 6, 9, 20 -> 43 (columns of 6: firsts 0, 9, 20, 29, 40, 49)
g3 = gaps((6, 9, 20), 500)
assert max(g3) == 43, max(g3)
firsts = {r: min(m for m in range(0, 200) if m % 6 == r and makeable(m, (6, 9, 20))) for r in range(6)}
assert firsts == {0: 0, 1: 49, 2: 20, 3: 9, 4: 40, 5: 29}, firsts
assert 49 - 6 == 43
print("traps + pro tip ok: 4,6 -> 14 is makeable; 6,9,20 -> 43")
print("all checks passed")
