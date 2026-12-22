"""Verify every number in 2026-12-22-one-clean-cut.

Question (amc_practice_amc10_mock_test_template:c2-149): cards 1..6 in a row; a gap is a clean
cut if every card left of it is smaller than every card right of it. How many of the 720 orders
have exactly one clean cut?  Answer 177 (choice C, correct_index 2).
"""
from itertools import permutations, combinations
from math import factorial as f


def cuts(p):
    """Positions k (1..n-1) with a clean cut after the first k cards."""
    n = len(p)
    return [k for k in range(1, n) if max(p[:k]) < min(p[k:])]


def brute_by_cuts(n):
    tally = {}
    for p in permutations(range(1, n + 1)):
        c = len(cuts(p))
        tally[c] = tally.get(c, 0) + 1
    return tally


# --- main answer by brute force -------------------------------------------------------------
t6 = brute_by_cuts(6)
assert sum(t6.values()) == 720
assert t6[1] == 177
choices = [93, 168, 177, 259, 461]
assert choices.index(t6[1]) == 2  # bank correct_index

# A clean cut after k means the first k cards are exactly 1..k
for p in permutations(range(1, 7)):
    for k in cuts(p):
        assert sorted(p[:k]) == list(range(1, k + 1))
    for k in range(1, 6):
        if sorted(p[:k]) == list(range(1, k + 1)):
            assert k in cuts(p)

# --- g_k = cut-free orders of k cards ------------------------------------------------------
g_brute = {k: brute_by_cuts(k).get(0, 0) for k in range(1, 7)}
assert [g_brute[k] for k in range(1, 7)] == [1, 1, 3, 13, 71, 461]

# 3 cards listed: 123, 132, 213, 231, 312, 321
three = {p: cuts(p) for p in permutations((1, 2, 3))}
assert three[(1, 2, 3)] == [1, 2]
assert three[(1, 3, 2)] == [1]
assert three[(2, 1, 3)] == [2]
assert [p for p, c in three.items() if not c] == [(2, 3, 1), (3, 1, 2), (3, 2, 1)]
# 2 cards: 12 has a cut, 21 does not
assert cuts((1, 2)) == [1] and cuts((2, 1)) == []

# Solution 1 table: split each order at its FIRST clean cut: k! = sum_j g_j (k-j)! + g_k
g = {}
for k in range(1, 7):
    g[k] = f(k) - sum(g[j] * f(k - j) for j in range(1, k))
assert g == g_brute
# on-screen sums
assert 1 * 6 + 1 * 2 + 3 * 1 == 11 and 24 - 11 == 13           # g4
assert 1 * 24 + 1 * 6 + 3 * 2 + 13 * 1 == 49 and 120 - 49 == 71  # g5
assert 1 * 120 + 1 * 24 + 3 * 6 + 13 * 2 + 71 * 1 == 259 and 720 - 259 == 461  # g6 (trap E)
# brute-force check of the first-cut split for 4 and 5 cards
for n in (4, 5):
    first = {}
    for p in permutations(range(1, n + 1)):
        c = cuts(p)
        first[c[0] if c else 0] = first.get(c[0] if c else 0, 0) + 1
    for j in range(1, n):
        assert first[j] == g[j] * f(n - j)

# exactly one cut, after k: left = 1..k cut-free, right = k+1..6 cut-free
one_at = {k: 0 for k in range(1, 6)}
for p in permutations(range(1, 7)):
    c = cuts(p)
    if len(c) == 1:
        one_at[c[0]] += 1
assert [one_at[k] for k in range(1, 6)] == [g[k] * g[6 - k] for k in range(1, 6)] == [71, 13, 9, 13, 71]
assert 71 + 13 + 9 + 13 + 71 == 177

# Mirror: reverse the row and swap x -> 7 - x; a cut after k becomes a cut after 6 - k
for p in permutations(range(1, 7)):
    m = tuple(7 - x for x in reversed(p))
    assert sorted(cuts(m)) == sorted(6 - k for k in cuts(p))
