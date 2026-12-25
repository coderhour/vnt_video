"""Verify amc_practice_amc8_mixed_template:c1-193: 1, 4, 7, 12, 21; the 21 is replaced by a positive whole x, then mean = median.
Sum of all possible x?  Choices 6, 11, 13, 17, 21, correct_index 3 (17). Variant: 2, 8, 10, 16 and x (24 replaced) -> 4 + 9 + 14 = 27."""
from itertools import combinations
CH = [6, 11, 13, 17, 21]


def median(v): return sorted(v)[len(v) // 2]


def sols(known, lo, hi=2000):
    return [x for x in range(lo, hi) if sum(known) + x == 5 * median(known + [x])]


L = [1, 4, 7, 12]
assert sols(L, 1) == [6, 11] and 6 + 11 == 17 == CH[3]       # beyond x = 12 the mean only grows while the median stays 7
assert sols(L, -2000) == [-4, 6, 11]
# plan + recap: x itself is NOT always the middle (x = 11 leaves 7 there), so the check is "sort, then look at the middle"
assert median(L + [11]) != 11 and median(L + [6]) == 6
# setup: the middle can only be 4, x or 7
assert sum(L) == 24
for x in range(-50, 200):
    assert median(L + [x]) == (4 if x <= 4 else 7 if x >= 7 else x)
# middle 4
assert 5 * 4 == 20 and 24 + -4 == 20
# middle x
assert 24 == 4 * 6 and sorted(L + [6]) == [1, 4, 6, 7, 12] and median(L + [6]) == 6 and sum(L + [6]) == 30 == 5 * 6
# middle 7
assert 5 * 7 == 35 and 24 + 11 == 35 and sorted(L + [11]) == [1, 4, 7, 11, 12] and median(L + [11]) == 7 and 35 / 5 == 7
# solution 2, distances
assert (7 - 1, 7 - 4, 12 - 7) == (6, 3, 5) and 6 + 3 == 9 and 9 - 5 == 4 and 7 + 4 == 11
assert 24 / 4 == 6
assert (7 - 4, 12 - 4, 4 - 1) == (3, 8, 3) and 3 + 8 == 11 and 11 - 3 == 8 and 4 - 8 == -4
# traps as spoken
assert CH[0] == 6 and CH[1] == 11
assert 6 + 11 - 4 == 13 == CH[2] and 6 + 11 + 4 == 21 == CH[4]
assert 24 + 4 == 28 and 28 / 5 > 5 and median(L + [4]) == 4      # x = 4 does not work
# variant
V = [2, 8, 10, 16]
assert sum(V) == 36 and sols(V, 1) == [4, 9, 14] and 4 + 9 + 14 == 27
assert 5 * 8 == 40 and 40 - 36 == 4 < 8 and 36 / 4 == 9 and 8 < 9 < 10 and 5 * 10 == 50 and 50 - 36 == 14 > 10
assert 24 not in sols(V, 1) and 21 not in sols(L, 1)               # the replaced numbers themselves don't work
# pre-pause: 24 (total) and the sums of listed values stay off screen; the sum 1 + 4 + 12 = 17 is never written
assert 17 in {sum(c) for r in range(2, 5) for c in combinations(L, r)}
print('OK: 17 (choice D), variant 27')
