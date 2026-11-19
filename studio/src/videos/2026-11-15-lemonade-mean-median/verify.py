#!/usr/bin/env python3
"""Verify 2026-11-15-lemonade-mean-median (amc_practice_amc8_mixed_template:c1-255).

Mon-Fri cups: 14, 20, 11, 20, 15. Saturday s is a whole number. Mean of six days = median.
Sum of all possible s?  Choices: A 7, B 17, C 25, D 32, E 42; correct_index 3 (D).
"""
from fractions import Fraction as F

CHOICES = [7, 17, 25, 32, 42]
CORRECT_INDEX = 3


def median(v):
    v = sorted(v)
    n = len(v)
    return F(v[n // 2 - 1] + v[n // 2], 2) if n % 2 == 0 else F(v[n // 2])


def mean(v):
    return F(sum(v), len(v))


def whole_solutions(days, top=1000):
    return [s for s in range(0, top + 1) if mean(days + [s]) == median(days + [s])]


def half_solutions(days, top=1000):
    """Allow half-cups too, to expose the non-whole middle-case crossing."""
    return [F(h, 2) for h in range(0, 2 * top + 1)
            if mean(days + [F(h, 2)]) == median(days + [F(h, 2)])]


days = [14, 20, 11, 20, 15]
assert sorted(days) == [11, 14, 15, 20, 20]
assert sum(days) == 80

sols = whole_solutions(days)
print("whole solutions:", sols)
assert sols == [7, 25]
ans = sum(sols)
assert ans == 32 and CHOICES.index(ans) == CORRECT_INDEX
print("answer:", ans, "= choice", "ABCDE"[CORRECT_INDEX], "ok")

# Solution 1, case by case
# small (s <= 14): middle pair 14, 15 -> median 14.5 for every s in 0..14
assert all(median(days + [s]) == F(29, 2) for s in range(0, 15))
assert 6 * F(29, 2) == 87 and 87 - 80 == 7 and 7 <= 14
# middle (14 <= s <= 20): median (s + 15)/2
assert all(median(days + [F(h, 2)]) == (F(h, 2) + 15) / 2 for h in range(28, 41))
# (80 + s)/6 = (s + 15)/2  ->  80 + s = 3s + 45  ->  2s = 35  ->  s = 17.5
s_mid = F(80 - 45, 2)
assert s_mid == F(35, 2) and 14 <= s_mid <= 20 and s_mid.denominator == 2
assert mean(days + [s_mid]) == median(days + [s_mid]) == F(65, 4)  # 16.25 (not spoken)
# big (s >= 20): middle pair 15, 20 -> median 17.5
assert all(median(days + [s]) == F(35, 2) for s in range(20, 200))
assert 6 * F(35, 2) == 105 and 105 - 80 == 25 and 25 >= 20

# Checks spoken in the answer scene
assert sum(days) + 7 == 87 and mean(days + [7]) == median(days + [7]) == F(29, 2)
assert sum(days) + 25 == 105 and mean(days + [25]) == median(days + [25]) == F(35, 2)

# Solution 2, the graph: crossings of mean line and median path (half-cup grid)
cross = half_solutions(days)
print("crossings (half-cups allowed):", [str(c) for c in cross])
assert cross == [7, F(35, 2), 25]
# graph shape facts used in narration
assert mean(days + [1]) - mean(days + [0]) == F(1, 6)          # +1/6 per cup
assert mean(days + [0]) < median(days + [0])                    # 13.33 < 14.5 at s = 0
assert mean(days + [14]) > median(days + [14])                  # 15.67 > 14.5
assert mean(days + [20]) < median(days + [20])                  # 16.67 < 17.5
assert median(days + [17]) - median(days + [16]) == F(1, 2)     # +1/2 per cup in the middle
assert mean(days + [30]) > median(days + [30])                  # 18.33 > 17.5 after 25

# Traps
assert CHOICES[0] == 7                     # A: only the small case
assert CHOICES[2] == 25                    # C: only the big case
assert CHOICES[1] == int(s_mid)            # B: 17.5 rounded down
assert mean(days + [17]) != median(days + [17])     # 17 does not work
print("s=17: mean", mean(days + [17]), "median", median(days + [17]))  # 97/6 vs 16
assert mean(days + [17]) == F(97, 6) and median(days + [17]) == 16
assert CHOICES[4] == 17 + 25               # E: 17 + 25, skips 7
assert 7 + 17 + 25 == 49 and 49 not in CHOICES

# Variant: Wednesday 12 instead of 11
vdays = [14, 20, 12, 20, 15]
assert sorted(vdays) == [12, 14, 15, 20, 20] and sum(vdays) == 81
vs = whole_solutions(vdays)
print("variant solutions:", vs)
assert vs == [6, 18, 24]
assert 87 - 81 == 6 and 105 - 81 == 24
# middle: 81 + s = 3s + 45 -> 2s = 36 -> s = 18
assert F(81 - 45, 2) == 18 and 14 <= 18 <= 20
assert mean(vdays + [18]) == median(vdays + [18]) == F(33, 2)  # 16.5 (not spoken)
assert sum(vs) == 48
print("variant answer:", sum(vs), "ok")
print("all checks pass")
