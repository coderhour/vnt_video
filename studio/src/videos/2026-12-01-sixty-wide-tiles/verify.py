"""Verify amc_practice_amc8_number_theory_template:c1-331 (n by 60 rectangle, largest square tiles, exactly 10 tiles)."""
from math import gcd

CHOICES = [30, 180, 630, 750, 780]
CORRECT_INDEX = 4


def tiles(n, w):
    d = gcd(n, w)  # largest square tile with whole-number side that covers n x w exactly
    return d, (n // d) * (w // d)


# --- brute force: n is bounded (tile side d <= 60, n = 10 d^2 / 60 <= 600), search far past that
ns = [n for n in range(1, 100_000) if tiles(n, 60)[1] == 10]
assert ns == [6, 24, 150, 600], ns
assert sum(ns) == 780 == CHOICES[CORRECT_INDEX]

# --- solution 1: y tiles along the 60 side, x along the n side, x*y = 10, no shared factor
splits = [(x, 10 // x) for x in range(1, 11) if 10 % x == 0]
assert [(10 // x, x) for x, _ in splits] == [(10, 1), (5, 2), (2, 5), (1, 10)]  # (y, x) as spoken: 1x10, 2x5, 5x2, 10x1
assert all(gcd(x, y) == 1 for x, y in splits)
spoken = {1: (60, 10, 600), 2: (30, 5, 150), 5: (12, 2, 24), 10: (6, 1, 6)}  # y -> (tile side, x, n)
for y, (d, x, n) in spoken.items():
    assert 60 // y == d and 10 // y == x and x * d == n and tiles(n, 60) == (d, 10)
assert gcd(24, 60) == 12
# "if both were even, every two by two block would make a bigger square": shared factor 2 -> tile not largest
for n in range(1, 2000):
    d, _ = tiles(n, 60)
    assert gcd(n // d, 60 // d) == 1
# sums as spoken
assert 6 + 24 == 30 and 150 + 600 == 750 and 30 + 750 == 780

# --- solution 2: area. 60 n = 10 d^2 -> 6 n = d^2, d | 60, d multiple of 6
for n in ns:
    d = gcd(n, 60)
    assert 60 * n == 10 * d * d and 6 * n == d * d
ds = [d for d in range(1, 61) if 60 % d == 0 and d % 6 == 0]
assert ds == [6, 12, 30, 60]
assert [d * d for d in ds] == [36, 144, 900, 3600]
assert [d * d // 6 for d in ds] == [6, 24, 150, 600]
assert all(gcd(d * d // 6, 60) == d for d in ds)
# d^2 multiple of 6 <=> d multiple of 6
assert all((d * d % 6 == 0) == (d % 6 == 0) for d in range(1, 1000))

# --- traps (as spoken)
assert 6 + 24 + 150 == 180 == CHOICES[1]          # leaves out 600 (bank note)
assert 6 + 24 + 600 == 630 == CHOICES[2]          # leaves out 150 (bank note)
assert sum(n for n in ns if n < 60) == 30 == CHOICES[0]   # only n smaller than 60
assert sum(n for n in ns if n > 60) == 750 == CHOICES[3]  # only n bigger than 60
assert tiles(600, 60) == (60, 10)                  # 600 case: 60 by 60 tiles, ten in a row
assert tiles(150, 60) == (30, 10)                  # 150 case: 30 by 30 tiles

# --- variant: n by 24, exactly 4 tiles -> 96 + 6 = 102
vs = [n for n in range(1, 100_000) if tiles(n, 24)[1] == 4]
assert vs == [6, 96], vs
assert sum(vs) == 102
assert tiles(96, 24) == (24, 4) and tiles(6, 24) == (6, 4)
assert 4 * 24 == 96 and 96 + 6 == 102
# the 2 x 2 split fails: tile 12, n = 24, but a 24 by 24 square is ONE tile
assert gcd(2, 2) == 2 and tiles(24, 24) == (24, 1)

# --- off-scale figure before the pause: rectangle drawn 750 px (n side) by 500 px (60 side)
drawn_n = 750 / 500 * 60  # = 90 if the 60 side is used as a ruler
dists = {n: abs(n - drawn_n) for n in ns}
assert drawn_n == 90 and min(dists.values()) >= 60  # 24 and 150 are both ~60+ away; ruler reads no valid n
assert all(abs(drawn_n - c) >= 60 for c in CHOICES)  # nowhere near any choice either
# hook figure shows a single tile icon "x 10", no grid, so no case is shown before the pause

print("all checks pass: answer", CHOICES[CORRECT_INDEX], "(choice E); variant 102")
