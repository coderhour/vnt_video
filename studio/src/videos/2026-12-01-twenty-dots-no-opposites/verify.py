"""Checks for 2026-12-01-twenty-dots-no-opposites
(amc_practice_amc10_mock_test_template:c2-080).

Choose 4 of the 20 vertices of a regular 20-gon: no two neighbors, no two opposite.
Bank answer: index 1 = 1520.
"""
from itertools import combinations
from math import comb


def good(s, n, check_opp=True):
    for a, b in combinations(s, 2):
        d = (a - b) % n
        if d in (1, n - 1):
            return False
        if check_opp and d == n // 2:
            return False
    return True


def brute(n, k, check_opp=True):
    return sum(good(s, n, check_opp) for s in combinations(range(n), k))


N, K = 20, 4
ans = brute(N, K)
assert ans == 1520
choices = [1485, 1520, 1555, 2275, 2300]
assert choices.index(ans) == 1  # correct_index 1

# --- Solution 1, step 1: neighbor rule only, gap trick ---------------------
no_nb = brute(N, K, check_opp=False)
assert no_nb == 2275
# start vertex (20) x split 16 unchosen into 4 gaps >= 1 (15 spaces, 3 dividers) / 4
assert comb(15, 3) == 455
assert 20 * comb(15, 3) % 4 == 0 and 20 * comb(15, 3) // 4 == 2275
assert N * comb(16, 4) // 16 == 2275  # bank's formula, same number

# --- Solution 1, step 2: groups holding a given diameter {0,10} -------------
with_d0 = [s for s in combinations(range(N), K)
           if good(s, N, False) and 0 in s and 10 in s]
assert len(with_d0) == 79
# blocked 1, 9, 11, 19 -> arcs 2..8 and 12..18 of 7 dots each
arcA, arcB = range(2, 9), range(12, 19)
same_arc = comb(7, 2) - 6           # 21 pairs minus 6 neighbor pairs
assert same_arc == 15 and 2 * same_arc == 30 and 7 * 7 == 49 and 30 + 49 == 79
assert 79 * 10 == 790

# groups with two diameters (no neighbors): diameter pairs not side by side
def diam_count(s):
    return sum(1 for a, b in combinations(s, 2) if (a - b) % N == N // 2)

two_d = [s for s in combinations(range(N), K) if good(s, N, False) and diam_count(s) == 2]
one_d = [s for s in combinations(range(N), K) if good(s, N, False) and diam_count(s) == 1]
assert len(two_d) == 35 == comb(10, 2) - 10
assert len(one_d) == 720 == 790 - 2 * 35
bad = len(one_d) + len(two_d)
assert bad == 755 == 790 - 35
assert 2275 - 755 == 1520

# --- Solution 2: ten spokes, pick 4 spokes, each run of side-by-side spokes has 2 end choices
def runs(spokes, m=10):
    S = set(spokes)
    return sum(1 for d in S if (d - 1) % m not in S)

by_runs = {}
total = 0
for sp in combinations(range(10), 4):
    r = runs(sp)
    by_runs[r] = by_runs.get(r, 0) + 1
    total += 2 ** r
assert by_runs == {4: 25, 3: 100, 2: 75, 1: 10}
assert sum(by_runs.values()) == comb(10, 4) == 210
assert total == 400 + 800 + 300 + 20 == 1520
# where-from for each spoke count
assert 10 * comb(5, 3) // 4 == 25          # 6 unchosen spokes into 4 gaps
assert 10 * (comb(6, 2) - 5) == 100        # place the pair, then 2 apart in a row of 6
# 3+1: 10 * 5 = 50 ; 2+2: 10 * 5 / 2 = 25
assert 10 * 5 + 10 * 5 // 2 == 75

# forced end: each end of spoke d touches exactly one end of spoke d+1 (incl. 9 -> 0)
for d in range(10):
    e = (d + 1) % 10
    for x in (d, d + 10):
        touching = [y for y in (e, e + 10) if (x - y) % N in (1, N - 1)]
        assert len(touching) == 1

# --- Traps -------------------------------------------------------------------
assert 2275 - 790 == 1485                  # A: forgot to add back the double groups
assert 2275 - 720 - 2 * 35 == 1485         # same thing, bank wording
assert 2275 - 720 == 1555                  # C: only the exactly-one groups removed
assert no_nb == 2275                       # D: rule two forgotten
assert 2300 > 2275                         # E: more than the one-rule count, impossible
assert 20 * 1840 // 16 == 2300             # bank's slip story

# --- Variant: 4 of 12 vertices of a regular 12-gon ---------------------------
v = brute(12, 4)
assert v == 48
assert brute(12, 4, False) == 105 == 12 * comb(7, 3) // 4
v_d0 = [s for s in combinations(range(12), 4) if good(s, 12, False) and 0 in s and 6 in s]
assert len(v_d0) == 11 == 2 * (comb(3, 2) - 2) + 3 * 3
assert 6 * 11 == 66
assert comb(6, 2) - 6 == 9
v_two = [s for s in combinations(range(12), 4)
         if good(s, 12, False) and sum(1 for a, b in combinations(s, 2) if (a - b) % 12 == 6) == 2]
assert len(v_two) == 9
assert 105 - (66 - 9) == 48
assert 105 - 66 == 39                      # the variant's trap

print("all checks pass: answer 1520, variant 48")
