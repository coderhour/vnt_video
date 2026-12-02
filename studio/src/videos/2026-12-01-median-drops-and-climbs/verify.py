"""Verify amc_practice_amc8_mixed_template:c1-199 and every number the narration states."""
from itertools import combinations
from fractions import Fraction as F


def med(xs):
    xs = sorted(xs)
    n = len(xs)
    return F(xs[n // 2]) if n % 2 else F(xs[n // 2 - 1] + xs[n // 2], 2)


def ok(xs, m, mlo, mhi):
    xs = sorted(xs)
    return len(set(xs)) == 7 and min(xs) > 0 and med(xs) == m and med(xs[:-1]) == mlo and med(xs[1:]) == mhi


def least(m, mlo, mhi, top=40):
    best = None
    for c in combinations(range(1, top), 7):
        if ok(c, m, mlo, mhi):
            s = sum(c)
            if best is None or s < best[0]:
                best = (s, [c])
            elif s == best[0]:
                best[1].append(c)
    return best


# Main question (brute force over 7-subsets of 1..39; any larger number only raises the sum)
choices = [48, 52, 55, 56, 58]
correct_index = 2
s, lists = least(9, 8, 10)
print("least sum", s, lists)
assert s == choices[correct_index] == 55
assert lists == [(1, 2, 7, 9, 11, 12, 13)]  # unique minimiser
# every valid list has slot3=7, slot5=11
for c in combinations(range(1, 25), 7):
    if ok(c, 9, 8, 10):
        assert c[2] == 7 and c[4] == 11

# Solution 1 lines
assert 2 * 8 == 16 and 16 - 9 == 7
assert 2 * 10 == 20 and 20 - 9 == 11
L = [1, 2, 7, 9, 11, 12, 13]
assert med(L[:-1]) == 8 and (7 + 9) / 2 == 8      # drop 13: 7 and 9 average 8
assert med(L[1:]) == 10 and (9 + 11) / 2 == 10    # drop 1: 9 and 11 average 10
assert sum(L) == 55

# Solution 2: median slides half the gap
assert 9 - 8 == 1 and (9 - 7) == 2 * (9 - 8)
assert 10 - 9 == 1 and (11 - 9) == 2 * (10 - 9)

# Traps
T48 = [1, 2, 3, 9, 10, 11, 12]
assert sum(T48) == 48 and med(T48) == 9
assert med(T48[:-1]) == 6 and (3 + 9) / 2 == 6 and not ok(T48, 9, 8, 10)
T52 = [1, 2, 7, 9, 10, 11, 12]
assert sum(T52) == 52 and med(T52) == 9 and med(T52[:-1]) == 8
assert 9 + 10 == 19 and med(T52[1:]) != 10 and not ok(T52, 9, 8, 10)
T56 = [1, 2, 7, 9, 11, 12, 14]
assert sum(T56) == 56 and ok(T56, 9, 8, 10)  # valid, not least
T58 = [1, 2, 7, 9, 11, 13, 15]
assert sum(T58) == 58 and ok(T58, 9, 8, 10)  # valid, not least
assert all(c > 55 for c in (56, 58)) and all(c < 55 for c in (48, 52))
# nothing below 55 is possible, so 48 and 52 are impossible sums
for t in (48, 52):
    assert t < s

# Variant: median 12, drop largest -> 10, drop smallest -> 15
vs, vlists = least(12, 10, 15)
print("variant", vs, vlists)
assert vs == 80 and vlists == [(1, 2, 8, 12, 18, 19, 20)]
assert 2 * 10 == 20 and 20 - 12 == 8 and 2 * 15 == 30 and 30 - 12 == 18
assert 1 + 2 + 8 + 12 + 18 + 19 + 20 == 80

# Off-scale check: the video has no geometric figure (slot strip only), nothing drawn to scale.
print("all checks pass")
