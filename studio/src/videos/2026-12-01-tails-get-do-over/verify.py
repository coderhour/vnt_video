"""Verify 2026-12-01-tails-get-do-over (amc_practice_amc8_counting_template:c1-922).
Nora flips 4 fair coins, re-flips each tails once. P(exactly 2 heads at the end)?"""
from fractions import Fraction as F
from itertools import product
from math import comb

choices = [F(27, 128), F(81, 256), F(3, 8), F(27, 64), F(9, 16)]
correct_index = 0

# Brute force: every coin always gets two flips (the second is ignored if the first is heads).
# 4 coins x 2 flips = 8 fair flips, 256 equally likely worlds.
def final_heads(world):
    return sum(1 for a, b in world if a == 'H' or b == 'H')

worlds = list(product(product('HT', repeat=2), repeat=4))
assert len(worlds) == 256 == 4 ** 4
good = [w for w in worlds if final_heads(w) == 2]
assert len(good) == 54
ans = F(len(good), len(worlds))
assert ans == F(54, 256) == F(27, 128)
assert choices[correct_index] == ans

# Solution 1: one coin
p = F(1, 2) + F(1, 2) * F(1, 2)
assert p == F(3, 4) and 1 - p == F(1, 4)
assert F(1, 2) * F(1, 2) == F(1, 4)          # tails, then tails again
# one pattern HHTT
one = p * p * (1 - p) * (1 - p)
assert one == F(9, 256)
assert comb(4, 2) == 6                         # which two coins (HHTT HTHT HTTH THHT THTH TTHH)
pats = [s for s in (''.join(x) for x in product('HT', repeat=4)) if s.count('H') == 2]
assert len(pats) == 6
assert 6 * one == F(54, 256) == F(27, 128)

# Solution 2: 4 equally likely stories per coin (HH, HT, TH, TT); only TT ends tails
stories = list(product('HT', repeat=2))
assert len(stories) == 4 and sum(1 for a, b in stories if a == 'H' or b == 'H') == 3
assert 4 ** 4 == 256
assert 6 * 3 * 3 * 1 * 1 == 54
assert 3 * 3 == 9

# Traps
# B: all four heads (bank note)
assert p ** 4 == F(81, 256) == choices[1]
assert 3 ** 4 == 81
# C: ignore the re-flip: exactly 2 heads with plain fair flips
assert F(comb(4, 2), 16) == F(6, 16) == F(3, 8) == choices[2]
# D: exactly three heads (bank note)
three = comb(4, 3) * p ** 3 * (1 - p)
assert three == F(108, 256) == F(27, 64) == choices[3]
assert comb(4, 3) == 4 and 4 * 27 == 108
# E: "if you multiply three fourths by three fourths and stop"
assert p * p == F(9, 16) == choices[4]
# forgetting the "which two" factor gives 9/256 (not a choice) - spoken in a trap line
assert one == F(9, 256) and one not in choices

# Variant: 3 coins, re-flip tails once, P(exactly one head)?
vw = list(product(product('HT', repeat=2), repeat=3))
assert len(vw) == 64
v = F(sum(1 for w in vw if final_heads(w) == 1), len(vw))
assert v == F(9, 64)
assert comb(3, 1) == 3 and 3 * 3 * 1 * 1 == 9 and 4 ** 3 == 64
assert 3 * (p * (1 - p) ** 2) == F(9, 64)
assert p * (1 - p) ** 2 == F(3, 64)

# Off-scale check: no lengths in this question (figure = 4 coins). Nothing to ruler.
print("all checks pass: answer 27/128 (choice A), variant 9/64")