assert 2 * (71 + 13) + 9 == 177

# --- Solution 2: cross out (inclusion-exclusion) for cut-free counts -------------------------
def ie_terms(n):
    """S_m = sum over m-sets of cut spots of the product of block factorials."""
    terms = []
    for m in range(1, n):
        s = 0
        for S in combinations(range(1, n), m):
            edges = (0,) + S + (n,)
            prod = 1
            for a, b in zip(edges, edges[1:]):
                prod *= f(b - a)
            s += prod
        terms.append(s)
    return terms

# 4 cards: cut after 1 -> 1!*3! = 6, after 2 -> 2!*2! = 4, after 3 -> 6; pairs 2,2,2; all three 1
assert [f(1) * f(3), f(2) * f(2), f(3) * f(1)] == [6, 4, 6]
assert ie_terms(4) == [16, 6, 1]
assert 16 - 6 + 1 == 11 and 24 - 11 == 13
# brute: orders of 4 with a cut after k
for k, want in zip((1, 2, 3), (6, 4, 6)):
    assert sum(1 for p in permutations(range(1, 5)) if k in cuts(p)) == want
# 5 cards
assert ie_terms(5) == [72, 30, 8, 1]
assert 72 - 30 + 8 - 1 == 49 and 120 - 49 == 71

# --- traps -----------------------------------------------------------------------------------
assert 71 + 13 + 9 == 93                       # A: counts k and 6-k once
assert 2 * (71 + 13) == 168                    # B: forgets the middle cut 3|3
assert 720 - 461 == 259 == t6[1] + sum(v for c, v in t6.items() if c >= 2)  # D: at least one cut
assert t6[0] == 461                            # E: no cut at all
# hook: "no clean cut at all, or at least one?" -> no cut wins, 461 > 259
assert t6[0] > 720 - t6[0]
# a cut after 3 alone (ignoring "exactly one") would be 3!*3! = 36: the "exactly" needs 3 x 3
assert f(3) * f(3) == 36 and 3 * 3 == 9

# --- variant: five cards, exactly one clean cut ----------------------------------------------
t5 = brute_by_cuts(5)
assert t5[1] == 32
assert g[1] * g[4] + g[2] * g[3] + g[3] * g[2] + g[4] * g[1] == 13 + 3 + 3 + 13 == 32
assert sum(t5.values()) == 120 and t5[0] == 71

print("exactly one cut (6 cards):", t6[1], "| tally:", t6)
print("g:", g)
print("variant (5 cards, exactly one cut):", t5[1])
print("all checks pass")

# --- examples shown on screen ----------------------------------------------------------------
assert cuts((2, 1, 5, 3, 6, 4)) == [2]          # 'asked' row: only the gap after the 1
assert max((2, 1, 5)) > min((3, 6, 4))           # gap after the 5 fails (5 > 3)
assert cuts((1, 2, 3, 4)) == [1, 2, 3]           # the row with all three cuts (Solution 2)
# Thumb row 3 1 2 | 6 4 5 has exactly one cut (after 3)
assert cuts((3, 1, 2, 6, 4, 5)) == [3]
print("examples ok")
# Solution 2 breakdowns shown on screen (5 cards)
assert [f(k) * f(5 - k) for k in range(1, 5)] == [24, 12, 12, 24]
assert [f(i) * f(j - i) * f(5 - j) for i, j in combinations(range(1, 5), 2)] == [6, 4, 6, 4, 4, 6]
assert [f(i) * f(j - i) * f(k - j) * f(5 - k) for i, j, k in combinations(range(1, 5), 3)] == [2, 2, 2, 2]
# trap D breakdown: first cut after j in 6 cards = g_j * (6-j)!
assert [g[j] * f(6 - j) for j in range(1, 6)] == [120, 24, 18, 26, 71]
print("breakdowns ok")
