"""Verify c5-106: 15 identical balls, 4 different boxes, no two boxes hold the same number (empty allowed)."""
from itertools import product, combinations
from math import comb, factorial

choices = [18, 144, 288, 432, 816]
correct_index = 3

# Brute force over every placement
ways = sum(1 for t in product(range(16), repeat=4) if sum(t) == 15 and len(set(t)) == 4)
all_ways = sum(1 for t in product(range(16), repeat=4) if sum(t) == 15)
assert ways == 432 == choices[correct_index], ways
assert all_ways == comb(18, 3) == 816 == choices[4]          # trap E: ignore "all different"

# Sets of counts (sorted)
sets = sorted({tuple(sorted(t)) for t in product(range(16), repeat=4) if sum(t) == 15 and len(set(t)) == 4})
assert len(sets) == 18 and factorial(4) == 24 and 18 * 24 == 432
assert choices[0] == 18                                        # trap A: forget the 4! orders

# Solution 1, case 1: an empty box -> 3 different positive counts adding to 15
empty = [s for s in sets if s[0] == 0]
assert len(empty) == 12
by_start = {k: [s[1:] for s in empty if s[1] == k] for k in range(1, 6)}
assert by_start[1] == [(1, 2, 12), (1, 3, 11), (1, 4, 10), (1, 5, 9), (1, 6, 8)]      # five sets
assert by_start[2] == [(2, 3, 10), (2, 4, 9), (2, 5, 8), (2, 6, 7)]                 # four sets
assert by_start[3] == [(3, 4, 8), (3, 5, 7)] and by_start[4] == [(4, 5, 6)]         # two + one
assert by_start[5] == [] and 5 + 6 + 7 == 18                                         # too big
assert 5 + 4 + 2 + 1 == 12
# case 2: no empty box
full = [s for s in sets if s[0] > 0]
assert full == [(1, 2, 3, 9), (1, 2, 4, 8), (1, 2, 5, 7), (1, 3, 4, 7), (1, 3, 5, 6), (2, 3, 4, 6)]
assert 12 + 6 == 18 and 4 * 3 * 2 * 1 == 24
# trap B: one ball in every box first -> only non-empty placements
assert sum(1 for t in product(range(1, 16), repeat=4) if sum(t) == 15 and len(set(t)) == 4) == 144 == 6 * 24 == choices[1]
# trap C (as spoken): only the twelve sets with an empty box
assert 12 * 24 == 288 == choices[2]

# Solution 2: staircase 0,1,2,3 (6 balls) -> 9 balls in never-decreasing columns
assert 0 + 1 + 2 + 3 == 6 and 15 - 6 == 9
shifted = sorted(tuple(x - i for i, x in enumerate(s)) for s in sets)
def parts(n, k, mx=None):  # partitions of n into at most k parts, as nonincreasing tuples
    mx = n if mx is None else mx
    if n == 0: return [()]
    if k == 0: return []
    return [(p,) + r for p in range(min(n, mx), 0, -1) for r in parts(n - p, k - 1, p)]
p9 = parts(9, 4)
assert sorted(tuple(sorted(p + (0,) * (4 - len(p)))) for p in p9) == shifted
cnt = {j: sum(1 for p in p9 if len(p) == j) for j in range(1, 5)}
assert cnt == {1: 1, 2: 4, 3: 7, 4: 6}, cnt
assert [p for p in p9 if len(p) == 2] == [(8, 1), (7, 2), (6, 3), (5, 4)]
assert 1 + 4 + 7 + 6 == 18
# 4-part splits <-> the six sets with no empty box
assert sorted(tuple(sorted(p)) for p in p9 if len(p) == 4) == sorted(tuple(x - i for i, x in enumerate(s)) for s in full)
assert sum(1 for p in p9 if len(p) == 4) == len(full) == 6
print("3-part splits of 9:", [p for p in p9 if len(p) == 3])
print("4-part splits of 9:", [p for p in p9 if len(p) == 4])

# Variant: 10 balls, 3 different boxes, all different, empty allowed
v = sum(1 for t in product(range(11), repeat=3) if sum(t) == 10 and len(set(t)) == 3)
assert v == 48
assert 0 + 1 + 2 == 3 and 10 - 3 == 7
p7 = parts(7, 3)
assert {j: sum(1 for p in p7 if len(p) == j) for j in range(1, 4)} == {1: 1, 2: 3, 3: 4}
assert len(p7) == 8 and 3 * 2 * 1 == 6 and 8 * 6 == 48
print("3-part splits of 7:", [p for p in p7 if len(p) == 3], "2-part:", [p for p in p7 if len(p) == 2])
print("OK: answer 432 (D), variant 48")
