"""Verify every number in the three-numbers-sum-multiple-of-3 explainer (run: python3 verify.py).
Question amc_practice_amc8_mixed_template:c1-496: how many ways to choose 3 different numbers
from 1 to 12 so that their sum is a multiple of 3 (order doesn't matter)?"""
from itertools import combinations, product
from collections import Counter


def good(pool):
    return [c for c in combinations(pool, 3) if sum(c) % 3 == 0]


# --- Answer (brute force) ---
pool = range(1, 13)
choices = [12, 64, 73, 76, 88]
correct_index = 3
assert len(good(pool)) == 76 == choices[correct_index]          # choice D

# --- Asked: the example pick ---
assert 1 + 5 + 9 == 15 and 15 % 3 == 0

# --- Solution 1: remainder groups ---
groups = {r: [k for k in pool if k % 3 == r] for r in range(3)}
assert groups == {0: [3, 6, 9, 12], 1: [1, 4, 7, 10], 2: [2, 5, 8, 11]}
# only remainders matter: 1, 5, 9 have remainders 1, 2, 0 -> 3
assert [k % 3 for k in (1, 5, 9)] == [1, 2, 0] and 1 + 2 + 0 == 3
for c in combinations(pool, 3):                                   # sum's remainder = remainders' sum's remainder
    assert sum(c) % 3 == sum(k % 3 for k in c) % 3
# patterns: three same and all different work
assert 0 + 0 + 0 == 0 and 1 + 1 + 1 == 3 and 2 + 2 + 2 == 6 and 0 + 1 + 2 == 3
# two same, one different never works; example 1, 1, 2 -> 4
assert 1 + 1 + 2 == 4 and 4 % 3 != 0
for a in range(3):
    for b in range(3):
        if a != b:
            assert (2 * a + b) % 3 != 0
            # "change one of three-same, the sum moves by 1 or 2"
            assert abs(b - a) in (1, 2) and (3 * a) % 3 == 0
# every pattern is one of: all same / all different / two same + one different
pat = Counter(len(set(k % 3 for k in c)) for c in combinations(pool, 3))
assert sum(pat.values()) == 220
# all from one group: 3 of 4 = leave one out = 4 ways; three groups -> 12
assert all(len(list(combinations(g, 3))) == 4 for g in groups.values())
same = 3 * 4
assert same == 12 == sum(1 for c in good(pool) if len(set(k % 3 for k in c)) == 1)
# one from each group: 4 x 4 x 4 = 64
each = 4 * 4 * 4
assert each == 64 == sum(1 for c in good(pool) if len(set(k % 3 for k in c)) == 3)
assert same + each == 76

# --- Solution 2: all picks minus bad picks ---
assert 12 * 11 * 10 == 1320 and 3 * 2 * 1 == 6 and 1320 // 6 == 220
assert len(list(combinations(pool, 3))) == 220
assert 3 * 2 == 6                                                  # group for the pair, group for the single
assert 4 * 3 // 2 == 6 == len(list(combinations(range(4), 2)))     # pairs inside a group of four
bad = 6 * 6 * 4
assert bad == 144 == pat[2]
assert 220 - 144 == 76

# --- Traps ---
assert 220 / 3 > 73 and 220 // 3 == 73                             # C: one third of all picks
assert each == 64                                                  # B: one from each only
assert same == 12                                                  # A: all same only
assert 64 + 12 + 12 == 88                                          # E: all-same picks added twice
dist = Counter(sum(c) % 3 for c in combinations(pool, 3))
assert dist[0] == 76 and dist[0] != 220 / 3                        # not an even three-way split

# --- Variant: 1 to 10 ---
vpool = range(1, 11)
vg = {r: [k for k in vpool if k % 3 == r] for r in range(3)}
assert vg == {0: [3, 6, 9], 1: [1, 4, 7, 10], 2: [2, 5, 8]}
assert [len(list(combinations(vg[r], 3))) for r in range(3)] == [1, 4, 1]
assert 1 + 4 + 1 == 6
assert 3 * 4 * 3 == 36
assert 6 + 36 == 42 == len(good(vpool))

print("all checks pass: answer 76 (D), variant 42")
