"""Verify 2026-11-16-staircase-same-moves (bank amc_practice_amc8_counting_template:c1-822).

Amy and Ben each pick, uniformly at random, one way to climb a 6-step staircase with moves of 1 or 2.
P(same number of moves) = 63/169 (choice D, correct_index 3).
"""
from fractions import Fraction as F
from itertools import product
from collections import Counter
from math import comb


def ways(n):
    """All ordered lists of 1s and 2s summing to n (brute force)."""
    out = []
    for k in range(1, n + 1):
        for t in product((1, 2), repeat=k):
            if sum(t) == n:
                out.append(t)
    return out


# ---- main question -------------------------------------------------------
W = ways(6)
assert len(W) == 13
by_moves = Counter(len(w) for w in W)
assert by_moves == {6: 1, 5: 5, 4: 6, 3: 1}, by_moves
# counts by number of doubles d: moves = 6 - d, ways = C(6-d, d)
for d in range(4):
    assert by_moves[6 - d] == comb(6 - d, d)
# the six 4-move ways listed on screen
assert sorted(w for w in W if len(w) == 4) == sorted(
    [(2, 2, 1, 1), (2, 1, 2, 1), (2, 1, 1, 2), (1, 2, 2, 1), (1, 2, 1, 2), (1, 1, 2, 2)])
# example way in "asked": 1,2,2,1 sums to 6
assert (1, 2, 2, 1) in W

# Solution 1: brute force over all 169 pairs
pairs = [(a, b) for a in W for b in W]
assert len(pairs) == 169 == 13 * 13
match = sum(1 for a, b in pairs if len(a) == len(b))
assert match == 63 == 1 * 1 + 5 * 5 + 6 * 6 + 1 * 1
ans = F(match, len(pairs))
assert ans == F(63, 169)
choices = [F(1, 13), F(1, 4), F(4, 13), F(63, 169), F(1, 2)]
correct_index = 3
assert choices.index(ans) == correct_index
# hook: worse than a coin flip; half of 169 is 84.5
assert ans < F(1, 2) and F(169, 2) == F(169, 2 * 1) == 84.5 and 63 < 84.5

# Solution 2: sum of squared chances, e.g. 4 moves: (6/13)^2 = 36/169
assert sum(F(c, 13) ** 2 for c in by_moves.values()) == ans
assert F(6, 13) ** 2 == F(36, 169)

# ---- traps ---------------------------------------------------------------
# A: same WAY (route) instead of same move count -> 13 matching pairs
same_route = sum(1 for a, b in pairs if a == b)
assert same_route == 13 and F(same_route, 169) == F(1, 13) == choices[0]
# B: treat the 4 move counts (3,4,5,6) as equally likely -> 4 * (1/4)^2
assert len(by_moves) == 4 and 4 * F(1, 4) ** 2 == F(1, 4) == choices[1]
# C: 4 move counts over 13 ways
assert F(len(by_moves), len(W)) == F(4, 13) == choices[2]
# E: coin flip 1/2; even for Amy's most common count (4 moves) Ben matches only 6/13 < 1/2
assert max(by_moves.values()) == 6 and F(6, 13) < F(1, 2) == choices[4]
# so the overall chance (an average of the per-count match chances) is below 1/2
assert all(F(c, 13) <= F(6, 13) for c in by_moves.values())

# ---- variant: 5-step staircase -------------------------------------------
V = ways(5)
assert len(V) == 8
vb = Counter(len(w) for w in V)
assert vb == {5: 1, 4: 4, 3: 3}, vb
# 3-move ways: the single step is first, middle or last
assert sorted(w for w in V if len(w) == 3) == sorted([(1, 2, 2), (2, 1, 2), (2, 2, 1)])
vpairs = [(a, b) for a in V for b in V]
assert len(vpairs) == 64 == 8 * 8
vm = sum(1 for a, b in vpairs if len(a) == len(b))
assert vm == 26 == 1 + 16 + 9
assert F(vm, 64) == F(13, 32)

print("main: 13 ways by moves", dict(sorted(by_moves.items(), reverse=True)), "->", ans)
print("traps: A 1/13, B 1/4, C 4/13, E 1/2 ok")
print("variant: 8 ways", dict(sorted(vb.items(), reverse=True)), "-> 26/64 =", F(vm, 64))
print("all checks pass")
