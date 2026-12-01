"""Checks for 2026-11-30-square-minus-two-button (amc_practice_amc10_algebra_template:c6-104).
a1 = 5/2, a(n+1) = a(n)^2 - 2. Find (a1 a2 ... a10)^2 / (a11^2 - 4).  Answer B = 4/9.
"""
from fractions import Fraction as F
from math import prod


def seq(a1, n):
    a = [a1]
    while len(a) < n:
        a.append(a[-1] ** 2 - 2)
    return a


def ratio(a1, k):
    """(a1 ... ak)^2 / (a(k+1)^2 - 4)"""
    a = seq(a1, k + 1)
    return prod(a[:k]) ** 2 / (a[k] ** 2 - 4)


choices = [F(4, 25), F(4, 9), F(2, 3), F(9, 4), F(25, 4)]
correct_index = 1

# --- brute force with exact fractions (a11 has a 2^1024 denominator; Fraction copes)
a = seq(F(5, 2), 11)
ans = ratio(F(5, 2), 10)
assert ans == F(4, 9), ans
assert choices.index(ans) == correct_index

# --- terms shown on screen
assert a[:4] == [F(5, 2), F(17, 4), F(257, 16), F(65537, 256)]
assert a[1] == F(25, 4) - F(8, 4)  # 25/4 - 2 = 17/4

# --- Solution 1: shrink the problem (1 term, 2 terms, 3 terms ... all 4/9)
assert F(25, 4) == F(100, 16)
assert a[1] ** 2 - 4 == F(289, 16) - F(64, 16) == F(225, 16)
assert ratio(F(5, 2), 1) == F(100, 225) == F(4, 9)
assert a[0] * a[1] == F(85, 8)
assert (a[0] * a[1]) ** 2 == F(7225, 64) == F(28900, 256)
assert a[2] ** 2 == F(66049, 256)
assert a[2] ** 2 - 4 == F(66049, 256) - F(1024, 256) == F(65025, 256)
assert F(28900, 65025) == F(4, 9) and 28900 == 7225 * 4 and 65025 == 7225 * 9
assert ratio(F(5, 2), 2) == F(4, 9)
for k in range(1, 11):
    assert ratio(F(5, 2), k) == F(4, 9), k
# 2-term case before squaring is 2/3 (choice C trap)
assert 65025 == 255 ** 2 and 28900 == 170 ** 2
assert F(170, 255) == F(2, 3)

# --- Solution 2: factor.  x^2 - 4 = (x - 2)(x + 2);  a(n+1) - 2 = a(n)^2 - 4,  a(n+1) + 2 = a(n)^2
for n in range(10):
    x, y = a[n], a[n + 1]
    assert y - 2 == x ** 2 - 4
    assert y + 2 == x ** 2
    assert y ** 2 - 4 == (y - 2) * (y + 2) == x ** 2 * (x ** 2 - 4)
# chain: a11^2 - 4 = (a1...a10)^2 (a1^2 - 4)
assert a[10] ** 2 - 4 == prod(a[:10]) ** 2 * (a[0] ** 2 - 4)
assert a[0] ** 2 - 4 == F(25, 4) - F(16, 4) == F(9, 4)
assert 1 / (a[0] ** 2 - 4) == F(4, 9)
# symbolic check of the identity on many values
for t in [F(p, q) for p in range(-9, 10) for q in range(1, 6)]:
    assert (t * t - 2) ** 2 - 4 == t * t * (t * t - 4)

# --- traps
assert 1 / a[0] ** 2 == F(4, 25) == choices[0]        # A: a1^2 instead of a1^2 - 4
assert F(4, 9) ** 0 * F(2, 3) ** 2 == F(4, 9)          # C: 2/3 is the square root of 4/9
assert a[0] ** 2 - 4 == choices[3]                     # D: a1^2 - 4 itself (flipped)
assert a[0] ** 2 == choices[4]                         # E: a1^2 itself
assert len(set(choices)) == 5

# --- variant: a1 = 10/3, (a1 ... a7)^2 / (a8^2 - 4) = 9/64
v = seq(F(10, 3), 8)
assert v[:3] == [F(10, 3), F(82, 9), F(6562, 81)]
assert F(100, 9) - F(36, 9) == F(64, 9) == v[0] ** 2 - 4
assert ratio(F(10, 3), 7) == F(9, 64)
assert ratio(F(10, 3), 1) == F(9, 64)   # 1-term check works there too
# a1 = 2 would break the trick (a1^2 - 4 = 0): the variant start is above 2
print("all checks pass: answer 4/9 (B), variant 9/64")

# --- "the eleventh term's top number has over six hundred digits" (asked L3)
assert len(str(a[10].numerator)) == 617 and a[10].denominator == 2 ** 1024
# --- sol2: "squared minus four" = (x - 2)(x + 2) on screen
assert all((x - 2) * (x + 2) == x * x - 4 for x in a[:5])
# --- variant 1-term check: a2 = 82/9, a2^2 - 4 = 6400/81, a1^2 = 900/81
assert v[1] ** 2 - 4 == F(6400, 81) and v[0] ** 2 == F(900, 81) and F(900, 6400) == F(9, 64)
print("extra checks pass")
