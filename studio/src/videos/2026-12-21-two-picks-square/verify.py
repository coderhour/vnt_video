"""Verify 2026-12-21-two-picks-square (amc_practice_amc8_mock_test_template:c2-671)."""
from fractions import Fraction as F
from itertools import combinations
from math import isqrt, comb

def sq(n): return isqrt(n) ** 2 == n

def leftover(n):
    """n divided by the biggest square that divides it (square-free part)."""
    best = 1
    for k in range(1, isqrt(n) + 1):
        if n % (k * k) == 0:
            best = k * k
    return n // best

def solve(N):
    pairs = list(combinations(range(1, N + 1), 2))
    good = [p for p in pairs if sq(p[0] * p[1])]
    return pairs, good

choices = [F(7, 190), F(9, 190), F(11, 190), F(13, 190), F(3, 38)]
pairs, good = solve(20)
assert len(pairs) == 190 == 20 * 19 // 2 and 20 * 19 == 380
assert len(good) == 11
ans = F(len(good), len(pairs))
assert ans == F(11, 190) and choices.index(ans) == 2  # correct_index 2 (choice C)
assert ans.numerator == 11 and ans.denominator == 190  # doesn't simplify
assert len(set(choices)) == 5

# Leftover examples as spoken
assert 18 == 9 * 2 and leftover(18) == 2
assert 12 == 4 * 3 and leftover(12) == 3
assert leftover(7) == 7 and leftover(16) == 1
# Rule: product square <=> equal leftovers (brute over 1..200, a != b and a == b)
for a in range(1, 201):
    for b in range(1, 201):
        assert sq(a * b) == (leftover(a) == leftover(b))
# Leftovers have no repeated prime factor
for n in range(1, 201):
    L = leftover(n)
    assert all(L % (p * p) for p in range(2, L + 1))

groups = {}
for n in range(1, 21):
    groups.setdefault(leftover(n), []).append(n)
assert groups[1] == [1, 4, 9, 16]
assert groups[2] == [2, 8, 18]
assert groups[3] == [3, 12]
assert groups[5] == [5, 20]
others = [k for k, v in groups.items() if k not in (1, 2, 3, 5)]
assert all(len(groups[k]) == 1 for k in others)
assert sorted(groups[k][0] for k in others) == [6, 7, 10, 11, 13, 14, 15, 17, 19]
assert comb(4, 2) == 6 and 4 * 3 // 2 == 6 and comb(3, 2) == 3 and comb(2, 2) == 1
assert 6 + 3 + 1 + 1 == 11
assert sum(comb(len(v), 2) for v in groups.values()) == 11

# Solution 2: square by square, products up to 19*20 = 380
assert 19 * 20 == 380 and 19 ** 2 == 361 and 20 ** 2 == 400
by_sq = {}
for a, b in good:
    by_sq.setdefault(a * b, []).append((a, b))
assert by_sq == {4: [(1, 4)], 9: [(1, 9)], 16: [(1, 16), (2, 8)],
                 36: [(2, 18), (3, 12), (4, 9)], 64: [(4, 16)], 100: [(5, 20)],
                 144: [(8, 18), (9, 16)]}, by_sq
assert [len(by_sq[s]) for s in sorted(by_sq)] == [1, 1, 2, 3, 1, 1, 2]
assert 1 + 1 + 2 + 3 + 1 + 1 + 2 == 11
# every other square 1..361 has no pair of different numbers <= 20
for k in range(1, 20):
    s = k * k
    if s not in by_sq:
        assert not [(a, s // a) for a in range(1, 21) if s % a == 0 and a < s // a <= 20]
assert 14 * 14 == 196  # same number twice, not allowed
assert sq(4 * 9) and 4 * 9 == 36

# Traps
assert 6 + 3 == 9                     # B: only leftover-one and leftover-two groups (bank note)
assert 6 + 1 == 7                     # A: squares-with-squares (6) plus only 2 x 8
assert len([p for p in good if sq(p[0]) and sq(p[1])]) == 6
assert 2 * 8 == 16
assert F(3, 38) == F(15, 190) and 3 * 5 == 15 and 38 * 5 == 190 and 15 - 11 == 4  # E
assert 13 - 11 == 2                   # D
assert F(11, 380) not in choices      # mixing ordered total with unordered good pairs
assert F(22, 380) == ans              # ordered both ways: same answer

# Variant: 1..15
vp, vg = solve(15)
assert len(vp) == 105 == 15 * 14 // 2
vgroups = {}
for n in range(1, 16):
    vgroups.setdefault(leftover(n), []).append(n)
assert vgroups[1] == [1, 4, 9] and vgroups[2] == [2, 8] and vgroups[3] == [3, 12] and vgroups[5] == [5]
assert 3 + 1 + 1 == 5 == len(vg)
assert F(len(vg), len(vp)) == F(5, 105) == F(1, 21)
assert F(1, 21) not in choices
print("all checks pass: answer 11/190 (C), variant 1/21")
