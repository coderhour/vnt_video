"""Verify 2026-11-18-median-after-adding (amc_practice_amc8_mixed_template:c1-209).

Seven positive whole numbers, median 10, mean 12. Add two 3s; new median 9.
Smallest possible largest number of the original list?  Choices 14 15 16 17 18, correct_index 2 (16).
"""
from fractions import Fraction as F
from math import ceil

CHOICES = [14, 15, 16, 17, 18]
CORRECT_INDEX = 2


def lists(n, median, total, lo=1):
    """All sorted n-lists (n odd) of whole numbers >= lo with the given middle value and total."""
    m = n // 2
    out = []

    def front(k, prev, acc):
        if k == m:
            yield acc
            return
        for v in range(prev, median + 1):
            yield from front(k + 1, v, acc + [v])

    for f in front(0, lo, []):
        rest = total - sum(f) - median
        if rest < 0:
            continue
        for b in back_all(n - m - 1, median, rest):
            out.append(tuple(f + [median] + b))
    return out


def back_all(k, lo, rem):
    """Sorted k-lists, each >= lo, summing to rem."""
    if k == 0:
        return [[]] if rem == 0 else []
    if k == 1:
        return [[rem]] if rem >= lo else []
    res = []
    for v in range(lo, rem // k + 1):
        for t in back_all(k - 1, v, rem - v):
            res.append([v] + t)
    return res


def median_odd(xs):
    s = sorted(xs)
    return s[len(s) // 2]


# ---- main question: brute force ----
all7 = lists(7, 10, 84)
good = [L for L in all7 if median_odd(list(L) + [3, 3]) == 9]
best = min(max(L) for L in good)
assert best == 16 == CHOICES[CORRECT_INDEX], best
example = (9, 9, 9, 10, 15, 16, 16)
assert example in good and max(example) == 16
print("answer:", best, "e.g.", example, "->", sorted(example + (3, 3)))
# every valid list has old third number = 9 (the middle moved)
assert all(L[2] == 9 for L in good)

# ---- solution 1 numbers ----
assert 7 * 12 == 84
assert 9 + 9 + 9 + 10 == 37
assert 84 - 37 == 47
assert F(47, 3) == 15 + F(2, 3)
assert ceil(F(47, 3)) == 16 and 15 + 16 + 16 == 47
assert sum(example) == 84 and sorted(example)[3] == 10
assert sorted(example + (3, 3))[4] == 9

# ---- solution 2 (deal blocks) ----
towers = [10, 10, 10]
assert 37 + sum(towers) == 67 and 84 - 67 == 17
blocks = 17
for r in range(5):
    for i in range(3):
        towers[i] += 1
        blocks -= 1
assert towers == [15, 15, 15] and 5 * 3 == 15 and 37 + 45 == 82 and blocks == 2
for _ in range(2):
    i = towers.index(min(towers))
    towers[i] += 1
assert sorted(towers) == [15, 16, 16] and max(towers) == 16
# round-robin to the shortest is optimal: matches brute force min of max(back three) sum 47, each >= 10
assert min(max(t) for t in back_all(3, 10, 47)) == 16

# ---- traps ----
# B 15: rounding 15 2/3 down; with 15 on top, max total = 37 + 3*15 = 82 < 84
assert int(F(47, 3)) == 15 and 37 + 3 * 15 == 82 and 84 - 82 == 2
assert not any(max(L) <= 15 for L in good)
# A 14: subtracting the two 3s from the old total: 84 - 37 - 6 = 41, 41/3 = 13 2/3 -> 14
assert 84 - 37 - 6 == 41 and F(41, 3) == 13 + F(2, 3) and ceil(F(41, 3)) == 14 == CHOICES[0]
# D 17: first two strictly below 9 (each at most 8): 8+8+9+10 = 35, 84-35 = 49, 49/3 = 16 1/3 -> 17
assert 8 + 8 + 9 + 10 == 35 and 84 - 35 == 49 and F(49, 3) == 16 + F(1, 3) and ceil(F(49, 3)) == 17 == CHOICES[3]
d_lists = [L for L in good if L[0] < 9 and L[1] < 9]
assert min(max(L) for L in d_lists) == 17
# E 18: all seven different: front at most 7,8,9,10 = 34, back needs 50, distinct each > 10
assert 7 + 8 + 9 + 10 == 34 and 84 - 34 == 50
assert 15 + 16 + 17 == 48 < 50
distinct = [L for L in good if len(set(L)) == 7]
assert min(max(L) for L in distinct) == 18 == CHOICES[4]
print("distinct example:", min(distinct, key=max))

# ---- variant: median 8, mean 11, add two 25s, new median 9 ----
allv = lists(7, 8, 77)
goodv = [L for L in allv if median_odd(list(L) + [25, 25]) == 9]
bestv = min(max(L) for L in goodv)
assert bestv == 18, bestv
assert all(L[4] == 9 for L in goodv)  # the middle moved UP: old fifth number is 9
assert 7 * 11 == 77 and 4 * 8 == 32 and 32 + 9 == 41 and 77 - 41 == 36 and 36 // 2 == 18
ex_v = (8, 8, 8, 8, 9, 18, 18)
assert ex_v in goodv and sorted(ex_v + (25, 25))[4] == 9
print("variant answer:", bestv, "e.g.", ex_v)
print("all checks pass")
