"""Verify 2026-11-18-one-back-in-seat (amc_practice_amc8_mixed_template:c1-483).

Five students, five seats, exactly one back in their own seat. Answer 45 (choice C).
"""
from itertools import permutations, combinations
from math import comb

CHOICES = [40, 44, 45, 60, 120]
CORRECT_INDEX = 2


def fixed(p):
    return sum(1 for i, x in enumerate(p) if i == x)


def count_exact(n, k):
    return sum(1 for p in permutations(range(n)) if fixed(p) == k)


# --- answer by brute force
ans = count_exact(5, 1)
assert ans == 45 and CHOICES[CORRECT_INDEX] == ans, ans

# --- Solution 1: pick the stayer (5), the other four all move (list them)
movers4 = [p for p in permutations(range(4)) if fixed(p) == 0]  # A,B,C,D = 0,1,2,3
assert len(movers4) == 9
# A (0) has 3 choices of seat: B's, C's, D's
assert sorted({p[0] for p in movers4}) == [1, 2, 3]
# A in B's seat -> 3 ways, one for each seat B takes (A's, C's, D's)
a_in_b = [p for p in movers4 if p[0] == 1]
assert len(a_in_b) == 3 and sorted(p[1] for p in a_in_b) == [0, 2, 3]
# p[i] = seat that student i sits in.  B in C's seat: C must take D's, D takes A's
assert [p for p in a_in_b if p[1] == 2] == [(1, 2, 3, 0)]
# and C taking A's seat there would leave D home (invalid)
assert fixed((1, 2, 0, 3)) == 1
assert [p for p in a_in_b if p[1] == 3] == [(1, 3, 0, 2)]  # B in D's: D->C's? check unique
assert [p for p in a_in_b if p[1] == 0] == [(1, 0, 3, 2)]  # B in A's: C, D swap
for s in (1, 2, 3):
    assert sum(1 for p in movers4 if p[0] == s) == 3
assert 3 * 3 == 9 and 5 * 9 == 45


# --- Solution 2: swaps and loops
def cycle_type(p):
    seen, lens = set(), []
    for i in range(len(p)):
        if i in seen:
            continue
        j, L = i, 0
        while j not in seen:
            seen.add(j); j = p[j]; L += 1
        lens.append(L)
    return tuple(sorted(lens))


types = {}
for p in movers4:
    types[cycle_type(p)] = types.get(cycle_type(p), 0) + 1
assert types == {(2, 2): 3, (4,): 6}, types  # only two shapes
assert 3 * 2 * 1 == 6 and 3 + 6 == 9
# a 3-loop among four movers leaves the 4th home
assert all(fixed(p) >= 1 for p in permutations(range(4)) if cycle_type(p) == (1, 3))

# --- Traps
# 120: every seating, 5*4*3*2*1
assert 5 * 4 * 3 * 2 * 1 == 120 == len(list(permutations(range(5))))
# Table by number back home
table = {k: count_exact(5, k) for k in range(6)}
assert table == {0: 44, 1: 45, 2: 20, 3: 10, 4: 0, 5: 1}, table
assert comb(5, 2) == 10 == 5 * 4 // 2
assert table[3] == 10 * 1          # pick the 2 movers (10 pairs), they swap
assert count_exact(3, 0) == 2      # three movers: two loops
assert table[2] == 10 * 2          # pick 2 who stay (10 pairs), other 3 loop (2)
assert 120 - 1 - 0 - 10 - 20 - 45 == 44 == table[0]
# 44: nobody back
assert count_exact(5, 0) == 44
# 40: from the total, minus nobody-back 44, minus the rest, but four-back counted as 5 ways
assert 120 - 44 - 1 - 5 - 10 - 20 == 40
# 60: double swaps counted by picking one pair to swap: 6 pairs (each double swap counted twice)
assert comb(4, 2) == 6 == 4 * 3 // 2
pair_picks = [frozenset(c) for c in combinations(range(4), 2)]
double_swaps = {frozenset([c, frozenset(set(range(4)) - c)]) for c in pair_picks}
assert len(pair_picks) == 6 and len(double_swaps) == 3
assert 5 * (6 + 6) == 60

# --- Variant: six students, exactly two back
var = count_exact(6, 2)
assert comb(6, 2) == 15 == 6 * 5 // 2
assert var == 15 * 9 == 135, var

print("answer", ans, "| table", table, "| variant", var)
print("all checks pass")
