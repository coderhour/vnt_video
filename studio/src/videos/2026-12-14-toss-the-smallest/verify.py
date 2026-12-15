"""Verify amc_practice_amc8_mixed_template:c1-203 (2026-12-14-toss-the-smallest).
Five whole numbers, mean 20, median 21, range 10. Remove the smallest. Greatest mean of the four left?"""
from fractions import Fraction as F
from itertools import combinations_with_replacement as cwr

CHOICES = [F(2125, 100), F(2150, 100), F(2175, 100), F(22), F(2225, 100)]
CORRECT_INDEX = 2


def lists(total, median, rng, lo=0, hi=200):
    out = []
    # sorted 5-lists of whole numbers (>= 0) with given total, median, range
    for a in range(lo, median + 1):
        e = a + rng
        for b in range(a, median + 1):
            d = total - a - b - median - e
            if median <= d <= e:
                out.append((a, b, median, d, e))
    return out


L = lists(100, 21, 10)
assert L, "no list"
# brute force cross-check with a bigger, dumber search
L2 = [t for t in cwr(range(0, 60), 5) if sum(t) == 100 and t[2] == 21 and t[4] - t[0] == 10]
assert sorted(L) == sorted(L2)
best = max(F(sum(t[1:]), 4) for t in L)
assert best == CHOICES[CORRECT_INDEX] == F(87, 4)
print("all lists:", L)
print("best mean of rest:", best, float(best))

# smallest a possible: 13; lists with a = 13
smallest = min(t[0] for t in L)
assert smallest == 13
assert sorted(t for t in L if t[0] == 13) == [(13, 20, 21, 23, 23), (13, 21, 21, 22, 23)]
# narration's check list 13, 21, 21, 22, 23
t = (13, 21, 21, 22, 23)
assert sum(t) == 100 and t[2] == 21 and t[4] - t[0] == 10
assert 100 - 13 == 87 and 21 + 21 + 22 + 23 == 87 and F(87, 4) == F(2175, 100)
assert 5 * 20 == 100

# Solution 1 (spoken): biggest = smallest + 10; push b to 21, d to a + 10
# max total for smallest a = a + 21 + 21 + (a+10) + (a+10) = 3a + 62
for a in range(0, 22):
    assert max([sum(x) for x in cwr(range(a, a + 11), 5)
                if x[0] == a and x[4] == a + 10 and x[2] == 21] or [-1]) == (3 * a + 62 if a + 10 >= 21 else -1)
assert 21 + 21 + 10 + 10 == 62
assert 100 - 62 == 38 and F(38, 3) == 12 + F(2, 3)
# a = 12: max total 98, two short
assert 3 * 12 + 62 == 98 and 12 + 21 + 21 + 22 + 22 == 98 and 100 - 98 == 2
# a = 13: max total 101, one to spare -> drop one from a number
assert 3 * 13 + 62 == 101 and 13 + 21 + 21 + 23 + 23 == 101
# biggest must be at least 21 (median) -> smallest at least 11
assert 21 - 10 == 11

# Solution 2: test choices from the top. mean m of the rest -> rest total 4m, smallest 100 - 4m
tests = {}
for m in CHOICES:
    rest = 4 * m
    a = 100 - rest
    assert a.denominator == 1
    a = int(a)
    tests[m] = (int(rest), a, any(t[0] == a for t in L))
print(tests)
assert tests[F(2225, 100)] == (89, 11, False)
assert tests[F(22)] == (88, 12, False)
assert tests[F(2175, 100)] == (87, 13, True)
assert tests[F(2150, 100)] == (86, 14, True)
assert tests[F(2125, 100)] == (85, 15, True)
# 22.25 story: smallest 11, biggest 21: every number is between 11 and 21, so d = e = 21
# b = 100 - 11 - 21 - 21 - 21 = 26 > 21 -> impossible; max total 11+21+21+21+21 = 95
assert 100 - 11 - 21 - 21 - 21 == 26
assert 11 + 21 * 4 == 95
assert 4 * F(2225, 100) == 89 and 100 - 89 == 11
assert 4 * 22 == 88 and 100 - 88 == 12
# trap D (bank note): smallest 12 -> 88 / 4 = 22, but 12 caps total at 98
assert F(88, 4) == 22
# traps B, A: really happen, just not greatest
assert (14, 20, 21, 21, 24) in L and 20 + 21 + 21 + 24 == 86 and F(86, 4) == F(2150, 100)
assert (15, 18, 21, 21, 25) in L and 18 + 21 + 21 + 25 == 85 and F(85, 4) == F(2125, 100)
# trap E story "that's what you'd get if you only used the range": biggest >= median 21 -> smallest >= 11
assert F(100 - 11, 4) == F(2225, 100)

# Off-scale: no figure. Slot boxes only.

# Variant: five whole numbers, mean 30, median 32, range 12. Remove smallest. Greatest mean of rest?
V = lists(150, 32, 12)
V2 = [t for t in cwr(range(0, 70), 5) if sum(t) == 150 and t[2] == 32 and t[4] - t[0] == 12]
assert sorted(V) == sorted(V2)
vbest = max(F(sum(t[1:]), 4) for t in V)
print("variant lists:", V, "best:", vbest, float(vbest))
assert vbest == F(129, 4) == F(3225, 100)
assert min(t[0] for t in V) == 21
assert 5 * 30 == 150
assert 32 + 32 + 12 + 12 == 88 and 150 - 88 == 62 and F(62, 3) == 20 + F(2, 3)
assert 3 * 20 + 88 == 148 and 3 * 21 + 88 == 151
assert (21, 32, 32, 32, 33) in V and 21 + 32 + 32 + 32 + 33 == 150 and 33 - 21 == 12
assert 150 - 21 == 129 and 32 + 32 + 32 + 33 == 129
print("ALL OK")
