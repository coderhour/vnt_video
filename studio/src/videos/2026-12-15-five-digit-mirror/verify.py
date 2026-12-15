"""Verify c5-085: P(5 random digits can be rearranged into a palindrome) = 76/625 (choice B, index 1)."""
from fractions import Fraction as F
from itertools import product, permutations
from collections import Counter
from math import comb, factorial

choices = [F(27, 250), F(76, 625), F(1, 8), F(1, 5), F(287, 1250)]
CORRECT_INDEX = 1

# Brute force: for each multiset, check by actually trying permutations.
cache = {}
def can_pal(s):
    key = tuple(sorted(s))
    if key not in cache:
        cache[key] = any(p == p[::-1] for p in set(permutations(key)))
    return cache[key]

good = sum(can_pal(s) for s in product(range(10), repeat=5))
assert good == 12160, good
P = F(good, 10**5)
assert P == F(76, 625) == choices[CORRECT_INDEX]
assert [c for c in choices if c == P] == [P]

# Rule: at most one digit with an odd count (five digits -> exactly one)
assert all(can_pal(s) == (sum(v % 2 for v in Counter(s).values()) <= 1) for s in product(range(10), repeat=5))

# Solution 1: patterns (numbers as spoken)
c5 = 10
c41 = 10 * 9 * 5
c32 = 10 * 9 * comb(5, 2)
assert comb(5, 2) == 10
pairs = comb(10, 2); assert pairs == 45
orders = factorial(5) // (2 * 2); assert factorial(5) == 120 and orders == 30
c221 = pairs * 8 * orders
assert (c5, c41, c32, c221) == (10, 450, 900, 10800)
assert c5 + c41 + c32 + c221 == 12160
# 3+1+1 fails: three odd counts
assert sum(x % 2 for x in (3, 1, 1)) == 3
# brute count per pattern
pat = Counter(tuple(sorted(Counter(s).values(), reverse=True)) for s in product(range(10), repeat=5))
assert pat[(5,)] == 10 and pat[(4, 1)] == 450 and pat[(3, 2)] == 900 and pat[(2, 2, 1)] == 10800

# Solution 2: by number of different digits
two = 45 * (2**5 - 2); assert 2**5 == 32 and two == 1350 == c41 + c32
assert 10 + 1350 + 10800 == 12160
# 4 or 5 different digits: at least three odd counts
assert sum(x % 2 for x in (2, 1, 1, 1)) == 3 and sum(x % 2 for x in (1, 1, 1, 1, 1)) == 5

# Traps
assert F(10800, 10**5) == F(27, 250) == choices[0]          # only 2+2+1
assert 45 * 2 == 90                                         # ordered pairs
assert 12160 + 10800 == 22960 and F(22960, 10**5) == F(287, 1250) == choices[4]
assert F(1, 8) * 10**5 == 12500 and F(1, 5) * 10**5 == 20000  # C, D need these counts

# Variant: four digits
vgood = sum(can_pal(s) for s in product(range(10), repeat=4))
assert vgood == 280 == 10 + 45 * 6
assert F(vgood, 10**4) == F(7, 250)

# Simplification shown: 12160/100000 -> /16 -> 760/6250? show via gcd
from math import gcd
assert gcd(12160, 100000) == 160 and (12160 // 160, 100000 // 160) == (76, 625)
assert gcd(280, 10000) == 40 and (280 // 40, 10000 // 40) == (7, 250)
print("all checks pass: answer 76/625 (B), variant 7/250")
