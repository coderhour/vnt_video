"""Verify 2026-11-19-five-scores-mean-7 (amc_practice_amc8_mock_test_template:c2-631).

Five friends each scored a different whole number of points from 1 to 12. The mean is 7 and the
median is 8. How many different sets of five scores are possible?
Choices: 10, 12, 13, 14, 16; correct_index 2 (13).
"""
from itertools import combinations

CHOICES = [10, 12, 13, 14, 16]
CORRECT_INDEX = 2


def brute(lo, hi, mean, median, n=5):
    return [s for s in combinations(range(lo, hi + 1), n)
            if sum(s) == mean * n and s[n // 2] == median]


sets = brute(1, 12, 7, 8)
print("sets:", sets)
assert len(sets) == CHOICES[CORRECT_INDEX] == 13


def low_pairs(total, top=7, allow_tie=False):
    """Pairs a < b (or a <= b) of scores from 1..top adding to total."""
    return [(a, b) for a in range(1, top + 1) for b in range(a if allow_tie else a + 1, top + 1)
            if a + b == total]


# Solution 1: fix the middle, total 35, others 27, list by high pair
assert 5 * 7 == 35 and 35 - 8 == 27
high = list(combinations(range(9, 13), 2))
assert high == [(9, 10), (9, 11), (9, 12), (10, 11), (10, 12), (11, 12)]  # six high pairs
rows = {h: low_pairs(27 - sum(h)) for h in high}
for h, lp in rows.items():
    print(h, sum(h), "-> low sum", 27 - sum(h), lp)
assert [sum(h) for h in high] == [19, 20, 21, 21, 22, 23]
assert [27 - sum(h) for h in high] == [8, 7, 6, 6, 5, 4]
assert rows[(9, 10)] == [(1, 7), (2, 6), (3, 5)]
assert rows[(9, 11)] == [(1, 6), (2, 5), (3, 4)]
assert rows[(9, 12)] == [(1, 5), (2, 4)] == rows[(10, 11)]
assert rows[(10, 12)] == [(1, 4), (2, 3)]
assert rows[(11, 12)] == [(1, 3)]
counts = [len(v) for v in rows.values()]
assert counts == [3, 3, 2, 2, 2, 1] and sum(counts) == 13
assert (4, 4) in low_pairs(8, allow_tie=True)  # "not four plus four: a tie"
# the list equals the brute force
assert sorted(tuple(sorted(lp + (8,) + h)) for h, v in rows.items() for lp in v) == sorted(
    tuple(sorted(s)) for s in sets)

# Solution 2: match the sums. High sums: 19, 20, 21 (twice), 22, 23. Low sums 8..4: 3, 3, 2, 2, 1.
high_by_sum = {s: sum(1 for h in high if sum(h) == s) for s in range(19, 24)}
low_by_sum = {s: len(low_pairs(s)) for s in range(4, 9)}
assert high_by_sum == {19: 1, 20: 1, 21: 2, 22: 1, 23: 1}
assert low_by_sum == {8: 3, 7: 3, 6: 2, 5: 2, 4: 1}
prods = [high_by_sum[s] * low_by_sum[27 - s] for s in range(19, 24)]
assert prods == [3, 3, 4, 2, 1] and sum(prods) == 13  # 3 + 3 + 2x2 + 2 + 1

# Traps
# E 16: subtract the mean 7 instead of the median 8 -> others sum 35 - 7 = 28
assert 35 - 7 == 28
t16 = [len(low_pairs(28 - sum(h))) for h in high]
assert [28 - sum(h) for h in high] == [9, 8, 7, 7, 6, 5]  # every low sum one bigger
assert sum(t16) == 16 == CHOICES[4]
# A 10: skip the high pair 9 and 10 (its 3 sets)
assert sum(len(v) for h, v in rows.items() if h != (9, 10)) == 10 == CHOICES[0]
assert len(rows[(9, 10)]) == 3 and 13 - 3 == 10
# B 12: keep the low scores below the mean 7 (so 7 is never a low score) -> loses 1 + 7 only
t12 = sum(len(low_pairs(27 - sum(h), top=6)) for h in high)
assert t12 == 12 == CHOICES[1]
assert [p for v in rows.values() for p in v if 7 in p] == [(1, 7)]
assert len(brute(1, 12, 7, 8)) - len([s for s in sets if 7 in s]) == 12
# D 14: one tie slips in, like 4 + 4 for the low sum 8
assert len(low_pairs(8, allow_tie=True)) == 4 and 13 + 1 == 14 == CHOICES[3]
# (all ties allowed would give 17, so the story is "one tie slipped in", not "ties allowed")
assert sum(len(low_pairs(27 - sum(h), allow_tie=True)) for h in high) == 17

# Variant: different whole numbers 1..12, mean 6, median 7 -> 8 sets
vsets = brute(1, 12, 6, 7)
print("variant sets:", vsets)
assert 5 * 6 == 30 and 30 - 7 == 23
vhigh = list(combinations(range(8, 13), 2))
vrows = {h: low_pairs(23 - sum(h), top=6) for h in vhigh}
assert vrows[(8, 9)] == [(1, 5), (2, 4)]            # 17 -> 6
assert vrows[(8, 10)] == [(1, 4), (2, 3)]           # 18 -> 5
assert vrows[(8, 11)] == [(1, 3)] == vrows[(9, 10)]  # 19 -> 4
assert vrows[(8, 12)] == [(1, 2)] == vrows[(9, 11)]  # 20 -> 3
for h in vhigh:
    if sum(h) >= 21:
        assert 23 - sum(h) <= 2 and vrows[h] == []   # leave 2 or less; 1 + 2 = 3 is the least
assert sum(len(v) for v in vrows.values()) == 2 + 2 + 1 + 1 + 1 + 1 == len(vsets) == 8

# Hook "Five friends ... no ties. Two clues hide their scores." narrows no choice; no lengths are drawn
# (no geometric figure), so there is no off-scale measurement to check.
print("all checks passed: answer", CHOICES[CORRECT_INDEX], "variant", len(vsets))
