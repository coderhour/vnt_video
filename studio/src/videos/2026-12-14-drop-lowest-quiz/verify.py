"""Verify amc_practice_amc8_mixed_template:c1-210 (answer 13, choice C) and the variant (answer 19).
Brute force over every multiset of whole-number scores with the right total."""
from fractions import Fraction as F


def lists(n, total, lo=0):
    """All nondecreasing lists of n whole numbers >= lo summing to total."""
    if n == 1:
        if total >= lo:
            yield [total]
        return
    for v in range(lo, total // n + 1):
        for rest in lists(n - 1, total - v, v):
            yield [v] + rest


def median(xs):
    s = sorted(xs)
    m = len(s)
    return F(s[m // 2]) if m % 2 else F(s[m // 2 - 1] + s[m // 2], 2)


def mean(xs):
    return F(sum(xs), len(xs))


def ok(xs, mu, med, mu2, med2):
    rest = sorted(xs)[1:]  # remove the lowest (one copy)
    return mean(xs) == mu and median(xs) == med and mean(rest) == mu2 and median(rest) == med2


# ---------- main question ----------
choices = [11, 12, 13, 14, 16]
correct_index = 2
good = [L for L in lists(9, 63) if ok(L, 7, 8, F(15, 2), 9)]
tops = sorted({L[-1] for L in good})
best = max(tops)
assert best == 13 == choices[correct_index], best
assert 14 not in tops and 16 not in tops
assert 11 in tops and 12 in tops
assert all(L[0] == 3 for L in good)               # lowest is always 3
assert all(L[4] == 8 and L[5] == 10 for L in good)  # slot five 8, slot six 10
best_lists = [L for L in good if L[-1] == 13]
assert best_lists == [[3, 3, 3, 3, 8, 10, 10, 10, 13]], best_lists

# narration numbers (solution 1)
assert 9 * 7 == 63 and 8 * F(15, 2) == 60 and 63 - 60 == 3
assert 2 * 9 == 18 and 18 - 8 == 10
assert 4 * 3 + 8 + 3 * 10 == 50 and 63 - 50 == 13
# check line: drop a three, the rest total 60, middle pair 8 and 10 averages 9
r = [3, 3, 3, 8, 10, 10, 10, 13]
assert sum(r) == 60 and median(r) == 9 and sorted(r)[3:5] == [8, 10]
# solution 2: the eight left
assert 9 + 8 + 30 == 47 and 60 - 47 == 13
assert 3 + 3 + 3 + 8 + 10 + 10 + 10 == 47

# hook: dropping one score moves the median from 8 to 9 (true for every valid list)
assert all(median(L) == 8 and median(L[1:]) == 9 for L in good)

# ---------- traps ----------
# 16: what you'd get if slot six were 9 (the new median put in slot six)
t16 = [3, 3, 3, 3, 8, 9, 9, 9]
assert sum(t16) == 47 and 63 - 47 == 16
L16 = t16 + [16]
assert sum(L16) == 63 and median(L16[1:]) == F(17, 2) != 9   # 8 and 9 average 8.5
# 14: other eight would need 49, but their minimum is 50
assert 63 - 14 == 49 < 50
# 12 and 11 really happen
L12 = [3, 3, 3, 4, 8, 10, 10, 10, 12]
L11 = [3, 3, 3, 5, 8, 10, 10, 10, 11]
assert L12 in good and L11 in good

# ---------- variant ----------
# Seven whole-number scores, mean 8, median 9. Drop the lowest: six left, mean 9, median 10. Greatest top?
vgood = [L for L in lists(7, 56) if ok(L, 8, 9, 9, 10)]
vbest = max(L[-1] for L in vgood)
assert vbest == 19, vbest
assert [L for L in vgood if L[-1] == 19] == [[2, 2, 2, 9, 11, 11, 19]]
assert 7 * 8 == 56 and 6 * 9 == 54 and 56 - 54 == 2
assert 2 * 10 == 20 and 20 - 9 == 11
assert 2 + 2 + 2 + 9 + 11 + 11 == 37 and 56 - 37 == 19

# ---------- off-scale check: no figure with lengths; nothing to check ----------
print("main:", len(good), "valid lists, tops", tops, "-> greatest", best)
print("variant:", len(vgood), "valid lists -> greatest", vbest)
print("all checks pass")
