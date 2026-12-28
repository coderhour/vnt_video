"""Checks for 2026-12-28-five-picks-multiple-of-13 (amc_practice_amc10_mock_test_template:c2-150).

Question: how many 5-element subsets of {1..12} have a sum that is a multiple of 13?
Choices: A 39, B 44, C 55, D 60 (correct_index 3), E 99.
"""
import json
from itertools import combinations
from math import comb
from pathlib import Path

CHOICES = [39, 44, 55, 60, 99]


def piles(nums, k, m):
    out = [0] * m
    for s in combinations(nums, k):
        out[sum(s) % m] += 1
    return out


N, U = range(1, 13), range(13)

# ---- answer, asked ----
sums = [sum(s) for s in combinations(N, 5)]
assert len(sums) == 792 == comb(12, 5)
assert 792 % 13 != 0  # intro: never equal
assert min(sums) == 15 and max(sums) == 50
assert {s for s in sums if s % 13 == 0} == {26, 39}
assert piles(N, 5, 13)[0] == 60 == CHOICES[3]

# ---- solution 1: the shift ----
def shift(s, j=1):
    return frozenset((x + j) % 13 for x in s)

ex = frozenset({1, 2, 4, 7, 9})
assert sum(ex) == 23 and shift(ex) == {2, 3, 5, 8, 10} and sum(shift(ex)) == 28
rems = [sum(shift(ex, j)) % 13 for j in range(13)]
assert rems == [10, 2, 7, 12, 4, 9, 1, 6, 11, 3, 8, 0, 5]
assert shift(ex, 13) == ex and shift(ex, 11) == {0, 2, 5, 7, 12} and sum(shift(ex, 11)) == 26
for k in range(1, 13):
    assert sorted(j * k % 13 for j in range(13)) == list(range(13))  # never home early
    assert piles(U, k, 13) == [comb(13, k) // 13] * 13  # every pile ties
    for s in combinations(U, k):
        assert (sum(shift(s)) - sum(s) - k) % 13 == 0
assert comb(13, 5) == 1287 == 13 * 99

# ---- the climb ----
B = [piles(N, k, 13)[0] for k in range(6)]
assert B == [1, 0, 6, 16, 39, 60]
pairs = [s for s in combinations(N, 2) if sum(s) % 13 == 0]
assert pairs == [(i, 13 - i) for i in range(1, 7)]
assert comb(13, 3) == 286 == 13 * 22 and 22 - 6 == 16
assert comb(13, 4) == 715 == 13 * 55 and 55 - 16 == 39
assert 99 - 39 == 60
assert sum(1 for s in combinations(U, 5) if 0 in s and sum(s) % 13 == 0) == 39

# ---- solution 2: zero pile ahead / behind by one, all other piles equal ----
for k in range(6):
    p = piles(N, k, 13)
    assert len(set(p[1:])) == 1 and p[0] - p[1] == (-1) ** k
assert 793 == 13 * 61 and piles(N, 5, 13) == [60] + [61] * 12

# ---- wrong choices ----
four0 = [s for s in combinations(U, 4) if sum(s) % 13 == 0]
assert B[4] == CHOICES[0]
assert len(four0) == CHOICES[2]
assert 99 - len(four0) == CHOICES[1]
assert sum(0 in s for s in four0) == 16
assert piles(U, 5, 13)[0] == CHOICES[4]

# ---- thumb figure ----
assert sum({2, 3, 5, 7, 9}) == 26

# ---- variant: 4-element subsets of {1..10}, multiple of 11 ----
V = [piles(range(1, 11), k, 11) for k in range(5)]
assert [p[0] for p in V] == [1, 0, 5, 10, 20]
assert comb(11, 3) == 165 == 11 * 15 and comb(11, 4) == 330 == 11 * 30
assert {sum(s) for s in combinations(range(1, 11), 2) if sum(s) % 11 == 0} == {11}
assert comb(10, 4) == 210 and (210 - 1) // 11 == 19 and V[4] == [20] + [19] * 10

# ---- script shape ----
d = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in d["scenes"]) <= 58
print("all checks passed: answer 60 (D), variant 20")
