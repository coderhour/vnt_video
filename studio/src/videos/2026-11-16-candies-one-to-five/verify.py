"""Verify c1-614: 4 kids share 12 identical candies, each 1..5. Answer 85 (choice C, index 2)."""
from itertools import product
from math import comb
from collections import Counter

CHOICES = [65, 80, 85, 125, 165]
CORRECT_INDEX = 2


def count(kids, candies, lo, hi):
    return sum(1 for t in product(range(lo, hi + 1), repeat=kids) if sum(t) == candies)


# Brute force
ans = count(4, 12, 1, 5)
assert ans == 85, ans
assert CHOICES[CORRECT_INDEX] == ans

# Solution 1: list the sorted shares (biggest first), count the orders of each
shares = Counter(tuple(sorted(t, reverse=True)) for t in product(range(1, 6), repeat=4) if sum(t) == 12)
expected = {(5, 5, 1, 1): 6, (5, 4, 2, 1): 24, (5, 3, 3, 1): 12, (5, 3, 2, 2): 12,
            (4, 4, 3, 1): 12, (4, 4, 2, 2): 6, (4, 3, 3, 2): 12, (3, 3, 3, 3): 1}
assert dict(shares) == expected, shares
# grouped by the biggest share: starts with 5 -> 54, starts with 4 -> 30, all 3s -> 1
assert 6 + 24 + 12 + 12 == 54 and 12 + 6 + 12 == 30 and 54 + 30 + 1 == 85
# order counts: two pairs -> choose 2 of 4 kids = 4*3/2 = 6; all different -> 4*3*2*1 = 24;
# one pair + two singles -> 4 spots for the first single * 3 for the second = 12
assert comb(4, 2) == 6 and 4 * 3 * 2 * 1 == 24 and 4 * 3 == 12

# Solution 2: give one each -> 8 extra, each extra at most 4
assert 12 - 4 == 8 and 5 - 1 == 4
assert count(4, 8, 0, 4) == 85
no_limit = comb(11, 3)                 # 8 candies + 3 dividers in 11 spots
assert no_limit == 165 == 11 * 10 * 9 // (3 * 2 * 1) == count(4, 8, 0, 8)
# a kid going over gets >= 5 extra: hand him 5 more, 3 extra left, 3 candies + 3 dividers in 6 spots
over_one = comb(6, 3)
assert over_one == 20 == 6 * 5 * 4 // (3 * 2 * 1)
assert over_one == sum(1 for t in product(range(0, 9), repeat=4) if sum(t) == 8 and t[0] >= 5)
# two kids over would need 5 + 5 = 10 extra > 8
assert sum(1 for t in product(range(0, 9), repeat=4) if sum(t) == 8 and t[0] >= 5 and t[1] >= 5) == 0
assert no_limit - 4 * over_one == 85

# Solution 3 (check / table by kid 1's share): kid 1 gets a, the other three share 12 - a, each 1..5
by_first = {a: count(3, 12 - a, 1, 5) for a in range(1, 6)}
assert by_first == {1: 15, 2: 18, 3: 19, 4: 18, 5: 15}, by_first
assert sum(by_first.values()) == 85

# Traps
assert 4 * over_one == 80                 # B: kept only the over-limit cases
assert no_limit - 2 * over_one == 125     # D: removed for only two kids
assert no_limit == 165                    # E: no removal at all
# A = 65: what you'd get if you removed the over cases five times (a fifth kid that isn't there)
assert no_limit - 5 * over_one == 65
# also 65 = 85 - 20 (removed one kid's 20 cases twice)
assert 85 - over_one == 65
# D story used in the video: after one each, keeping the limit at five EXTRAS (so up to 6 total)
# -> a kid is over only at 6+ extras: 2 left + 3 dividers in 5 spots = 10 ways each
assert comb(5, 3) == 10 == 5 * 4 * 3 // (3 * 2 * 1)
assert 165 - 4 * 10 == 125 == count(4, 8, 0, 5) == count(4, 12, 1, 6)
# E: no limit means one kid can get 1 + 8 = 9
assert max(max(t) for t in product(range(0, 9), repeat=4) if sum(t) == 8) + 1 == 9

# Variant: 4 kids share 10 candies, each 1..4 -> 44
v = count(4, 10, 1, 4)
assert v == 44, v
assert 10 - 4 == 6 and 4 - 1 == 3             # 6 extras, at most 3 more each
assert comb(9, 3) == 84 == 9 * 8 * 7 // (3 * 2 * 1)   # 6 candies + 3 dividers in 9 spots
assert comb(5, 3) == 10 == 5 * 4 * 3 // (3 * 2 * 1)   # kid over: 4 extras, 2 left + 3 dividers in 5 spots
assert sum(1 for t in product(range(0, 7), repeat=4) if sum(t) == 6 and t[0] >= 4) == 10
assert 4 + 4 > 6                               # two can't both go over
assert 84 - 4 * 10 == 44
vs = Counter(tuple(sorted(t, reverse=True)) for t in product(range(1, 5), repeat=4) if sum(t) == 10)
assert dict(vs) == {(4, 4, 1, 1): 6, (4, 3, 2, 1): 24, (4, 2, 2, 2): 4, (3, 3, 3, 1): 4, (3, 3, 2, 2): 6}, vs

print("all checks pass: answer 85 (C); variant 44")
