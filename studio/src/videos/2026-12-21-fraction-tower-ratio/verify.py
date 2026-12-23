"""Verify 2026-12-21-fraction-tower-ratio (amc_practice_amc8_arithmetic_template:c1-102).
(1/2 + 1/3 + ... + 1/9) / (8/1 + 7/2 + ... + 1/8) = 1/9."""
from fractions import Fraction as F
from math import lcm

top = sum(F(1, j) for j in range(2, 10))
bot = sum(F(9 - m, m) for m in range(1, 9))
ans = top / bot
choices = [F(1, 10), F(1, 9), F(1, 8), F(2, 9), F(8, 9)]
assert ans == F(1, 9) and choices.index(ans) == 1, ans
print("top =", top, "bottom =", bot, "ratio =", ans)

# question / asked: 8 fractions each side; common denominator would be lcm(1..9) = 2520
assert len(range(2, 10)) == 8 and len(range(1, 9)) == 8
assert lcm(*range(2, 10)) == 2520  # the top alone (bottom: lcm(1..8) = 840)
assert lcm(*range(1, 9)) == 840

# Solution 1: numerator + denominator = 9 for every bottom term; (9-m)/m = 9/m - 1
for m in range(1, 9):
    assert (9 - m) + m == 9
    assert F(9 - m, m) == F(9, m) - 1
assert F(7, 2) == F(9 - 2, 2) == F(9, 2) - F(2, 2) and F(2, 2) == 1
assert F(6, 3) == F(9, 3) - 1 and F(8, 1) == F(9, 1) - 1 and F(1, 8) == F(9, 8) - 1
assert bot == sum(F(9, m) for m in range(1, 9)) - 8          # nine over 1..8, minus eight ones
assert F(9, 1) - 8 == 1 == F(9, 9)                            # nine minus eight ones: one left = nine over nine
assert bot == sum(F(9, m) for m in range(2, 10))              # nine over 2 .. nine over 9
assert bot == 9 * top

# Solution 2: 9 * top; 9/j = 1 + (9-j)/j
for j in range(2, 10):
    assert F(9, j) == 1 + F(9 - j, j)
assert F(9, 2) == 1 + F(7, 2) and F(9, 3) == 1 + F(6, 3) and F(9, 4) == 1 + F(5, 4)
assert F(9, 8) == 1 + F(1, 8) and F(9, 9) == 1 + 0
ones = len(range(2, 10)); assert ones == 8 and F(8, 1) == ones
assert 9 * top == ones + sum(F(9 - j, j) for j in range(2, 9))
assert 9 * top == bot

# Traps
# size check: top < 2 (first four < 4/3, last four each <= 1/6 so <= 2/3); bottom > 11 (8 + 7/2 = 11 and a half)
first4 = F(1, 2) + F(1, 3) + F(1, 4) + F(1, 5)
assert first4 < F(4, 3)
assert all(F(1, j) <= F(1, 6) for j in range(6, 10)) and sum(F(1, j) for j in range(6, 10)) <= F(2, 3)
assert top < 2
assert F(8, 1) + F(7, 2) == F(23, 2) and F(23, 2) > 11 and bot > 11
bound = F(2, 11)
assert ans < bound and F(2, 9) > bound and F(8, 9) > bound
# 1/8: what you'd get if you thought bottom = 8 * top (8 = biggest numerator on the bottom); really 8 tops fall short by one whole top
assert max(9 - m for m in range(1, 9)) == 8
assert bot - 8 * top == top and 8 * top < bot
# 1/10: what you'd get if numerator + denominator added to ten (they add to nine)
assert sum(F(10 - m, m) for m in range(1, 10)) == 10 * sum(F(1, j) for j in range(2, 11))  # the ten-version gives 1/10
assert all((9 - m) + m != 10 for m in range(1, 9))
# a size check can't split 1/10, 1/9, 1/8: all below 2/11
assert all(c < bound for c in (F(1, 10), F(1, 9), F(1, 8)))

# Variant: (1/2 + ... + 1/7) / (6/1 + 5/2 + ... + 1/6) = 1/7
vtop = sum(F(1, j) for j in range(2, 8))
vbot = sum(F(7 - m, m) for m in range(1, 7))
for m in range(1, 7):
    assert (7 - m) + m == 7 and F(7 - m, m) == F(7, m) - 1
assert F(7, 1) - 6 == 1 == F(7, 7)
assert vbot == 7 * vtop and vtop / vbot == F(1, 7)
print("variant ratio =", vtop / vbot)

# Off-scale: nothing drawn to scale (no figure). Spoken sizes: top < 2, bottom > 11.
print("all checks pass")
