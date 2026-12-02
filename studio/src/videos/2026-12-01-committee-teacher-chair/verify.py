"""Verify 2026-12-01-committee-teacher-chair (amc_practice_amc8_mixed_template:c1-493).

Committee of 5 from 6 teachers + 4 parents, at least 2 parents, one teacher on it is chair.
Choices: 186, 336, 480, 486, 930; correct_index 3 (486).
No geometric figure (people icons only), so no off-scale check applies.
"""
from itertools import combinations, permutations
from math import comb

CHOICES = [186, 336, 480, 486, 930]
CORRECT_INDEX = 3
T = [f"T{i}" for i in range(6)]
P = [f"P{i}" for i in range(4)]
people = T + P

# --- brute force: (committee, chair) pairs ---------------------------------
ways = [(c, ch) for c in combinations(people, 5) if sum(x in P for x in c) >= 2
        for ch in c if ch in T]
assert len(ways) == 486 == CHOICES[CORRECT_INDEX]
print("brute force:", len(ways))

# --- Solution 1: cases by parents --------------------------------------------
assert comb(4, 2) == 6 and len(list(combinations(P, 2))) == 6
assert 6 * 5 * 4 == 120 and len(list(permutations(T, 3))) == 120
assert 120 // 6 == 20 == comb(6, 3) and 3 * 2 * 1 == 6
assert 6 * 20 * 3 == 360
assert comb(4, 3) == 4 and comb(6, 2) == 15 and 4 * 15 * 2 == 120
assert comb(4, 4) * comb(6, 1) == 6 and 6 * 1 == 6
assert comb(4, 5) == 0  # five parents impossible
by_p = {}
for c, ch in ways:
    k = sum(x in P for x in c)
    by_p[k] = by_p.get(k, 0) + 1
assert by_p == {2: 360, 3: 120, 4: 6}, by_p
assert 360 + 120 + 6 == 486

# --- Solution 2: chair first, complement on the other four --------------------
assert comb(9, 4) == 126 and comb(5, 4) == 5 and 4 * comb(5, 3) == 4 * 10 == 40
assert 126 - 5 - 40 == 81 and 6 * 81 == 486
cnt = 0
for ch in T:
    rest = [x for x in people if x != ch]
    assert len(rest) == 9 and sum(x in T for x in rest) == 5
    cnt += sum(1 for f in combinations(rest, 4) if sum(x in P for x in f) >= 2)
assert cnt == 486

# --- traps (as spoken) -------------------------------------------------------
assert 360 + 120 == 480                                  # stop at three parents
nochair = [c for c in combinations(people, 5) if sum(x in P for x in c) >= 2]
assert len(nochair) == 186 == 6 * 20 + 4 * 15 + 6 and 6 * 20 == 120 and 4 * 15 == 60  # forgot the chair
assert 6 * 20 * 5 + 4 * 15 * 5 + 6 * 5 == 930 and 6 * 20 * 5 == 600 and 4 * 15 * 5 == 300 and 6 * 5 == 30  # anyone chair
anychair = [(c, ch) for c in nochair for ch in c]
assert len(anychair) == 930
# 336: two parents first (6), then any three of the eight others (56), no chair
assert comb(8, 3) == 56 and 6 * 56 == 336
multi = {}
for pp in combinations(P, 2):
    others = [x for x in people if x not in pp]
    assert len(others) == 8
    for o in combinations(others, 3):
        key = frozenset(pp + o)
        multi[key] = multi.get(key, 0) + 1
assert sum(multi.values()) == 336
three_p = [k for k in multi if sum(x in P for x in k) == 3]
assert all(multi[k] == 3 for k in three_p)               # 3-parent committee counted 3 times
assert all(multi[k] == 6 for k in multi if sum(x in P for x in k) == 4)

# --- variant: team of 4 from 5 boys + 4 girls, >= 2 girls, a boy is captain -----
B = [f"B{i}" for i in range(5)]
G = [f"G{i}" for i in range(4)]
v = [(c, cap) for c in combinations(B + G, 4) if sum(x in G for x in c) >= 2
     for cap in c if cap in B]
assert len(v) == 140
assert comb(4, 2) == 6 and comb(5, 2) == 10 and 6 * 10 * 2 == 120
assert comb(4, 3) == 4 and comb(5, 1) == 5 and 4 * 5 * 1 == 20
assert 120 + 20 + 0 == 140
print("variant:", len(v))
print("all checks passed")
