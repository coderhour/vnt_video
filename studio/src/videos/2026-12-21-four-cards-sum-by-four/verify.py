"""Checks for 2026-12-21-four-cards-sum-by-four (amc_practice_amc10_mixed_template:c4-018)."""
from itertools import combinations, combinations_with_replacement
from math import comb
from collections import Counter

N = list(range(1, 13))
good = [c for c in combinations(N, 4) if sum(c) % 4 == 0]
ANSWER = len(good)
assert ANSWER == 126
choices = [108, 117, 124, 126, 135]
assert choices.index(ANSWER) == 3  # correct_index 3 (D)

# example on screen
assert sum((1, 2, 5, 8)) == 16 and 16 % 4 == 0
assert [x % 4 for x in (1, 2, 5, 8)] == [1, 2, 1, 0] and (1 + 2 + 1 + 0) == 4

# remainder groups
groups = {r: [n for n in N if n % 4 == r] for r in range(4)}
assert groups == {0: [4, 8, 12], 1: [1, 5, 9], 2: [2, 6, 10], 3: [3, 7, 11]}

# Solution 1: patterns (multisets of remainders, at most 3 of each)
pats = [p for p in combinations_with_replacement(range(4), 4)
        if sum(p) % 4 == 0 and max(Counter(p).values()) <= 3]
assert sorted(pats) == sorted([(0, 0, 1, 3), (0, 0, 2, 2), (0, 1, 1, 2),
                               (0, 2, 3, 3), (1, 1, 3, 3), (1, 2, 2, 3)])
# 0,0,0,0 would be the only 3-zero option and is impossible (only three zeros)
assert all(p.count(0) <= 2 for p in pats)
# no zeros -> sum must be 8 (4 needs 1111, 12 needs 3333)
assert all(sum(p) == 8 for p in pats if 0 not in p)
# one zero: other three add to 4 or 8
assert sorted(sum(p) for p in pats if p.count(0) == 1) == [4, 8]
assert comb(3, 1) == 3 and comb(3, 2) == 3

def ways(p, size=3):
    out = 1
    for r, k in Counter(p).items():
        out *= comb(size, k)
    return out

pc = {p: ways(p) for p in pats}
assert pc == {(0, 0, 1, 3): 27, (0, 0, 2, 2): 9, (0, 1, 1, 2): 27,
              (0, 2, 3, 3): 27, (1, 1, 3, 3): 9, (1, 2, 2, 3): 27}
for p in pats:  # brute force each pattern
    assert pc[p] == sum(1 for c in good if tuple(sorted(x % 4 for x in c)) == p)
assert 4 * 27 == 108 and 108 + 9 + 9 == 126

# Solution 2: odd / even
odd = [n for n in N if n % 2]; even = [n for n in N if n % 2 == 0]
assert all(sum(1 for x in c if x % 2) % 2 == 0 for c in good)
odd_pairs = list(combinations(odd, 2)); even_pairs = list(combinations(even, 2))
assert sum(1 for p in odd_pairs if sum(p) % 4 == 0) == 9   # one from each odd group
assert sum(1 for p in odd_pairs if sum(p) % 4 == 2) == 6   # same group
assert sum(1 for p in even_pairs if sum(p) % 4 == 0) == 6  # same group
assert sum(1 for p in even_pairs if sum(p) % 4 == 2) == 9  # one from each
assert (1 + 3) % 4 == 0 and (1 + 5) % 4 == 2 and (4 + 8) % 4 == 0 and (2 + 4) % 4 == 2
two_two = sum(1 for c in good if sum(x % 2 for x in c) == 2)
assert two_two == 9 * 6 + 6 * 9 == 108
four_odd = sum(1 for c in good if all(x % 2 for x in c))
four_even = sum(1 for c in good if not any(x % 2 for x in c))
assert four_odd == 9 and four_even == 9
assert (1 + 1 + 1 + 3) % 4 == 2 and (1 + 3 + 3 + 3) % 4 == 2 and (1 + 1 + 3 + 3) % 4 == 0
assert (2 + 0 + 0 + 0) % 4 == 2 and (2 + 2 + 2 + 0) % 4 == 2 and (2 + 2 + 0 + 0) % 4 == 0
assert 108 + 9 + 9 == ANSWER

# traps
assert comb(12, 4) == 495 == 12 * 11 * 10 * 9 // 24 and 4 * 3 * 2 * 1 == 24
assert round(495 / 4) == 124 and 495 / 4 == 123.75
assert ANSWER - 9 - 9 == 108   # A: skips both nine-way patterns
assert ANSWER - 9 == 117       # B: misses one nine-way pattern
assert ANSWER + 9 == 135       # E: counts one nine-way pattern twice

# Variant: 1..8
V = list(range(1, 9))
vgood = [c for c in combinations(V, 4) if sum(c) % 4 == 0]
assert len(vgood) == 18
vpats = [p for p in combinations_with_replacement(range(4), 4)
         if sum(p) % 4 == 0 and max(Counter(p).values()) <= 2]
assert sorted(vpats) == sorted(pats)  # same six patterns
vc = {p: ways(p, 2) for p in vpats}
assert sorted(vc.values()) == [1, 1, 4, 4, 4, 4]
for p in vpats:
    assert vc[p] == sum(1 for c in vgood if tuple(sorted(x % 4 for x in c)) == p)
assert comb(2, 1) == 2 and comb(2, 2) == 1 and 1 * 2 * 2 == 4 and 4 * 4 == 16 and 16 + 1 + 1 == 18
assert comb(8, 4) == 70
print("all checks pass: answer", ANSWER, "variant", len(vgood))
