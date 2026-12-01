"""Verify: 4 fair d6, probability the numbers split into two pairs with equal sums.
Bank amc_practice_amc10_counting_template:c5-088, correct_index 2 = 7/27."""
from fractions import Fraction as F
from itertools import product, combinations
from collections import Counter


def good(r):
    a, b, c, d = r
    return a + b == c + d or a + c == b + d or a + d == b + c


def solve(n):
    rolls = list(product(range(1, n + 1), repeat=4))
    return sum(good(r) for r in rolls), len(rolls)


# ---- brute force ----
g, tot = solve(6)
assert (g, tot) == (336, 1296)
ans = F(g, tot)
assert ans == F(7, 27)
choices = [F(73, 648), F(55, 216), F(7, 27), F(1, 3), F(73, 216)]
assert choices.index(ans) == 2
assert 336 // 48 == 7 and 1296 // 48 == 27

# ---- examples in "asked" ----
assert good((6, 2, 5, 3)) and 6 + 2 == 5 + 3 == 8
assert not good((1, 1, 1, 6))
assert all({1, 6} <= set(p) or True for p in [(1, 6)])
# 2,2,5,5 as red,blue,green,gold works for exactly two pairings
r, b, gr, go = 2, 2, 5, 5
assert [r + b == gr + go, r + gr == b + go, r + go == b + gr] == [False, True, True]

# ---- Solution 1: patterns ----
pat = Counter()
for roll in product(range(1, 7), repeat=4):
    if good(roll):
        shape = tuple(sorted(Counter(roll).values(), reverse=True))
        pat[shape] += 1
assert pat == {(4,): 6, (2, 2): 90, (2, 1, 1): 72, (1, 1, 1, 1): 168}
assert 6 + 90 + 72 + 168 == 336
# two pairs: 15 number choices x 6 orders
assert 6 * 5 // 2 == 15 and 4 * 3 // 2 == 6 and 15 * 6 == 90
# three of a kind never works
assert (3, 1) not in pat
# one pair + two different: twin value halfway
half = [(a, b, c) for a in range(1, 7) for b in range(1, 7) for c in range(b + 1, 7)
        if a not in (b, c) and b + c == 2 * a]
assert sorted(half) == [(2, 1, 3), (3, 1, 5), (3, 2, 4), (4, 2, 6), (4, 3, 5), (5, 4, 6)]
assert len(half) * 12 == 72 and 4 * 3 == 12
# all different: smallest + biggest = middle two, 7 sets
sets = [s for s in combinations(range(1, 7), 4) if s[0] + s[3] == s[1] + s[2]]
assert len(sets) == 7
by_sum = Counter(s[0] + s[3] for s in sets)
assert by_sum == {5: 1, 6: 1, 7: 3, 8: 1, 9: 1}
for s in combinations(range(1, 7), 4):  # only smallest+biggest pairing can work for distinct
    w, x, y, z = s
    assert w + x < y + z and w + y < x + z
assert 7 * 24 == 168

# ---- Solution 2: inclusion-exclusion ----
ways = Counter(a + b for a in range(1, 7) for b in range(1, 7))
assert [ways[s] for s in range(2, 13)] == [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
one = sum(v * v for v in ways.values())
assert one == 146
assert sum(1 for (a, b, c, d) in product(range(1, 7), repeat=4) if a + b == c + d) == 146
both = sum(1 for (a, b, c, d) in product(range(1, 7), repeat=4) if a + b == c + d and a + c == b + d)
assert both == 36
allthree = sum(1 for (a, b, c, d) in product(range(1, 7), repeat=4)
               if a + b == c + d and a + c == b + d and a + d == b + c)
assert allthree == 6
assert 3 * 146 == 438 and 3 * 36 == 108 and 438 - 108 + 6 == 336

# ---- traps ----
assert F(146, 1296) == F(73, 648)        # A: one pairing only
assert F(438 - 108, 1296) == F(55, 216)  # B: forgot to add back 6
assert F(438 - 6, 1296) == F(1, 3)       # D: subtracted only the 6 all-same rolls
assert F(438, 1296) == F(73, 216)        # E: no overlap fix

# ---- variant: four 4-sided dice ----
g4, t4 = solve(4)
assert (g4, t4) == (88, 256) and F(88, 256) == F(11, 32)
w4 = Counter(a + b for a in range(1, 5) for b in range(1, 5))
assert [w4[s] for s in range(2, 9)] == [1, 2, 3, 4, 3, 2, 1]
assert sum(v * v for v in w4.values()) == 44
assert 3 * 44 - 3 * 16 + 4 == 88
pat4 = Counter()
for roll in product(range(1, 5), repeat=4):
    if good(roll):
        pat4[tuple(sorted(Counter(roll).values(), reverse=True))] += 1
assert pat4 == {(4,): 4, (2, 2): 36, (2, 1, 1): 24, (1, 1, 1, 1): 24}
print("all checks pass: 7/27 (choice C); variant 11/32")
