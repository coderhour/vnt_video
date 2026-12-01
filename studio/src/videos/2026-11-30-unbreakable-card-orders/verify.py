"""Verification for 2026-11-30-unbreakable-card-orders
(amc_practice_amc10_counting_template:c2-066). Run: python3 verify.py"""
from itertools import permutations
from math import factorial as f, prod


def breaks(p):
    """places k (1..n-1) where the first k cards are exactly 1..k"""
    return [k for k in range(1, len(p)) if max(p[:k]) == k]


def g_brute(n):
    return sum(1 for p in permutations(range(1, n + 1)) if not breaks(p))


# brute-force table of unbreakable counts
g = {n: g_brute(n) for n in range(1, 7)}
assert [g[n] for n in range(1, 7)] == [1, 1, 3, 13, 71, 461], g
ANSWER = g[6]
choices = [348, 455, 461, 467, 600]
assert choices.index(ANSWER) == 2  # bank correct_index = 2 (choice C)

# three-card list
assert sorted(p for p in permutations((1, 2, 3)) if not breaks(p)) == [(2, 3, 1), (3, 1, 2), (3, 2, 1)]
assert [p for p in permutations((1, 2)) if not breaks(p)] == [(2, 1)]

# Solution 1: split at the FIRST break -> g_n = n! - sum_{k<n} g_k (n-k)!
for n in range(2, 7):
    assert g[n] == f(n) - sum(g[k] * f(n - k) for k in range(1, n))
# on-screen rows
assert 24 - 1 * 6 - 1 * 2 - 3 * 1 == 13
assert 120 - 1 * 24 - 1 * 6 - 3 * 2 - 13 * 1 == 71
six_terms = [1 * 120, 1 * 24, 3 * 6, 13 * 2, 71 * 1]
assert six_terms == [120, 24, 18, 26, 71] and sum(six_terms) == 259
assert 720 - 259 == 461
# brute check: orders whose first break is at k number g_k (6-k)!
for k in range(1, 6):
    cnt = sum(1 for p in permutations(range(1, 7)) if breaks(p) and breaks(p)[0] == k)
    assert cnt == g[k] * f(6 - k)


# Solution 2: inclusion-exclusion over sets of break places
def comps(n):
    for m in range(1 << (n - 1)):
        parts, c = [], 1
        for i in range(n - 1):
            if m >> i & 1:
                parts.append(c); c = 1
            else:
                c += 1
        parts.append(c)
        yield parts


T = {}
for parts in comps(6):
    T[len(parts) - 1] = T.get(len(parts) - 1, 0) + prod(f(x) for x in parts)
assert T == {0: 720, 1: 372, 2: 152, 3: 48, 4: 10, 5: 1}, T
# grouped by piece sizes (on screen)
assert 120 + 48 + 36 + 48 + 120 == 372
assert 3 * 24 + 6 * 12 + 8 == 152       # sizes {1,1,4} x3, {1,2,3} x6, {2,2,2} x1
assert 4 * 6 + 6 * 4 == 48              # {1,1,1,3} x4, {1,1,2,2} x6
assert 5 * 2 == 10                      # {1,1,1,1,2} x5
assert 720 - 372 + 152 - 48 + 10 - 1 == 461
# brute: requiring breaks at 2 and 4 -> 8 orders
assert sum(1 for p in permutations(range(1, 7)) if {2, 4} <= set(breaks(p))) == 8

# examples on screen
assert breaks((3, 1, 2, 5, 6, 4)) == [3]
assert breaks((2, 4, 1, 6, 3, 5)) == []
assert breaks((1, 2, 3, 4, 5, 6)) == [1, 2, 3, 4, 5]
assert breaks((2, 1, 3, 4, 5, 6)) == [2, 3, 4, 5]

# Traps
assert 720 - sum(f(k) * f(6 - k) for k in range(1, 6)) == 348   # A: stop after one-break totals
assert 720 - f(5) == 600                                          # E: only "starts with card 1"
assert sum(1 for p in permutations(range(1, 7)) if p[0] == 1) == 120
# B: drop one of the two sixes in the five-card step -> 77, then 455
g5_bad = 120 - 24 - 6 - 13
assert g5_bad == 77 and 720 - 120 - 24 - 18 - 26 - g5_bad == 455
# D: a slip in the six-card step only: 2 x 6 instead of 3 x 6 for the after-three group -> 12 instead of 18
assert 720 - 120 - 24 - 2 * 6 - 26 - 71 == 467
# (NOT "missing 3,2,1 in the three-card list": with g3 = 2 the error carries on, g4 = 14, g5 = 72, giving 464)
g3b = 2; g4b = 24 - 6 - 2 - g3b; g5b = 120 - 24 - 6 - 2 * g3b - g4b
assert (g4b, g5b, 720 - 120 - 24 - 6 * g3b - 2 * g4b - g5b) == (14, 72, 464)

# Variant: exactly one break among 6 cards
v_brute = sum(1 for p in permutations(range(1, 7)) if len(breaks(p)) == 1)
v_terms = [g[k] * g[6 - k] for k in range(1, 6)]
assert v_terms == [71, 13, 9, 13, 71]
assert sum(v_terms) == v_brute == 177
assert v_brute not in choices

print("all checks pass: answer", ANSWER, "variant", v_brute)
