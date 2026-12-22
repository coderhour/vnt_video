"""Checks for 2026-12-22-three-see-each-end (amc_practice_amc10_mock_test_template:c2-151)."""
from fractions import Fraction as F
from itertools import permutations
from math import comb, factorial


def left_viewers(p):
    best, n = -1, 0
    for h in p:
        if h > best:
            best, n = h, n + 1
    return n


def right_viewers(p):
    return left_viewers(p[::-1])


def brute(n, a, b):
    good = sum(1 for p in permutations(range(n)) if left_viewers(p) == a and right_viewers(p) == b)
    return good, F(good, factorial(n))


# --- main question: brute force ---
good, prob = brute(7, 3, 3)
assert good == 510 and prob == F(17, 168)
choices = [F(1, 252), F(31, 5040), F(17, 168), F(841, 8100), F(29, 90)]
assert choices.index(prob) == 2  # correct_index 2 (choice C)

# hook: more than one in ten, just barely
assert prob > F(1, 10) and F(1, 10) == F(17, 170)


# f(m) = orders of m people with exactly 2 who see the left end
def f(m, k=2):
    return sum(1 for p in permutations(range(m)) if left_viewers(p) == k)


assert [f(m) for m in (1, 2, 3, 4)] == [0, 1, 3, 11]
# the 3-person list on screen (heights 1<2<3)
three = sorted(p for p in permutations((1, 2, 3)) if left_viewers(p) == 2)
assert three == [(1, 3, 2), (2, 1, 3), (2, 3, 1)]
# 4 people by the spot of the group's tallest: 6 + 3 + 2
by_spot = {}
for p in permutations((1, 2, 3, 4)):
    if left_viewers(p) == 2:
        s = p.index(4) + 1
        by_spot[s] = by_spot.get(s, 0) + 1
assert by_spot == {2: 6, 3: 3, 4: 2}
assert comb(3, 1) * 1 * 2 == 6 and comb(3, 2) * 1 * 1 == 3 and 1 * 2 == 2

# Solution 1: split at the tallest (spot i+1, i people on the left)
terms = {i: comb(6, i) * f(i) * f(6 - i) for i in range(7)}
assert terms == {0: 0, 1: 0, 2: 165, 3: 180, 4: 165, 5: 0, 6: 0}
assert comb(6, 2) == 15 and comb(6, 3) == 20 and comb(6, 4) == 15
assert sum(terms.values()) == 510 and F(510, 5040) == F(17, 168) and 510 // 30 == 17 and 5040 // 30 == 168
# split claim checked by brute force: per tallest spot
for s in range(1, 8):
    cnt = sum(1 for p in permutations(range(7)) if p.index(6) == s - 1 and left_viewers(p) == 3 and right_viewers(p) == 3)
    assert cnt == terms[s - 1]

# Solution 2: chances by spot
g = {m: F(f(m), factorial(m)) if m else F(0) for m in range(7)}
assert g[2] == F(1, 2) and g[3] == F(1, 2) and g[4] == F(11, 24)
# 11/24 also = (1/4)(1 + 1/2 + 1/3)
assert F(1, 4) * (1 + F(1, 2) + F(1, 3)) == F(11, 24)
s3, s4, s5 = g[2] * g[4], g[3] * g[3], g[4] * g[2]
assert (s3, s4, s5) == (F(11, 48), F(12, 48), F(11, 48))
assert s3 + s4 + s5 == F(34, 48) and F(1, 7) * F(34, 48) == F(17, 168)

# Traps
assert brute(7, 3, 3)[1] == F(17, 168)
# A: three viewers on each side NOT counting the tallest -> 4 and 4 overall
a, pa = brute(7, 4, 4)
assert a == 20 and pa == F(1, 252)
# B: forgetting to choose who goes left: (1*11 + 3*3 + 11*1) / 5040
assert F(1 * 11 + 3 * 3 + 11 * 1, 5040) == F(31, 5040)
# E: left end only
left_only = F(sum(1 for p in permutations(range(7)) if left_viewers(p) == 3), 5040)
assert left_only == F(29, 90) and left_only * 5040 == 1624
# D: squaring the left-end chance
assert left_only ** 2 == F(841, 8100)

# Variant: 6 people, exactly 2 see each end
vg, vp = brute(6, 2, 2)
assert vg == 100 and vp == F(5, 36)
spots = [F(1, i) * F(1, 5 - i) for i in range(1, 5)]  # tallest in spots 2..5
assert spots == [F(1, 4), F(1, 6), F(1, 6), F(1, 4)]
assert sum(spots) == F(5, 6) and F(1, 6) * F(5, 6) == F(5, 36)
# a group's tallest stands first with chance 1/size
for m in range(1, 6):
    assert F(f(m, 1), factorial(m)) == F(1, m)
# intro / thumb example row: 3 see each end
assert left_viewers((3, 1, 5, 7, 2, 6, 4)) == 3 and right_viewers((3, 1, 5, 7, 2, 6, 4)) == 3
print("all checks pass: 510/5040 = 17/168 (C); variant 100/720 = 5/36")
