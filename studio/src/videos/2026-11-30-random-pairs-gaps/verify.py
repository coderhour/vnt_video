"""Verify amc_practice_amc10_counting_template:c3-013 (random pairing of 8 points, gaps covered by exactly 2 segments)."""
from fractions import Fraction as F
from math import comb, factorial


def pairings(pts):
    if not pts:
        yield []
        return
    a, rest = pts[0], pts[1:]
    for i, b in enumerate(rest):
        for p in pairings(rest[:i] + rest[i + 1:]):
            yield [(a, b)] + p


def crossings(p, k):
    """segments covering gap (P_k, P_{k+1})"""
    return sum(1 for a, b in p if min(a, b) <= k < max(a, b))


def expected(n, target):
    ps = list(pairings(list(range(1, n + 1))))
    per_gap = [sum(1 for p in ps if crossings(p, k) == target) for k in range(1, n)]
    return len(ps), per_gap, F(sum(per_gap), len(ps))


# --- main question ---
total, per_gap, E = expected(8, 2)
assert total == 105 == 7 * 5 * 3
assert per_gap == [0, 90, 0, 72, 0, 90, 0], per_gap
assert sum(per_gap) == 252
assert E == F(12, 5)
choices = [F(12, 7), F(72, 35), F(74, 35), F(76, 35), F(12, 5)]
assert choices.index(E) == 4  # correct_index 4 -> E

# parity: crossings at gap k always have the parity of k
for p in pairings(list(range(1, 9))):
    for k in range(1, 8):
        assert crossings(p, k) % 2 == k % 2

# solution 1 pieces
assert 105 - 15 == 90 and 5 * 3 == 15            # P1-P2 paired: other 6 pair in 15 ways
assert comb(4, 2) * comb(4, 2) * 2 == 72
# solution 2 pieces (probabilities + complement at gap 4)
assert F(1) - F(1, 7) == F(6, 7)
all_cross = factorial(4)            # 24
none_cross = 3 * 3                  # 9
assert 105 - all_cross - none_cross == 72
assert F(72, 105) == F(24, 35)
assert F(6, 7) + F(24, 35) + F(6, 7) == F(12, 5)
# gap-4 distribution check
c4 = {}
for p in pairings(list(range(1, 9))):
    c = crossings(p, 4)
    c4[c] = c4.get(c, 0) + 1
assert c4 == {0: 9, 2: 72, 4: 24}, c4

# traps
assert F(6, 7) + F(6, 7) == F(12, 7)                                   # A: forget middle gap
assert F(6, 7) + F(comb(4, 2) ** 2, 105) + F(6, 7) == F(72, 35)        # B: forget the 2! matching
assert F(5, 7) + F(24, 35) + F(5, 7) == F(74, 35)                      # C: 5/7 outer gaps
assert factorial(4) * factorial(2) == 48
assert F(6, 7) + F(48, 105) + F(6, 7) == F(76, 35)                     # D: 48 middle pairings

# sample pairings used on screen
sample = [(1, 3), (2, 6), (4, 5), (7, 8)]
assert [crossings(sample, k) for k in range(1, 8)] == [1, 2, 1, 2, 1, 0, 1]
mid_two = [(1, 2), (3, 5), (4, 6), (7, 8)]
assert crossings(mid_two, 4) == 2
assert crossings([(1, 2), (3, 6), (4, 5), (7, 8)], 4) == 2
assert crossings([(1, 5), (2, 6), (3, 7), (4, 8)], 4) == 4
assert crossings([(1, 2), (3, 4), (5, 6), (7, 8)], 4) == 0

# --- variant: 6 points, gaps covered by exactly ONE segment ---
total6, per6, E6 = expected(6, 1)
assert total6 == 15 == 5 * 3
assert per6 == [15, 0, 9, 0, 15], per6
assert 3 * 3 == 9 and F(9, 15) == F(3, 5)
assert E6 == F(13, 5) == 1 + 1 + F(3, 5)

print("all checks pass: answer 12/5 (E); variant 13/5")
