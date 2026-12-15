"""Verify 2026-12-14-pairs-product-six (amc_practice_amc8_mock_test_template:c2-364).
Two different whole numbers from 1 to 10; P(product is a multiple of 6)?"""
from fractions import Fraction as F
from itertools import combinations

N = range(1, 11)
pairs = list(combinations(N, 2))
good = [p for p in pairs if p[0] * p[1] % 6 == 0]

# question
choices = [F(1, 5), F(1, 3), F(17, 45), F(2, 5), F(1, 2)]
correct_index = 2
assert len(pairs) == 45 and 10 * 9 == 90 and 90 // 2 == 45
assert len(good) == 17
assert F(len(good), len(pairs)) == choices[correct_index] == F(17, 45)

# Solution 1: split by the six
with6 = [p for p in good if 6 in p]
assert len(with6) == 9 and all(p in good for p in pairs if 6 in p)
no6 = [p for p in good if 6 not in p]
assert len(no6) == 8 == 2 * 4
# without 6, no number 1..10 has both a 2 and a 3 inside
assert [n for n in N if n % 6 == 0] == [6]
assert sorted(no6) == sorted((min(a, b), max(a, b)) for a in (3, 9) for b in (2, 4, 8, 10))
assert 3 * 9 == 27 and 27 % 2 == 1 and (3, 9) not in good
assert 9 + 8 == 17

# Solution 2: count the bad pairs (complement, overlap subtracted once)
bad = [p for p in pairs if p not in good]
no3 = [n for n in N if n % 3]                 # 1 2 4 5 7 8 10
odd = [n for n in N if n % 2]                 # 1 3 5 7 9
both = [n for n in N if n % 3 and n % 2]      # 1 5 7
assert no3 == [1, 2, 4, 5, 7, 8, 10] and odd == [1, 3, 5, 7, 9] and both == [1, 5, 7]
c2 = lambda k: k * (k - 1) // 2
assert c2(7) == 7 * 6 // 2 == 21 and c2(5) == 5 * 4 // 2 == 10 and c2(3) == 3
assert len(bad) == 21 + 10 - 3 == 28 and 45 - 28 == 17
# a pair fails iff product has no factor 3 or no factor 2
assert all(((a * b) % 3 != 0 or (a * b) % 2 != 0) == ((a, b) in bad) for a, b in pairs)
assert set(bad) == set(combinations(no3, 2)) | set(combinations(odd, 2))

# Traps (as spoken)
# A: only pairs with a six -> 9/45 = 1/5 (bank note)
assert F(9, 45) == F(1, 5) == choices[0]
assert 3 * 8 == 24 and 24 % 6 == 0 and (3, 8) in good
# B: "matched a multiple of three with an even number: three times five" -> 15
combos = [(m, e) for m in (3, 6, 9) for e in (2, 4, 6, 8, 10)]
assert len(combos) == 3 * 5 == 15 and F(15, 45) == F(1, 3) == choices[1]
assert (6, 6) in combos                           # six can't pair with itself
missed = [p for p in good if not any({m, e} == set(p) for m, e in combos)]
assert sorted(missed) == [(1, 6), (5, 6), (6, 7)]  # six with one, five or seven
distinct = {frozenset(c) for c in combos if c[0] != c[1]}
assert len(distinct) == 14 == 15 - 1 and 15 - 1 + 3 == 17 == len(good)
# D: "let six pair with all ten numbers, itself included" -> 10 + 8 = 18
assert 10 + 8 == 18 and F(18, 45) == F(2, 5) == choices[3]
# E: 1/2 of 45 is 22.5 -> not a whole number of pairs
assert F(1, 2) * 45 == F(45, 2) and F(45, 2).denominator != 1 and choices[4] == F(1, 2)

# Variant: same set, product a multiple of 10
gv = [p for p in pairs if p[0] * p[1] % 10 == 0]
assert len([p for p in gv if 10 in p]) == 9
nov = [p for p in gv if 10 not in p]
assert sorted(nov) == [(2, 5), (4, 5), (5, 6), (5, 8)] and len(nov) == 4
assert 5 * 3 == 15 and 15 % 2 == 1 and (3, 5) not in gv     # five with an odd number fails
assert len(gv) == 9 + 4 == 13 and F(13, 45) == F(13, 45)
assert F(13, 45) not in choices

# Unordered-sum sanity: 45 pairs, 17 good, 28 bad
print("pairs", len(pairs), "good", len(good), "P =", F(len(good), len(pairs)))
print("variant P =", F(len(gv), len(pairs)))
print("all checks pass")
