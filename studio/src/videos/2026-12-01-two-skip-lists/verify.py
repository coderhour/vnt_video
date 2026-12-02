"""Verify every number in 2026-12-01-two-skip-lists (amc_practice_amc8_counting_template:c1-051)."""
from math import lcm

choices = [100, 126, 150, 151, 176]
correct_index = 1

A = list(range(5, 600, 6))
B = list(range(3, 604, 8))
assert A[:3] == [5, 11, 17] and A[-1] == 599
assert B[:3] == [3, 11, 19] and B[-1] == 603
SA, SB = set(A), set(B)
both = sorted(SA & SB)
exactly_one = len(SA ^ SB)
assert exactly_one == 126 == choices[correct_index]

# Solution 1 (as spoken)
assert 599 - 5 == 594 and 594 == 99 * 6 and 99 + 1 == 100 == len(A)
assert 603 - 3 == 600 and 600 == 75 * 8 and 75 + 1 == 76 == len(B)
assert [x for x in A if 11 < x <= 35] == [17, 23, 29, 35]
assert [x for x in B if 11 < x <= 35] == [19, 27, 35]
assert both[0] == 11 and both[1] == 35 and 35 - 11 == 24 == lcm(6, 8)
assert all(b - a == 24 for a, b in zip(both, both[1:]))
assert both[:3] == [11, 35, 59] and both[-1] == 587 and 587 + 24 == 611 and 611 > 603
assert 587 - 11 == 576 == 24 * 24 and len(both) == 25
assert 100 - 25 == 75 == len(SA - SB) and 76 - 25 == 51 == len(SB - SA) and 75 + 51 == 126

# Solution 2
assert 100 + 76 == 176 and 25 * 2 == 50 and 176 - 50 == 126

# Traps (as spoken)
assert len(A) + len(B) == 176                         # add, take nothing away (bank note)
assert 176 - 25 == 151 == len(SA | SB)                # take shared away once = at least one list (bank note)
s48 = list(range(11, 600, 48))                        # "that's what you'd get if" shared step were 6*8=48
assert 6 * 8 == 48 and len(s48) == 13 and 2 * 13 == 26 and 176 - 26 == 150
assert 35 in SA and 35 in SB and 35 not in s48
assert len(A) == 100 and 3 in SB and 3 not in SA      # only counting list A
assert sorted(choices) == choices and len(set(choices)) == 5

# Variant
VA = list(range(2, 298, 5)); VB = list(range(3, 200, 4))
assert VA[:3] == [2, 7, 12] and VA[-1] == 297 and VB[:3] == [3, 7, 11] and VB[-1] == 199
assert 297 - 2 == 295 == 59 * 5 and len(VA) == 60
assert 199 - 3 == 196 == 49 * 4 and len(VB) == 50
vb = sorted(set(VA) & set(VB))
assert vb[0] == 7 and lcm(5, 4) == 20 and vb[1] == 27 and vb[-1] == 187 and 187 + 20 > 199
assert (187 - 7) // 20 == 9 and len(vb) == 10
assert 60 + 50 - 2 * 10 == 90 == len(set(VA) ^ set(VB))
print("all checks pass: answer 126 (index 1), variant 90")
