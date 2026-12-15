"""verify.py for 2026-12-15-three-seats-spaced-out (amc_practice_amc10_mock_test_template:c3-027)."""
from itertools import combinations, product
from math import comb

def count(n, gap, mod=3):
    return sum(1 for x, y, z in combinations(range(1, n + 1), 3)
               if y - x >= gap and z - y >= gap and (x + y + z) % mod == 0)

choices = [680, 736, 848, 981, 1360]
correct_index = 0
ans = count(30, 4)
assert ans == 680 == choices[correct_index], ans

# squeeze: x, y-3, z-6 is a bijection onto 3-subsets of 1..24, sum drops by 9
valid = [(x, y, z) for x, y, z in combinations(range(1, 31), 3) if y - x >= 4 and z - y >= 4]
squeezed = {(x, y - 3, z - 6) for x, y, z in valid}
assert squeezed == set(combinations(range(1, 25), 3))
assert len(valid) == comb(24, 3) == 2024
assert 3 + 6 == 9 and 9 % 3 == 0
# example spoken: 4, 8, 27 -> 4, 5, 21 ; totals 39 and 30
assert (4, 8, 27) in valid and sum((4, 8, 27)) == 39 and (4, 5, 21) == (4, 8 - 3, 27 - 6) and sum((4, 5, 21)) == 30
# asked-scene example: 4 and 8 are allowed (gap exactly 4)
assert 8 - 4 == 4

# piles of 1..24 by remainder: 8 each
piles = {r: [k for k in range(1, 25) if k % 3 == r] for r in range(3)}
assert all(len(p) == 8 for p in piles.values())
# remainder mixes: three same and one-of-each work; all six "two same + one other" mixes miss
for a, b, c in [(0, 0, 0), (1, 1, 1), (2, 2, 2), (0, 1, 2)]:
    assert (a + b + c) % 3 == 0
bad_mixes = [(r, r, s) for r in range(3) for s in range(3) if s != r]
assert len(bad_mixes) == 6 and all((a + b + c) % 3 != 0 for a, b, c in bad_mixes)
assert comb(8, 3) == 56 and 3 * 56 == 168 and 8 ** 3 == 512 and 168 + 512 == 680
# same count by brute force on 1..24
assert sum(1 for t in combinations(range(1, 25), 3) if sum(t) % 3 == 0) == 680

# Solution 2: complement
assert comb(8, 2) == 28 and 24 - 8 == 16 and 3 * 28 * 16 == 1344 and 2024 - 1344 == 680
assert sum(1 for t in combinations(range(1, 25), 3) if len({k % 3 for k in t}) == 2) == 1344

# traps (bank choice_notes stories, as spoken)
assert comb(10, 3) == 120 and 3 * 120 + 1000 == 1360 == choices[4]
assert sum(1 for t in combinations(range(1, 31), 3) if sum(t) % 3 == 0) == 1360  # gap rule ignored
assert 30 - 3 == 27 and comb(9, 3) == 84 and 3 * 84 == 252 and 9 ** 3 == 729 and 252 + 729 == 981 == choices[3]
assert 2 * 168 == 336 and 336 + 512 == 848 == choices[2]
assert 4 * 56 == 224 and 224 + 512 == 736 == choices[1]

# variant: gaps at least 7, 1..30, sum divisible by 3
v = count(30, 7)
assert 6 + 12 == 18 and 30 - 12 == 18
assert comb(6, 3) == 20 and 3 * 20 == 60 and 6 ** 3 == 216 and 60 + 216 == 276
assert v == 276, v
print("OK: answer", ans, "(choice A), variant", v)
