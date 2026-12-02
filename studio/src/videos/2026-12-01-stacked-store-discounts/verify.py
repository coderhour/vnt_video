"""verify.py for 2026-12-01-stacked-store-discounts
(amc_practice_amc8_arithmetic_template:c1-245). Run: python3 verify.py"""
from fractions import Fraction as F
import math

CHOICES = [1, 2, 3, 4, 6]
CORRECT_INDEX = 2


def pairs(off, lo=1, hi=99, ordered=False):
    """(a, b) whole percents with a% then b% off = exactly `off`% off in all."""
    out = []
    for a in range(lo, hi + 1):
        for b in range(lo, hi + 1):
            if not ordered and a > b:
                continue
            if 1 - (1 - F(a, 100)) * (1 - F(b, 100)) == F(off, 100):
                out.append((a, b))
    return out


# --- main answer: brute force over all (a, b)
P = pairs(52)
assert P == [(4, 50), (20, 40), (25, 36)], P
assert len(P) == CHOICES[CORRECT_INDEX] == 3

# $100 tag: pay 48 dollars; x = 100 - a, y = 100 - b, x*y = 4800
assert 100 - 52 == 48 and 48 * 100 == 4800
XY = sorted(((100 - a, 100 - b) for a, b in P), key=lambda t: t[1])
assert XY == [(96, 50), (80, 60), (75, 64)]
for x, y in XY:
    assert x * y == 4800 and 1 <= y <= x <= 99
# smaller discount first -> bigger leftover: a <= b <=> x >= y
# check of 20 then 40: 100 -> 80 -> 48
assert 100 * 80 // 100 == 80 and 80 * 60 // 100 == 48 and 80 - 80 * 40 // 100 == 48
# discounts don't add: 20 + 40 = 60, not 52
assert 20 + 40 == 60 != 52

# Solution 1 walk (smaller factor y going up)
assert 4800 // 48 == 100 and 4800 % 48 == 0          # 48 x 100: x = 100 too big
assert 4800 % 49 != 0                                 # (not spoken; 49 doesn't divide)
assert 4800 // 50 == 96
assert all(4800 % y for y in range(51, 60))           # 51..59 don't divide
assert 4800 // 60 == 80 and 4800 // 64 == 75
assert all(4800 % y for y in [61, 62, 63, 65, 66, 67, 68, 69])
assert all(4800 % y for y in range(65, 70))           # 65..69 don't divide
assert 70 * 70 == 4900 > 4800 and 69 * 69 < 4800
# smaller factor >= 49 because bigger <= 99: 4800/99 = 48.48...
assert 48 * 99 < 4800 <= 49 * 99
divs = [y for y in range(1, 100) if 4800 % y == 0 and 4800 // y <= 99 and y <= 4800 // y]
assert divs == [50, 60, 64]

# Solution 2: 4800 = 2^6 * 3 * 5^2
assert 2**6 * 3 * 5**2 == 4800
assert 50 == 2 * 25 and 60 == 4 * 3 * 5 and 64 == 2**6
def smooth(n):
    for p in (2, 3, 5):
        while n % p == 0:
            n //= p
    return n == 1
s = [n for n in range(49, 70) if smooth(n)]
assert s == [50, 54, 60, 64], s          # 54 = 2 * 27 needs too many threes
assert 54 == 2 * 3**3 and 4800 % 54 != 0
# everything else in 49..69 has a prime factor >= 7 (7, 11, 13, 17, 19, 23, 29, 31, ...)
others = [n for n in range(49, 70) if not smooth(n)]
assert all(any(n % p == 0 for p in range(7, 70) if all(p % q for q in range(2, p))) for n in others)

# --- traps
# 6: each pair counted twice (both orders)
assert len(pairs(52, ordered=True)) == 6 == CHOICES[4]
# 4: also allow a discount of zero -> (0, 52)
P0 = pairs(52, lo=0)
assert P0 == [(0, 52), (4, 50), (20, 40), (25, 36)] and len(P0) == 4 == CHOICES[3]
assert (100 - 0) * (100 - 52) == 4800
# 1: only round discounts (multiples of ten)
assert [p for p in P if p[0] % 10 == 0 and p[1] % 10 == 0] == [(20, 40)] and CHOICES[0] == 1
# 2: only factor pairs with a factor ending in zero
assert [(x, y) for x, y in XY if x % 10 == 0 or y % 10 == 0] == [(96, 50), (80, 60)] and CHOICES[1] == 2
assert 64 % 10 and 75 % 10                # the sneaky pair has no zero

# --- variant: 64% off in all -> pay 36 dollars, x*y = 3600
V = pairs(64)
assert V == [(10, 60), (20, 55), (25, 52), (28, 50), (40, 40)], V
assert len(V) == 5
assert 100 - 64 == 36 and 36 * 100 == 3600 and 60 * 60 == 3600
VXY = [(100 - a, 100 - b) for a, b in V]
assert sorted(VXY, key=lambda t: t[1]) == [(90, 40), (80, 45), (75, 48), (72, 50), (60, 60)]
assert 36 * 99 < 3600 <= 37 * 99                 # smaller factor starts at 37
assert [y for y in range(37, 61) if 3600 % y == 0] == [40, 45, 48, 50, 60]
assert 100 - 60 == 40                            # 60 x 60 -> 40% off, twice

# --- off-scale check: no figure; a 100 -> 48 price bar is a ratio, not a count, so it can't point at 3.
print("all checks pass: answer", len(P), "(choice C), variant", len(V))
