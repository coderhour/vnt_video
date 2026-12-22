"""Checks for amc_practice_amc10_counting_template:c1-284.

Ten identical candies, 4 children, some may get none; every way equally likely.
Expected number of children who get no candies?
Choices 3/13, 101/143, 10/13, 12/13, 12/11; correct_index 3 (12/13).
Run: python3 verify.py  (asserts everything the narration says).
"""
from fractions import Fraction as F
from itertools import product
from math import comb

CHOICES = [F(3, 13), F(101, 143), F(10, 13), F(12, 13), F(12, 11)]
CORRECT = 3


def ways(n, k):
    """All ways to share n identical candies among k kids (tuples)."""
    return [w for w in product(range(n + 1), repeat=k) if sum(w) == n]


# ---- brute force ----
W = ways(10, 4)
assert len(W) == 286 == comb(13, 3)
empties = [sum(1 for x in w if x == 0) for w in W]
E = F(sum(empties), len(W))
assert E == F(12, 13) == CHOICES[CORRECT]
assert sum(empties) == 264

# ---- stars and bars: 10 stars + 3 bars = 13 spots, pick the 3 bar spots ----
assert comb(13, 3) == 286

# ---- Solution 1: table by number of empty kids ----
table = {e: empties.count(e) for e in range(5)}
assert table == {0: 84, 1: 144, 2: 54, 3: 4, 4: 0}
# 0 empty: give each kid 1 first, share the 6 left among 4: C(9,3)
assert table[0] == comb(9, 3) == 84
# 1 empty: pick the kid (4), others get >= 1: give 1 each, share 7 among 3: C(9,2) = 36
assert table[1] == 4 * comb(9, 2) == 4 * 36 == 144
# 2 empty: pick the pair (6), other two >= 1: share 8 among 2: 9 ways
assert table[2] == comb(4, 2) * comb(9, 1) == 6 * 9 == 54
# 3 empty: pick the lucky kid who gets all ten: 4
assert table[3] == 4
assert 84 + 144 + 54 + 4 == 286
assert 0 * 84 + 1 * 144 + 2 * 54 + 3 * 4 == 144 + 108 + 12 == 264
assert F(264, 286) == F(12, 13)   # divide top and bottom by 22
assert 264 == 22 * 12 and 286 == 22 * 13

# ---- Solution 2: add up each kid's chance (linearity) ----
# Ann gets none: share 10 among the other 3: 10 stars + 2 bars = 12 spots, pick 2
ann_none = sum(1 for w in W if w[0] == 0)
assert ann_none == comb(12, 2) == 66
p = F(66, 286)
assert p == F(3, 13)            # divide by 22
assert 4 * p == F(12, 13)
assert 4 * 66 == 264            # same 264 as the table total
for i in range(4):              # symmetry: every kid has the same chance
    assert sum(1 for w in W if w[i] == 0) == 66

# ---- hook: most ways leave some kid with nothing ----
some_empty = sum(1 for e in empties if e >= 1)
assert some_empty == 286 - 84 == 202
assert F(some_empty, 286) > F(1, 2)

# ---- traps ----
assert CHOICES[0] == p                                  # A: one kid's chance only
assert CHOICES[1] == F(202, 286)                        # B: chance at least one kid is empty
assert CHOICES[2] == 1 - p == F(220, 286)               # C: one kid's chance of getting SOME
assert sum(1 for w in W if w[0] >= 1) == 220 == comb(12, 3)
assert CHOICES[4] > 1 and CHOICES[4] == 4 * F(3, 11)    # E: needs a per-kid chance 3/11, not 3/13
assert F(12, 11) - F(12, 13) > 0
# B is a probability of "at least one", not a count: compare with E
assert CHOICES[1] < E

# ---- variant: 8 candies, 3 kids ----
V = ways(8, 3)
assert len(V) == comb(10, 2) == 45
v_none = sum(1 for w in V if w[0] == 0)
assert v_none == comb(9, 1) == 9          # 8 among the other 2: 9 ways (0..8)
assert F(v_none, 45) == F(1, 5)
EV = F(sum(sum(1 for x in w if x == 0) for w in V), len(V))
assert EV == 3 * F(1, 5) == F(3, 5)

print("all checks passed: answer 12/13, variant 3/5")
