"""Verify every number in 2026-12-21-last-digit-on-top (amc_practice_amc8_counting_template:c1-120)."""
from itertools import product, combinations
from math import comb

choices = [36, 45, 84, 100, 120]
correct_index = 4

nums = [(a, b, c) for a, b, c in product(range(10), repeat=3) if a >= 1]
good = [(a, b, c) for a, b, c in nums if c > a + b]
ans = len(good)
assert ans == 120 == choices[correct_index]

# asked / solution examples
assert 7 > 2 + 1                     # score 217 (sol2)
assert (1, 0, 9) in good             # 109 counts
assert (2, 1, 3) not in good         # 213 ties, doesn't count

# Solution 1: rows by last digit
rows = {c: sum(1 for a, b, cc in good if cc == c) for c in range(10)}
assert rows[0] == rows[1] == 0
assert [n for n in good if n[2] == 2] == [(1, 0, 2)]  # only 102
assert sorted(100*a+10*b+c for a, b, c in good if c == 3) == [103, 113, 203]
# a front sum s (first digit >= 1) fits s ways
for s in range(1, 9):
    assert sum(1 for a in range(1, 10) for b in range(10) if a + b == s) == s
assert rows[4] == 1 + 2 + 3 == 6
assert [rows[c] for c in range(2, 10)] == [1, 3, 6, 10, 15, 21, 28, 36]
assert all(rows[c] == comb(c, 2) for c in range(10))
assert 1 + 3 + 6 + 10 == 20
assert 15 + 21 == 36 and 28 + 36 == 64
assert 20 + 36 + 64 == 120

# Solution 2: number <-> three different digits (first-1, first+middle, last), strictly increasing
def code(a, b, c):
    return (a - 1, a + b, c)
codes = [code(*n) for n in good]
assert all(x < y < z for x, y, z in codes)
assert len(set(codes)) == 120
assert set(codes) == set(combinations(range(10), 3))
assert code(2, 1, 7) == (1, 3, 7)
# going back from {2, 5, 9}
x, y, z = 2, 5, 9
a = x + 1; b = y - a; c = z
assert (a, b, c) == (3, 2, 9) and a + b == 5 < 9 and (a, b, c) in good
assert 10 * 9 * 8 == 720 and 720 // 6 == 120 == comb(10, 3)

# Traps (none in bank choice_notes -> all worded "That's what you'd get if you...")
assert rows[9] == 36                                                   # A: only last digit nine
ties = sum(1 for a, b, c in nums if c == a + b)
assert ties == 45                                                      # B: counted ONLY the ties (spoken: "counted only the ties"); wins + ties would be 165
assert ties + len(good) == 165 != ties
no_zero_mid = sum(1 for a, b, c in good if b != 0)
assert no_zero_mid == 84                                               # C: middle digit never zero
assert (1, 0, 9) in good and (1, 0, 9) not in [n for n in good if n[1] != 0]
assert rows[6] + rows[7] + rows[8] + rows[9] == 36 + 28 + 21 + 15 == 100  # D: only last digits 6..9

# Variant: first digit greater than the sum of the other two
var = [(a, b, c) for a, b, c in nums if a > b + c]
assert len(var) == 165
assert (1, 0, 0) in var                         # 100 already works
assert (4, 1, 2) in var                         # 412: 4 > 1 + 2
vrows = [sum(1 for n in var if n[0] == a) for a in range(1, 10)]
assert vrows == [1, 3, 6, 10, 15, 21, 28, 36, 45]
assert sum(vrows) == 165 == comb(11, 3)
assert 165 not in choices

print("OK: answer", ans, "variant", len(var))
