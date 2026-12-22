"""Checks for 2026-12-22-gcd-sum-to-720 (amc_practice_amc10_mock_test_template:c2-050).
gcd(1,720) + gcd(2,720) + ... + gcd(720,720). Answer 9072 (choice B)."""
from math import gcd

N = 720
total = sum(gcd(k, N) for k in range(1, N + 1))
assert total == 9072
choices = [3780, 9072, 12096, 21600, 43200]
assert choices.index(total) == 1  # bank correct_index

# Hook: over 10,000 or under? -> under
assert total < 10000
assert [c < 10000 for c in choices] == [True, True, False, False, False]

# Asked: example and factorisation
assert gcd(21, 720) == 3
assert 16 * 9 * 5 == 720 and 720 == 2**4 * 3**2 * 5

# Fact 1: gcd splits into the 16, 9, 5 parts (for every k)
for k in range(1, N + 1):
    assert gcd(k, 720) == gcd(k, 16) * gcd(k, 9) * gcd(k, 5)
assert (gcd(60, 16), gcd(60, 9), gcd(60, 5)) == (4, 3, 5)
assert 4 * 3 * 5 == 60 == gcd(60, 720)

# Fact 2: gcd with 16 repeats every 16 numbers
assert all(gcd(k, 16) == gcd(k + 16, 16) for k in range(1, 800))
assert gcd(17, 16) == gcd(1, 16) == 1

# Warm-up: 12 = 4 x 3 grid, row = remainder mod 4, column = remainder mod 3
cells = {}
for k in range(1, 13):
    key = (k % 4, k % 3)
    assert key not in cells  # one number per box
    cells[key] = k
assert len(cells) == 12
row_parts = [gcd(r if r else 4, 4) for r in (1, 2, 3, 0)]
col_parts = [gcd(c if c else 3, 3) for c in (1, 2, 0)]
assert row_parts == [1, 2, 1, 4] and sum(row_parts) == 8
assert col_parts == [1, 1, 3] and sum(col_parts) == 5
for (r, c), k in cells.items():
    assert gcd(k, 12) == gcd(r if r else 4, 4) * gcd(c if c else 3, 3)
assert sum(gcd(k, 12) for k in range(1, 13)) == 40 == 8 * 5
# the 12 gcds listed left to right
assert [gcd(k, 12) for k in range(1, 13)] == [1, 2, 3, 4, 1, 6, 1, 4, 3, 2, 1, 12]

# 720: every (mod 16, mod 9, mod 5) combination exactly once
combos = {(k % 16, k % 9, k % 5) for k in range(1, 721)}
assert len(combos) == 720 == 16 * 9 * 5

# Solution 1: small sums by grouping
s16 = sum(gcd(a, 16) for a in range(1, 17))
assert len([a for a in range(1, 17) if a % 2]) == 8
assert [a for a in range(1, 17) if gcd(a, 16) == 2] == [2, 6, 10, 14]
assert [a for a in range(1, 17) if gcd(a, 16) == 4] == [4, 12]
assert [a for a in range(1, 17) if gcd(a, 16) == 8] == [8]
assert s16 == 8 + 8 + 8 + 8 + 16 == 48
s9 = sum(gcd(b, 9) for b in range(1, 10))
assert len([b for b in range(1, 10) if gcd(b, 9) == 1]) == 6
assert [b for b in range(1, 10) if gcd(b, 9) == 3] == [3, 6]
assert s9 == 6 + 6 + 9 == 21
s5 = sum(gcd(c, 5) for c in range(1, 6))
assert s5 == 4 + 5 == 9
assert 48 * 21 == 1008 and 1008 * 9 == 9072 == s16 * s9 * s5

# Solution 2: layers. gcd(k,16) = 1 + [2|k]*1 + [4|k]*2 + [8|k]*4 + [16|k]*8
for k in range(1, 17):
    assert gcd(k, 16) == 1 + (k % 2 == 0) * 1 + (k % 4 == 0) * 2 + (k % 8 == 0) * 4 + (k % 16 == 0) * 8
assert 16 * 1 + 8 * 1 + 4 * 2 + 2 * 4 + 1 * 8 == 16 + 4 * 8 == 48
# nine: base 1, multiples of 3 climb 1 -> 3 (+2), 9 climbs 3 -> 9 (+6)
for b in range(1, 10):
    assert gcd(b, 9) == 1 + (b % 3 == 0) * 2 + (b % 9 == 0) * 6
assert 9 + 3 * 2 + 1 * 6 == 9 + 6 + 6 == 21

# Traps
assert total % 7 == 0 and total % 189 == 0 and 21 * 9 == 189
# D: 720 x number of divisors
assert len([d for d in range(1, 721) if 720 % d == 0]) == 30 and 720 * 30 == 21600
assert 21600 % 7 != 0 and 43200 == 2 * 21600 and 43200 % 7 != 0
# A: using 8 instead of 16
s8 = sum(gcd(a, 8) for a in range(1, 9))
assert s8 == 20 and 20 * 21 * 9 == 3780
assert sum(gcd(k, 360) for k in range(1, 361)) == 3780  # i.e. the answer for 360 = 8*9*5
# C: 189 x 64
assert 189 * 64 == 12096 and 12096 % 189 == 0

# Variant: n = 200 = 8 x 25 -> 1300
assert 200 == 8 * 25
v = sum(gcd(k, 200) for k in range(1, 201))
assert v == 1300
# eight sum by layers: base 8, then 4 numbers +1, 2 numbers +2, 1 number +4
assert 8 + 4 * 1 + 2 * 2 + 1 * 4 == 20 == s8
for a in range(1, 9):
    assert gcd(a, 8) == 1 + (a % 2 == 0) + (a % 4 == 0) * 2 + (a % 8 == 0) * 4
# twenty-five sum: base 25, five multiples of 5 add 4, 25 adds 20
s25 = sum(gcd(c, 25) for c in range(1, 26))
for c in range(1, 26):
    assert gcd(c, 25) == 1 + (c % 5 == 0) * 4 + (c % 25 == 0) * 20
assert len([c for c in range(1, 26) if c % 5 == 0]) == 5
assert s25 == 25 + 5 * 4 + 20 == 65
assert 20 * 65 == 1300 == v
assert v not in choices

# sol2 L8 side chip: 2^10 by layers
assert sum(gcd(k, 1024) for k in range(1, 1025)) == 1024 + 10 * 512

print("all checks pass: answer", total, "variant", v)
