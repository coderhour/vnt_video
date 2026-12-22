"""Verify 2026-12-22-heads-tails-gap (amc_practice_amc10_counting_template:c5-124).
Ten fair coins; D = |heads - tails|; E[D] = 315/128 (choice C)."""
from fractions import Fraction as F
from itertools import product
from math import comb

def brute(n):
    tot = sum(abs(2 * sum(f) - n) for f in product((0, 1), repeat=n))
    return F(tot, 2 ** n)

# --- brute force over all 1024 flip strings
ans = brute(10)
assert ans == F(315, 128), ans
choices = [F(315, 256), F(63, 32), F(315, 128), F(5, 2), F(315, 64)]
assert choices.index(ans) == 2  # correct_index 2 = C

# --- hook: a 5-5 tie is the most likely result, yet under 1/4
row10 = [comb(10, k) for k in range(11)]
assert row10 == [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]
assert max(row10) == 252 and row10.index(252) == 5
assert F(252, 1024) < F(1, 4) and 4 * 252 == 1008 < 1024

# --- Solution 1: table, one side, double
assert sum(row10) == 1024
side = [(2 * k - 10) * comb(10, k) for k in range(6, 11)]
assert side == [420, 480, 270, 80, 10]
assert [2 * k - 10 for k in range(6, 11)] == [2, 4, 6, 8, 10]
assert sum(side) == 1260 and 2 * sum(side) == 2520
assert F(2520, 1024) == F(315, 128) and 2520 // 8 == 315 and 1024 // 8 == 128
assert abs(2 * 4 - 10) == abs(2 * 6 - 10) == 2  # symmetry example
assert F(315, 128) < F(5, 2)  # "just under two and a half"
# question-restating example: 6 heads 4 tails -> gap 2
assert 6 - 4 == 2

# --- Solution 2: the gap grows on average only at ties
# if gap d>=1: next flip -> d+1 or d-1, average d. If gap 0 -> 1.
for d in range(1, 10):
    assert F(d + 1 + d - 1, 2) == d
def ties_sum(n):
    # E|S_n| = sum_{j=0}^{n-1} P(S_j = 0); only even j can tie
    return sum(F(comb(j, j // 2), 2 ** j) for j in range(0, n, 2))
assert ties_sum(10) == ans
tie = [F(comb(2 * m, m), 4 ** m) for m in range(5)]
assert tie == [1, F(2, 4), F(6, 16), F(20, 64), F(70, 256)]
assert [t * 256 for t in tie] == [256, 128, 96, 80, 70]
assert sum(t * 256 for t in tie) == 630 and F(630, 256) == F(315, 128)
assert [comb(2 * m, m) for m in range(6)] == [1, 2, 6, 20, 70, 252]  # Pascal middles
# exact expected-gap recursion by flip, to be safe
from collections import Counter
dist = Counter({0: F(1)})
eg = []
for _ in range(10):
    nd = Counter()
    for s, p in dist.items():
        nd[s + 1] += p / 2; nd[s - 1] += p / 2
    dist = nd
    eg.append(sum(abs(s) * p for s, p in dist.items()))
assert eg[-1] == ans
for n in range(1, 11):
    assert eg[n - 1] == ties_sum(n) == brute(n)

# --- traps (totals over 1024)
assert [c * 1024 for c in choices] == [1260, 2016, 2520, 2560, 5040]
# A: half; |H-5| average = half of D; or one side not doubled
assert choices[0] == ans / 2
assert sum(F(comb(10, k) * abs(k - 5), 1024) for k in range(11)) == choices[0]
assert F(1260, 1024) == choices[0]
# E: doubled twice
assert choices[4] == 2 * ans == F(4 * 1260, 1024)
# D: 2560, forty too many
assert 2560 - 2520 == 40
# B: 2016, not ours
assert 2016 != 2520

# --- Variant: eight coins -> 35/16
v = brute(8)
assert v == F(35, 16)
assert ties_sum(8) == v
vt = [F(1), F(2, 4), F(6, 16), F(20, 64)]
assert [t * 64 for t in vt] == [64, 32, 24, 20] and sum(t * 64 for t in vt) == 140
assert F(140, 64) == F(35, 16)
row8 = [comb(8, k) for k in range(9)]
assert 2 * sum((2 * k - 8) * row8[k] for k in range(5, 9)) == 560 and F(560, 256) == v
# variant answer differs from the main answer and is not a main choice
assert v not in choices
print("all checks pass: E[D] =", ans, "variant (8 coins) =", v)
