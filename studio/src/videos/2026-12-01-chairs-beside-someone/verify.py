"""Checks for 2026-12-01-chairs-beside-someone (amc_practice_amc10_counting_template:c5-067).

15 chairs in a row, choose 6 so every empty chair is next to a chosen chair. Answer 65 (choice C, index 2).
Variant: 10 chairs, choose 4: answer 13.
"""
from itertools import combinations, product
from math import comb


def good(n, chosen):
    s = set(chosen)
    return all(i in s or (i - 1) in s or (i + 1) in s for i in range(n))


def brute(n, k, end_cap=1):
    if end_cap == 1:
        return sum(good(n, c) for c in combinations(range(n), k))
    # trap model: end blocks may also hold 2 (interior cap 2)
    return sum(1 for g in product(range(3), repeat=k + 1) if sum(g) == n - k)


# --- main question: brute force ---
N, K = 15, 6
assert brute(N, K) == 65
choices = [5, 35, 65, 95, 266]
assert choices.index(65) == 2  # correct_index 2

# --- block view: ends hold 0 or 1 empty chair, the 5 inside gaps hold 0, 1 or 2 ---
def by_ends(n, k):
    out = {}
    for g in product(range(3), repeat=k + 1):
        if g[0] > 1 or g[-1] > 1 or sum(g) != n - k:
            continue
        s = g[0] + g[-1]
        out[s] = out.get(s, 0) + 1
    return out

cases = by_ends(N, K)
assert cases == {0: 5, 1: 30, 2: 30}, cases
assert sum(cases.values()) == brute(N, K)

# Solution 1 (casework, gap types inside): gaps of size 2/1/0 counted as (a, b, c)
from math import factorial
def arr(a, b, c):
    return factorial(a + b + c) // (factorial(a) * factorial(b) * factorial(c))
# both ends chosen: inside holds 9 = 2+2+2+2+1 -> where does the 1 go: 5
assert arr(4, 1, 0) == 5
# one end empty (2 ways): inside holds 8 = 2,2,2,2,0 (5) or 2,2,2,1,1 (10) -> 15 each, 30
assert arr(4, 0, 1) == 5 and arr(3, 2, 0) == 10 and 2 * (5 + 10) == 30
# both ends empty: inside holds 7 = 2,2,2,1,0 (20) or 2,2,1,1,1 (10) -> 30
assert arr(3, 1, 1) == 20 and arr(2, 3, 0) == 10 and 20 + 10 == 30
assert 5 + 30 + 30 == 65

# 18 chairs (hook): exactly ONE way, and the "full" pattern has 12 empty chairs
assert brute(18, 6) == 1
assert 1 + 2 * 5 + 1 == 12 and 12 + 6 == 18
# Solution 2: start full (18 chairs), remove 3 empty chairs from the 7 blocks.
# Ends can lose at most 1, inside blocks at most 2.
assert 18 - 15 == 3
removals = [r for r in product(range(4), repeat=7) if sum(r) == 3]
assert len(removals) == comb(9, 3) == 84  # stars and bars: 3 stars, 6 bars
bad_end = [r for r in removals if r[0] >= 2 or r[-1] >= 2]
bad_in = [r for r in removals if any(x == 3 for x in r[1:-1])]
assert len(bad_end) == 2 * 7 == 14      # an end loses 2 (7 places for the 3rd) or 3 (counted in the 7)
assert len([r for r in removals if r[0] >= 2]) == 7
assert len(bad_in) == 5
assert not set(bad_end) & set(bad_in)
ok = [r for r in removals if r[0] <= 1 and r[-1] <= 1 and max(r[1:-1]) <= 2]
assert len(ok) == 84 - 14 - 5 == 65

# --- traps ---
assert cases[0] == 5                      # A: both end chairs chosen only
assert cases[0] + cases[1] == 35          # B: forget the both-ends-empty case
assert cases[0] + cases[1] + 2 * cases[2] == 95  # D: double the both-ends case too
assert brute(N, K, end_cap=2) == 266      # E: two empty chairs allowed at an end

# --- variant: 10 chairs, choose 4 ---
assert brute(10, 4) == 13
vc = by_ends(10, 4)
assert vc == {0: 1, 1: 6, 2: 6}, vc
# full pattern: 4 chosen + 1 + 2*3 + 1 = 12 chairs; remove 2 from 5 blocks
assert 4 + 1 + 2 * 3 + 1 == 12 and 12 - 10 == 2
assert comb(6, 2) == 15 and 15 - 2 == 13
assert brute(12, 4) == 1
print("all checks pass: 65 (C), variant 13")
