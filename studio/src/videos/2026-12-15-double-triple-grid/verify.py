"""Verify every number in 2026-12-15-double-triple-grid
(amc_practice_amc10_counting_template:c5-101, answer 588 = choice B)."""
from itertools import combinations


def good(s, muls=(2, 3)):
    ss = set(s)
    return all(k * x not in ss for x in s for k in muls)


def count(nums, muls=(2, 3), extra=lambda s: True):
    nums = list(nums)
    c = 0
    for m in range(1 << len(nums)):
        s = [nums[i] for i in range(len(nums)) if m >> i & 1]
        if good(s, muls) and extra(s):
            c += 1
    return c


# --- brute force over all 2^12 subsets
N = range(1, 13)
assert 2 ** 12 == 4096
assert count(N) == 588
choices = [587, 588, 696, 960, 4096]
assert choices.index(588) == 1  # correct_index 1 (B)

# --- banned pairs inside 1..12, and the groups
pairs = {(a, b) for a in N for b in N if b in (2 * a, 3 * a)}
assert pairs == {(1, 2), (2, 4), (4, 8), (3, 6), (6, 12), (1, 3), (2, 6), (4, 12), (3, 9),
                 (5, 10)}
GRID = {1: (0, 0), 2: (0, 1), 4: (0, 2), 8: (0, 3),  # (row, col): right = x2, down = x3
        3: (1, 0), 6: (1, 1), 12: (1, 2),
        9: (2, 0)}
for a, (r, c) in GRID.items():
    for b, (r2, c2) in GRID.items():
        if a < b:
            neighbours = abs(r - r2) + abs(c - c2) == 1
            assert neighbours == ((a, b) in pairs), (a, b)
            if neighbours:  # right = double, down = triple
                assert (r2 == r and b == 2 * a) or (c2 == c and b == 3 * a)
# diagonals are fine: e.g. 2 & 3, 4 & 6, 1 & 6
for a, b in [(2, 3), (4, 6), (1, 6), (6, 8), (3, 4)]:
    assert good([a, b])
# 5,10 / 7 / 11 never touch the grid
assert all(not ((a, b) in pairs or (b, a) in pairs) for a in (5, 10, 7, 11) for b in GRID)
G = count(GRID)
assert G == 49
assert count([5, 10]) == 3 and count([7]) == 2 and count([11]) == 2
assert 3 * 2 * 2 == 12 and G * 12 == 588

# --- Solution 1: case on 6, then on 4
with6 = count(GRID, extra=lambda s: 6 in s)
assert with6 == 12
left = [1, 4, 8, 9]  # after crossing out 2, 3, 12
assert count(left) == 2 * 2 * 3 == 12
assert [p for p in pairs if set(p) <= set(left)] == [(4, 8)]
assert count(GRID, extra=lambda s: 6 not in s and 4 in s) == 5
assert count([1, 3, 9]) == 5  # chain 1-3-9: none, 1, 3, 9, {1,9}
assert sorted(map(sorted, [s for k in range(4) for s in combinations([1, 3, 9], k) if good(s)])) \
    == sorted([[], [1], [3], [9], [1, 9]])
assert count(GRID, extra=lambda s: 6 not in s and 4 not in s) == 32
chain = [2, 1, 3, 9]  # links 2-1, 1-3, 3-9
assert count(chain) == 8
assert sorted(tuple(s) for s in combinations(chain, 2) if good(s)) == [(1, 9), (2, 3), (2, 9)]
assert all(not good(s) for s in combinations(chain, 3))
assert 8 * 2 * 2 == 32 and 5 + 32 == 37 and 37 + 12 == 49

# --- Solution 2: column-by-column tally
COLS = [[1, 3, 9], [2, 6], [4, 12], [8]]


def tally(cols):
    """running count of good choices, keyed by the choice in the latest column"""
    states = {}
    for c in cols:
        opts = [s for k in range(len(c) + 1) for s in combinations(c, k) if good(s)]
        new = {}
        for o in opts:
            new[o] = sum(n for prev, n in states.items() if good(list(prev) + list(o))) if states else 1
        states = new
    return states


t1 = tally(COLS[:1]); assert sum(t1.values()) == 5
t2 = tally(COLS[:2]); assert t2 == {(): 5, (2,): 3, (6,): 4}
t3 = tally(COLS[:3]); assert t3 == {(): 12, (4,): 9, (12,): 8}
assert 5 + 3 + 4 == 12 and 5 + 4 == 9 and 5 + 3 == 8
t4 = tally(COLS); assert t4 == {(): 29, (8,): 20}
assert 12 + 9 + 8 == 29 and 12 + 8 == 20 and 29 + 20 == 49
# the tally really is the grid count (cross-check of the column method)
assert sum(t4.values()) == G

# --- traps
assert 588 - 1 == 587                     # A: empty set left out
assert count(N, extra=lambda s: len(s) > 0) == 587
# C: nine treated as free (3-9 link ignored)
bad39 = [s for m in range(256) for s in [[x for i, x in enumerate(GRID) if m >> i & 1]]
         if 3 in s and 9 in s and good([x for x in s if x != 9])]
assert len(bad39) == 9                    # sets with 3 & 9 that break only the 3-9 link
nine_free = 2 * count([1, 2, 3, 4, 6, 8, 12])
assert nine_free == 58 == 49 + 9
assert 58 * 12 == 696
# D: only the doubling rule
assert count(N, muls=(2,)) == 960
assert count([1, 2, 4, 8], muls=(2,)) == 8 and count([3, 6, 12], muls=(2,)) == 5
assert count([5, 10], muls=(2,)) == 3 and 2 ** 3 == 8
assert 8 * 5 * 3 * 8 == 960
# E: no rule
assert 2 ** 12 == 4096

# --- variant: 1..10
V = range(1, 11)
assert count(V) == 198
VG = {1, 2, 4, 8, 3, 6, 9}
assert count(VG) == 33
vt = tally([[1, 3, 9], [2, 6], [4], [8]])
assert tally([[1, 3, 9], [2, 6]]) == {(): 5, (2,): 3, (6,): 4}
assert tally([[1, 3, 9], [2, 6], [4]]) == {(): 12, (4,): 9}
assert vt == {(): 21, (8,): 12} and 12 + 9 == 21 and 21 + 12 == 33
assert count([5, 10]) * count([7]) == 6 and 33 * 6 == 198
# 1..10 groups: grid, {5,10}, {7}; nothing else
assert {(a, b) for a in V for b in V if b in (2 * a, 3 * a)} == \
    {(1, 2), (2, 4), (4, 8), (3, 6), (1, 3), (2, 6), (3, 9), (5, 10)}

# hook facts: right = x2, down = x3 holds for all 8 grid numbers (checked above);
# 8 numbers in the grid
assert len(GRID) == 8
print("all checks pass: answer 588 (B); grid 49; variant 198")
