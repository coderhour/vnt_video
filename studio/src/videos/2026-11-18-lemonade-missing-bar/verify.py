"""Verify 2026-11-18-lemonade-missing-bar (amc_practice_amc8_mock_test_template:c2-708).

Bar graph (read from the bank SVG): Mon 14, Tue 22, Wed 18, Thu 10. Friday = x cups (whole number, x >= 0).
Mean of the five days = median. Sum of all possible x?
Choices: A 16, B 26, C 32, D 42, E 48. Bank correct_index = 4 (E).
"""
from fractions import Fraction as F
from statistics import median

CHOICES = [16, 26, 32, 42, 48]

# --- read the bars from the bank SVG: baseline y=210, 7.7 px per cup (15.4 px per 2-cup gridline)
bar_tops = {"Mon": 102.1, "Tue": 40.4, "Wed": 71.2, "Thu": 132.9}
DAYS = {d: round((210 - y) / 7.7) for d, y in bar_tops.items()}
assert DAYS == {"Mon": 14, "Tue": 22, "Wed": 18, "Thu": 10}, DAYS
known = list(DAYS.values())


def mean(xs):
    return F(sum(xs), len(xs))


def works(x):
    xs = known + [x]
    return mean(xs) == F(median(xs))


# --- answer: brute force over whole numbers (and a fine rational grid, to be sure nothing else fits)
sols = [x for x in range(0, 1000) if works(x)]
assert sols == [6, 16, 26], sols
grid = [F(k, 20) for k in range(0, 20 * 200)]
assert [x for x in grid if works(x)] == [6, 16, 26]
assert sum(sols) == 48 and CHOICES.index(48) == 4
print("answer: 6 + 16 + 26 = 48 (choice E)")

# --- Solution 1: sort, total, three spots
assert sorted(known) == [10, 14, 18, 22]
assert 14 + 22 == 36 and 10 + 18 == 28 and 36 + 28 == 64 == sum(known)
# low spot (x <= 14): median 14
for x in range(0, 15):
    assert median(known + [x]) == 14
assert 5 * 14 == 70 and 70 - 64 == 6 and 6 <= 14
# middle spot (14 <= x <= 18): median x
for x in range(14, 19):
    assert median(known + [x]) == x
assert 64 / 4 == 16 and 14 <= 16 <= 18 and 64 + 16 == 5 * 16
assert 64 + 16 == 80 and 80 / 5 == 16 and sorted(known + [16]) == [10, 14, 16, 18, 22]
# high spot (x >= 18): median 18
for x in range(18, 200):
    assert median(known + [x]) == 18
assert 5 * 18 == 90 and 90 - 64 == 26 and 26 >= 18
assert 6 + 16 + 26 == 48
print("solution 1: 6 (median 14), 16 (median = Friday), 26 (median 18)")

# --- Solution 2: mean line vs median "flat, climb, flat" line
def mean_of(x):
    return F(64 + x, 5)


assert mean_of(0) == F(64, 5) and float(mean_of(0)) == 12.8 and mean_of(0) < 14
assert mean_of(1) - mean_of(0) == F(1, 5)        # each cup adds one fifth
# sign of (mean - median) changes exactly at 6, 16, 26, and they never meet after 26
diff = [mean_of(F(k, 10)) - F(median(known + [F(k, 10)])) for k in range(0, 3001)]
zeros = [F(k, 10) for k, d in enumerate(diff) if d == 0]
assert zeros == [6, 16, 26], zeros
assert all(d > 0 for d in diff[261:])             # after 26 the mean stays above 18
# shape notes for the graph: at x=14 mean 15.6 > 14; at x=18 mean 16.4 < 18
assert mean_of(14) == F(78, 5) and mean_of(18) == F(82, 5)
print("solution 2: exactly three crossings, 6, 16, 26")

# --- traps
assert 16 in sols and 16 == CHOICES[0]                     # A: only the middle spot
# B: median taken as Wednesday (middle DAY in Mon..Fri order) = 18 -> total 90 -> 26
order = ["Mon", "Tue", "Wed", "Thu", "Fri"]
assert order[2] == "Wed" and DAYS["Wed"] == 18
assert 5 * 18 - 64 == 26 == CHOICES[1]
assert 6 + 26 == 32 == CHOICES[2]                          # C: skips the middle spot
assert 16 + 26 == 42 == CHOICES[3]                         # D: forgets the low spot
assert 6 not in CHOICES and 6 + 16 not in CHOICES          # "six isn't a choice"
print("traps: A 16, B 26, C 32, D 42 reproduced")

# --- variant: Ben's cookies Mon 12, Tue 20, Wed 15, Thu 9
vknown = [12, 20, 15, 9]
assert sorted(vknown) == [9, 12, 15, 20] and 9 + 12 + 15 + 20 == 56 == sum(vknown)
vs = [x for x in range(0, 1000) if mean(vknown + [x]) == F(median(vknown + [x]))]
assert vs == [4, 14, 19], vs
assert [x for x in grid if mean(vknown + [x]) == F(median(vknown + [x]))] == [4, 14, 19]
assert 5 * 12 == 60 and 60 - 56 == 4 and 4 <= 12
assert 56 / 4 == 14 and 12 <= 14 <= 15
assert 5 * 15 == 75 and 75 - 56 == 19 and 19 >= 15
assert 4 + 14 + 19 == 37
print("variant: 4 + 14 + 19 = 37")
print("all checks pass")
