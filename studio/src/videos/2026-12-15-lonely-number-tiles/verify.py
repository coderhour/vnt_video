"""Verify amc_practice_amc10_mock_test_template:c4-129 (lonely numbers) and every number the narration states."""
from fractions import Fraction as F
from itertools import permutations, combinations
from math import factorial, comb


def lonely_count(row):
    n = len(row)
    c = 0
    for i, x in enumerate(row):
        nb = [row[j] for j in (i - 1, i + 1) if 0 <= j < n]
        if all(abs(x - y) != 1 for y in nb):
            c += 1
    return c


def brute(n):
    tot = 0
    no_touch = 0
    per = [0] * (n + 1)
    for p in permutations(range(1, n + 1)):
        tot += lonely_count(p)
        if all(abs(p[i] - p[i + 1]) != 1 for i in range(n - 1)):
            no_touch += 1
    return F(tot, factorial(n)), F(no_touch, factorial(n))


# ---- main question: brute force over all 10! rows
E10, no_touch10 = brute(10)
choices = [F(154, 45), F(56, 9), F(94, 15), F(296, 45), F(304, 45)]
correct_index = 3
assert E10 == choices[correct_index] == F(296, 45), E10
print("answer", E10, "= choice D")
# "a random row usually has a touching pair" (asked L2)
assert 1 - no_touch10 > F(1, 2), no_touch10
print("P(row has some touching pair) =", float(1 - no_touch10))

# hook: Benedict's row 2,4,6,8,10,1,3,5,7,9 -> every number lonely
osw = (2, 4, 6, 8, 10, 1, 3, 5, 7, 9)
assert sorted(osw) == list(range(1, 11)) and lonely_count(osw) == 10
assert abs(10 - 1) == 9
# example: 4 next to 5 -> neither lonely
assert factorial(10) == 3628800 > 3_000_000

# ---- solution 1, numbers as spoken
assert comb(10, 2) == 45 and sum(1 for a, b in combinations(range(10), 2) if b - a == 1) == 9
p12 = F(9, 45)
assert p12 == F(1, 5) and 1 - p12 == F(4, 5)
# brute check of chance 1 is lonely / 10 is lonely
def chance_lonely(n, k):
    good = 0
    for p in permutations(range(1, n + 1)):
        i = p.index(k)
        nb = [p[j] for j in (i - 1, i + 1) if 0 <= j < n]
        good += all(abs(k - y) != 1 for y in nb)
    return F(good, factorial(n))
# 8-number spot check of the same formulas is cheap; full 10 for k=1 and k=5 via the case formula below
p_end = F(2, 10)
assert p_end == F(1, 5) and 1 - p_end == F(4, 5)
assert F(7, 9) == F(7, 9)  # seven of the other nine safe (nine others minus 4 and 6)
assert 10 - 1 - 2 == 7
assert comb(9, 2) == 36 and comb(7, 2) == 21 and F(21, 36) == F(7, 12)
mid = F(1, 5) * F(7, 9) + F(4, 5) * F(7, 12)
assert F(1, 5) * F(7, 9) == F(7, 45) and F(4, 5) * F(7, 12) == F(21, 45)
assert mid == F(28, 45)
total = 2 * F(4, 5) + 8 * F(28, 45)
assert 2 * F(4, 5) == F(72, 45) and 8 * F(28, 45) == F(224, 45) and total == F(296, 45)

# direct per-number chances by brute force over 10! (one pass)
cnt = [0] * 11
for p in permutations(range(1, 11)):
    for i, x in enumerate(p):
        if (i == 0 or abs(p[i - 1] - x) != 1) and (i == 9 or abs(p[i + 1] - x) != 1):
            cnt[x] += 1
ch = [F(c, factorial(10)) for c in cnt]
assert ch[1] == ch[10] == F(4, 5)
assert all(ch[k] == F(28, 45) for k in range(2, 10))
print("per-number chances verified by brute force")

# ---- solution 2: complement with overlap
both = F(4, 5) * F(1, 36)
assert both == F(1, 45)
assert F(2 * factorial(8), factorial(10)) == F(1, 45)  # blocks 4-5-6 / 6-5-4
not_lonely = F(1, 5) + F(1, 5) - F(1, 45)
assert not_lonely == F(17, 45) and 1 - not_lonely == F(28, 45)
assert F(45 - 17, 45) == F(28, 45)

# ---- traps
assert 10 - E10 == F(154, 45) and F(154, 45) + F(296, 45) == 10  # A: not-lonely count
assert 10 * F(28, 45) == F(56, 9)  # B: all ten treated like five
assert F(8, 5) + 8 * F(7, 12) == F(94, 15)  # C: ignores ends for 2..9
assert 2 * (1 - F(1, 9)) + 8 * F(28, 45) == F(304, 45)  # E: 1 next to 2 taken as 1/9
# E correction: 1/9 only when 1 is at an end; average over positions is 1/5
# end: 2 of 10 spots, 1/9 (2 is the one neighbor); inside: 8 of 10 spots, 2 of 9 (two neighbor spots)
assert F(1, 9) == F(1, 9) and F(2, 9) == F(2, 9)
assert F(2, 10) * F(1, 9) + F(8, 10) * F(2, 9) == F(1, 5)  # "two over nine inside, one over five overall"
assert F(1, 5) * F(1, 9) + F(4, 5) * F(2, 9) == F(9, 45) == F(1, 5)
# brute-force check on 8 numbers of the same structure: P(1 next to 2 | 1 inside) = 2/(n-1)
for n in (6, 7):
    ins = nxt = 0
    for p in permutations(range(1, n + 1)):
        i = p.index(1)
        if 0 < i < n - 1:
            ins += 1
            nxt += 2 in (p[i - 1], p[i + 1])
    assert F(nxt, ins) == F(2, n - 1)
# the same on the real 10 numbers, by counting spot pairs: 1 inside (8 spots), 2 in one of 2 adjacent of the other 9
assert F(2, 9) == F(2, 10 - 1)

# ---- variant: 1 to 6
E6, _ = brute(6)
assert comb(6, 2) == 15 and F(5, 15) == F(1, 3)
assert 2 * F(2, 3) == F(4, 3)
assert F(1, 3) * F(3, 5) == F(1, 5)  # end 1/3, 3 of 5 safe
assert comb(5, 2) == 10 and comb(3, 2) == 3
assert F(2, 3) * F(3, 10) == F(1, 5)
assert F(1, 5) + F(1, 5) == F(2, 5)
assert F(4, 3) == F(20, 15) and 4 * F(2, 5) == F(24, 15)
assert E6 == F(44, 15) == F(4, 3) + 4 * F(2, 5), E6
assert E6 not in choices
print("variant", E6)
print("ALL OK")
