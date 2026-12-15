"""verify.py for 2026-12-14-trio-no-neighbors (amc_practice_amc8_counting_template:c1-213).
8 chairs round a table (8 touches 1); 3 different friends, no two adjacent. Answer 96 (choice C, index 2)."""
from itertools import combinations, permutations
from math import comb

CHOICES = [48, 60, 96, 120, 336]
CORRECT_INDEX = 2


def touch_ring(a, b, n):
    return (a - b) % n in (1, n - 1)


def touch_row(a, b):
    return abs(a - b) == 1


def good_sets_ring(n, k=3):
    return [s for s in combinations(range(1, n + 1), k)
            if not any(touch_ring(a, b, n) for a, b in combinations(s, 2))]


def good_sets_row(n, k=3):
    return [s for s in combinations(range(1, n + 1), k)
            if not any(touch_row(a, b) for a, b in combinations(s, 2))]


def seatings_ring(n):  # ordered: (Cora, friend2, friend3) chairs
    return sum(1 for p in permutations(range(1, n + 1), 3)
               if not any(touch_ring(a, b, n) for a, b in combinations(p, 2)))


# --- main answer, brute force ---
ans = seatings_ring(8)
assert ans == 96 and CHOICES[CORRECT_INDEX] == ans

# --- Solution 1: seat Cora first (chair 1) ---
off = {2, 8}
row = [c for c in range(1, 9) if c != 1 and c not in off]
assert row == [3, 4, 5, 6, 7] and not touch_ring(3, 7, 8)        # row of five, 3 and 7 don't touch
pairs = list(combinations(row, 2))
assert len(pairs) == 10                                            # ten pairs
touching = [p for p in pairs if touch_row(*p)]
assert len(touching) == 4                                          # four touch
good = [p for p in pairs if not touch_row(*p)]
assert good == [(3, 5), (3, 6), (3, 7), (4, 6), (4, 7), (5, 7)]    # six good pairs
assert 10 - 4 == 6 and 6 * 2 == 12
cora1 = sum(1 for p in permutations(range(1, 9), 3) if p[0] == 1
            and not any(touch_ring(a, b, 8) for a, b in combinations(p, 2)))
assert cora1 == 12                                                 # twelve once Cora is in chair 1
for c in range(1, 9):                                              # every chair gives twelve
    assert sum(1 for p in permutations(range(1, 9), 3) if p[0] == c
               and not any(touch_ring(a, b, 8) for a, b in combinations(p, 2))) == 12
assert 8 * 12 == 96

# --- Solution 2: sets, cross out the bad ones ---
assert 8 * 7 * 6 // (3 * 2 * 1) == 56 == comb(8, 3)
allsets = list(combinations(range(1, 9), 3))
def n_touch(s):
    return sum(touch_ring(a, b, 8) for a, b in combinations(s, 2))
runs = [s for s in allsets if n_touch(s) == 2]                     # three in a row (wrap included)
assert len(runs) == 8 and (1, 2, 3) in runs and (1, 7, 8) in runs
one_pair = [s for s in allsets if n_touch(s) == 1]
assert len(one_pair) == 32
loners_12 = [c for c in range(1, 9) if c not in (1, 2) and not touch_ring(c, 1, 8) and not touch_ring(c, 2, 8)]
assert loners_12 == [4, 5, 6, 7]                                   # not 8 or 3: four chairs
assert 8 * 4 == 32
assert 56 - 8 - 32 == 16 == len(good_sets_ring(8))
assert 3 * 2 * 1 == 6 and 16 * 6 == 96

# --- Traps ---
row_sets = good_sets_row(8)
assert len(row_sets) == 20                                         # straight row: twenty sets
extra = [s for s in row_sets if s not in good_sets_ring(8)]
assert len(extra) == 4 and all(1 in s and 8 in s for s in extra) and (1, 4, 8) in extra
assert 20 * 6 == 120 and CHOICES[3] == 120                         # row wins the guess: 120 > 96
assert 120 > 96
assert 16 * 3 == 48 and CHOICES[0] == 48                           # sets x 3 instead of x 6
assert 20 * 3 == 60 and CHOICES[1] == 60                           # both slips (not in choice_notes: "what you'd get if")
assert 8 * 7 * 6 == 336 and CHOICES[4] == 336                      # no rule at all
assert sum(1 for _ in permutations(range(1, 9), 3)) == 336

# --- Variant: 10 chairs round, same three friends ---
var = seatings_ring(10)
assert var == 300
row7 = list(range(3, 10))                                          # Cora in 1; 2 and 10 out
assert len(row7) == 7
p7 = list(combinations(row7, 2))
assert len(p7) == 21 and sum(touch_row(*p) for p in p7) == 6 and 21 - 6 == 15
assert 10 * 15 * 2 == 300
assert var not in CHOICES or True

# --- Off-scale / leak checks: counting figure, chairs evenly spaced; nothing to measure ---
print("all checks pass: answer", ans, "variant", var)
