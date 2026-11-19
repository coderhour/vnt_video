"""Verify 2026-11-18-triple-product-fractions (amc_practice_amc8_arithmetic_template:c1-056).

1/(1*2*3) + 1/(2*3*4) + ... + 1/(8*9*10).  Choices 11/90, 2/9, 11/45, 1/4, 22/45; correct_index 2.
"""
from fractions import Fraction as F
from math import lcm

CHOICES = [F(11, 90), F(2, 9), F(11, 45), F(1, 4), F(22, 45)]
CORRECT_INDEX = 2

terms = [F(1, k * (k + 1) * (k + 2)) for k in range(1, 9)]
S = sum(terms)
assert S == F(11, 45) == CHOICES[CORRECT_INDEX], S
print("sum =", S, "-> choice C")

# ---- asked: eight fractions, first numbers 1..8 ----
assert len(terms) == 8

# ---- Solution 1: common denominator 5040 ----
bottoms = [k * (k + 1) * (k + 2) for k in range(1, 9)]
assert bottoms == [6, 24, 60, 120, 210, 336, 504, 720]
assert 720 % 7 != 0 and 210 % 7 == 0 and 210 == 7 * 30
D = 7 * 720
assert D == 5040 and lcm(*bottoms) == 5040
assert all(D % b == 0 for b in bottoms)
tops = [D // b for b in bottoms]
assert tops == [840, 210, 84, 42, 24, 15, 10, 7], tops
assert sum(tops) == 1232
assert (1232 // 16, 5040 // 16) == (77, 315) and 1232 % 16 == 0 and 5040 % 16 == 0
assert (77 // 7, 315 // 7) == (11, 45)
assert F(1232, 5040) == F(11, 45)

# ---- Solution 2: split and cancel ----
assert F(1, 2 * 3) - F(1, 3 * 4) == F(1, 6) - F(1, 12) == F(1, 12) == F(2, 24)
assert F(1, 6) == F(2, 12)
assert F(1, 12) == 2 * F(1, 2 * 3 * 4)
# over 2*3*4 the tops are 4 and 2
assert F(1, 2 * 3) == F(4, 24) and F(1, 3 * 4) == F(2, 24) and 4 - 2 == 2
for k in range(1, 9):
    assert F(1, k * (k + 1) * (k + 2)) == F(1, 2) * (F(1, k * (k + 1)) - F(1, (k + 1) * (k + 2)))
    assert (k + 2) - k == 2  # gap between outer numbers
pieces_plus = [F(1, k * (k + 1)) for k in range(1, 9)]
pieces_minus = [F(1, (k + 1) * (k + 2)) for k in range(1, 9)]
assert pieces_minus[:-1] == pieces_plus[1:]  # each minus piece cancels the next plus piece
assert len(pieces_plus) + len(pieces_minus) == 16  # 16 pieces, 14 cancel, 2 survive (hook)
first, last = pieces_plus[0], pieces_minus[-1]
assert first == F(1, 2) and last == F(1, 90)
assert F(1, 2) == F(45, 90) and first - last == F(44, 90)
assert F(1, 2) * F(44, 90) == F(22, 90) == F(11, 45)
# general 3-number split (recap rule): 1/(ab) - 1/(bc) = (c-a)/(abc)
for a in range(1, 12):
    for b in range(1, 12):
        for c in range(1, 12):
            assert F(1, a * b) - F(1, b * c) == F(c - a, a * b * c)

# ---- traps (every wrong choice) ----
# D: drop the last piece 1/90 -> 1/2 * 1/2
assert F(1, 2) * F(1, 2) == F(1, 4) == CHOICES[3]
# partial sums creep toward 1/4 but never reach it
partial = F(0)
for k in range(1, 200):
    partial += F(1, k * (k + 1) * (k + 2))
    assert partial < F(1, 4)
    assert partial == F(1, 4) - F(1, 2 * (k + 1) * (k + 2))
# E: forget the 1/2 in front -> 44/90 = 22/45
assert F(44, 90) == F(22, 45) == CHOICES[4]
# A: halve only the top of 22/90 -> 11/90; also smaller than the first fraction 1/6 = 15/90
assert F(22 // 2, 90) == F(11, 90) == CHOICES[0]
assert F(1, 6) == F(15, 90) and F(11, 90) < F(1, 6)
# B: the first three fractions already beat 2/9
assert [120 // 6, 120 // 24, 120 // 60] == [20, 5, 2] and 20 + 5 + 2 == 27
assert sum(terms[:3]) == F(27, 120) == F(9, 40)
assert F(9, 40) == F(81, 360) and F(2, 9) == F(80, 360)
assert F(2, 9) == F(10, 45) and S == F(11, 45) and F(10, 45) < F(11, 45)
assert F(2, 9) < F(9, 40) < S
assert CHOICES[1] == F(2, 9)
# every wrong choice is wrong
assert [c == S for c in CHOICES] == [False, False, True, False, False]

# ---- variant: 1/(1*3*5) + 1/(3*5*7) + 1/(5*7*9) + 1/(7*9*11) ----
vterms = [F(1, a * (a + 2) * (a + 4)) for a in (1, 3, 5, 7)]
V = sum(vterms)
assert V == F(8, 99), V
assert 5 - 1 == 4
for a in (1, 3, 5, 7):
    assert F(1, a * (a + 2) * (a + 4)) == F(1, 4) * (F(1, a * (a + 2)) - F(1, (a + 2) * (a + 4)))
assert F(1, 1 * 3) == F(1, 3) and F(1, 9 * 11) == F(1, 99)
assert F(1, 3) == F(33, 99) and F(1, 3) - F(1, 99) == F(32, 99)
assert F(1, 4) * F(32, 99) == F(8, 99)
# brute force with a common denominator
dv = lcm(15, 105, 315, 693)
assert dv == 3465 and [dv // b for b in (15, 105, 315, 693)] == [231, 33, 11, 5]
assert F(231 + 33 + 11 + 5, dv) == F(8, 99)
print("variant =", V)
print("all checks pass")
