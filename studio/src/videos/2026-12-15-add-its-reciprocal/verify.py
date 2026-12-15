"""Checks for 2026-12-15-add-its-reciprocal.

Question (amc_practice_amc10_algebra_template:c2-019):
a_1 = 1, a_{n+1} = a_n + 1/a_n. Floor of a_100?  Choices 10, 13, 14, 15, 20; correct_index 2 -> 14.
Every number the narration says is asserted here.
"""
from fractions import Fraction
from decimal import Decimal, getcontext
import math

getcontext().prec = 60

CHOICES = [10, 13, 14, 15, 20]
CORRECT_INDEX = 2


def seq(a1, n):
    """a_1..a_n as high-precision Decimals."""
    a = [Decimal(a1)]
    while len(a) < n:
        a.append(a[-1] + 1 / a[-1])
    return a


# --- 1. Brute force -------------------------------------------------------
a = seq(1, 100)
a100 = a[99]
print("a_100 =", a100)
print("a_100^2 =", a100 * a100)
assert int(a100) == 14 == CHOICES[CORRECT_INDEX]

# exact fractions for the first terms (the table in Solution 1)
fa = [Fraction(1)]
for _ in range(5):
    fa.append(fa[-1] + 1 / fa[-1])
assert fa[1] == 2 and fa[2] == Fraction(5, 2) and fa[3] == Fraction(29, 10)
# squares of the first terms: 1, 4, 6.25, 8.41, then ~10.6
sq = [x * x for x in fa]
assert sq[0] == 1 and sq[1] == 4 and sq[2] == Fraction(25, 4) and sq[3] == Fraction(841, 100)
# each square jump is 2 plus a small extra (1/a^2): 3, 2.25, 2.16...
jumps = [sq[i + 1] - sq[i] for i in range(4)]
assert jumps[0] == 3 and jumps[1] == Fraction(9, 4) and jumps[2] == Fraction(216, 100)
for i in range(4):
    assert jumps[i] == 2 + 1 / sq[i]
# a_4 = 2.9 is the "about 2.9" on screen; a_4^2 = 8.41 "about 8.4"
assert float(fa[3]) == 2.9

# --- 2. The squaring identity --------------------------------------------
for k in range(5):
    x = fa[k]
    assert (x + 1 / x) ** 2 == x * x + 2 + 1 / (x * x)

# a_100^2 = 1 + 2*99 + sum_{k=1}^{99} 1/a_k^2  (telescoping)
extras = sum(1 / (x * x) for x in a[:99])
assert abs(a100 * a100 - (1 + 2 * 99 + extras)) < Decimal("1e-40")
assert 1 + 2 * 99 == 199
print("sum of the 99 extras =", extras)

# --- 3. Bounds a kid can prove ---------------------------------------------
# Lower: a_100^2 > 199 > 196 = 14^2
assert a100 * a100 > 199 > 196 == 14 ** 2
# Upper: first extra is 1/a_1^2 = 1; for k >= 2, a_k >= 2 (sequence grows) so each extra <= 1/4.
assert all(a[i + 1] > a[i] for i in range(99))
assert all(x >= 2 for x in a[1:99])
assert Fraction(1) + Fraction(98, 4) == Fraction(51, 2)          # 1 + 98 quarters = 25.5
assert 199 + Fraction(51, 2) == Fraction(449, 2)                  # 224.5
assert Fraction(449, 2) < 225 == 15 ** 2
assert extras <= Decimal("25.5")
# a_100^2 is about 202.03, a_100 about 14.21 (on screen only; said "a little over fourteen")
assert 202 < a100 * a100 < 203
assert Decimal("14.2") < a100 < Decimal("14.3")

# --- 4. Wrong choices ------------------------------------------------------
# 10: squares growing by 1 per step -> 1 + 99 = 100 -> 10
assert 1 + 99 == 100 == 10 ** 2
# 13: 13^2 = 169, far below 199
assert 13 ** 2 == 169 < 199
# 15: needs a_100^2 >= 225 -> extras >= 26, but extras <= 25.5
assert 15 ** 2 == 225 and 225 - 199 == 26 and Fraction(51, 2) < 26
# 20: 20^2 = 400 -> squares would grow by about 4 per step: (400 - 1)/99 ~ 4.03
assert 20 ** 2 == 400 and 3.9 < (400 - 1) / 99 < 4.1

# --- 5. Variant ------------------------------------------------------------
# a_1 = 2, same rule. Floor of a_50?
v = seq(2, 50)
v50 = v[49]
print("variant a_50 =", v50, " a_50^2 =", v50 * v50)
assert int(v50) == 10
# a_50^2 = 4 + 2*49 + sum_{k=1}^{49} 1/a_k^2 = 102 + extras
assert 4 + 2 * 49 == 102
vextras = sum(1 / (x * x) for x in v[:49])
assert abs(v50 * v50 - (102 + vextras)) < Decimal("1e-40")
# lower: > 102 > 100 = 10^2 ; upper: every a_k >= 2 so each extra <= 1/4 -> 49/4 = 12.25 -> 114.25 < 121
assert all(x >= 2 for x in v[:49])
assert Fraction(49, 4) == Fraction(1225, 100)
assert 102 + Fraction(49, 4) == Fraction(457, 4) and Fraction(457, 4) < 121 == 11 ** 2
assert 102 > 100 == 10 ** 2
assert vextras <= Decimal("12.25")

# --- 6. Hook: a_100 does not reach 15 -------------------------------------
assert a100 < 15

print("all checks pass: answer 14 (choice C), variant answer 10")
