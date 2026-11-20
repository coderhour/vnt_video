"""Verify 2026-11-19-sum-inverse-squares (amc_practice_amc8_arithmetic_template:c1-739).

Which is closest to 1/1^2 + 1/2^2 + ... + 1/100^2 ?  Choices 1, 1.25, 1.65, 2, 5.19 (correct_index 2).
Exact arithmetic with Fraction throughout.
"""
from fractions import Fraction as F

choices = [F(1), F(125, 100), F(165, 100), F(2), F(519, 100)]
CORRECT = 2


def closest(x, chs):
    d = [abs(x - c) for c in chs]
    return d.index(min(d))


def sq_sum(a, b):
    return sum(F(1, k * k) for k in range(a, b + 1))


S = sq_sum(1, 100)
print("S =", float(S))
assert closest(S, choices) == CORRECT
assert abs(float(S) - 1.63498) < 1e-4

# midpoints between neighbouring choices (the "decision window" for 1.65)
lo_mid = (choices[1] + choices[2]) / 2   # 1.45
hi_mid = (choices[2] + choices[3]) / 2   # 1.825
assert lo_mid == F(145, 100) and hi_mid == F(1825, 1000)

# ---------- Solution 1: domino squeeze, first two terms kept exact ----------
head = F(1) + F(1, 4)
assert head == F(5, 4)
# concrete checks shown on screen for k = 3
assert F(1, 3 * 4) < F(1, 9) < F(1, 2 * 3)
assert F(1, 2 * 3) == F(1, 2) - F(1, 3) and F(1, 3 * 4) == F(1, 3) - F(1, 4)
for k in range(3, 101):
    assert F(1, k * (k + 1)) < F(1, k * k) < F(1, (k - 1) * k)
    assert F(1, (k - 1) * k) == F(1, k - 1) - F(1, k)
    assert F(1, k * (k + 1)) == F(1, k) - F(1, k + 1)
ceil_tail = sum(F(1, (k - 1) * k) for k in range(3, 101))
floor_tail = sum(F(1, k * (k + 1)) for k in range(3, 101))
assert ceil_tail == F(1, 2) - F(1, 100)          # 0.49
assert floor_tail == F(1, 3) - F(1, 101)         # ~0.3234
assert floor_tail > F(1, 3) - F(1, 12) == F(1, 4)  # "a third minus a crumb is more than a quarter"
assert F(1, 101) < F(1, 12)
upper1 = head + ceil_tail       # 1.74
lower1 = head + floor_tail      # ~1.5734
assert lower1 < S < upper1
assert F(3, 2) < lower1 and upper1 < F(7, 4)     # 1.5 < S < 1.75
print("Sol1 window:", float(lower1), float(upper1), "-> said: between 1 1/2 and 1 3/4")
# every x in (1.5, 1.75): within 0.15 of 1.65, more than 0.25 from 1.25 and 2
assert lo_mid < F(3, 2) and F(7, 4) < hi_mid
assert F(165, 100) - F(3, 2) == F(15, 100) and F(7, 4) - F(165, 100) == F(1, 10)
assert F(3, 2) - F(125, 100) == F(1, 4) and F(2) - F(7, 4) == F(1, 4)

# ---------- Solution 2: odd-neighbour dominoes, sharper ceiling ----------
# (2k-1)(2k+1) = (2k)^2 - 1 : 3*5=15<16, 5*7=35<36, 7*9=63<64
for k, (a, b, sq) in zip((2, 3, 4), ((3, 5, 16), (5, 7, 36), (7, 9, 64))):
    assert a * b == sq - 1 and sq == (2 * k) ** 2
assert F(1, 4) == F(4, 16) < F(4, 15) == F(2, 3) - F(2, 5)
assert F(1, 9) == F(4, 36) < F(4, 35) == F(2, 5) - F(2, 7)
for k in range(2, 101):
    assert F(1, k * k) == F(4, (2 * k) ** 2) < F(4, (2 * k - 1) * (2 * k + 1))
    assert F(4, (2 * k - 1) * (2 * k + 1)) == F(2, 2 * k - 1) - F(2, 2 * k + 1)
assert 199 * 201 == 200 ** 2 - 1 and F(1, 100 ** 2) < F(2, 199) - F(2, 201)
ceil2_tail = sum(F(2, 2 * k - 1) - F(2, 2 * k + 1) for k in range(2, 101))
assert ceil2_tail == F(2, 3) - F(2, 201)
upper2 = 1 + ceil2_tail
assert S < upper2 < F(5, 3)
assert F(5, 3) < hi_mid
print("Sol2 ceiling:", float(upper2), "< 5/3 =", float(F(5, 3)))
# window (1.5, 5/3) contains 1.65; width 1/6
assert F(3, 2) < F(165, 100) < F(5, 3) and F(5, 3) - F(3, 2) == F(1, 6)
# fun fact line: no matter how many terms, the total never reaches 1 2/3
for N in (100, 1000, 10000):
    assert sq_sum(1, N) < 1 + F(2, 3) - F(2, 2 * N + 1) < F(5, 3)

# ---------- Traps ----------
# A: first term only
assert sq_sum(1, 1) == choices[0]
# B: first two terms only
assert sq_sum(1, 2) == choices[1]
# D: domino ceiling used from the very first gap: 1 + (1 - 1/100) = 1.99 -> closest to 2
trapD = 1 + sum(F(1, (k - 1) * k) for k in range(2, 101))
assert trapD == 1 + 1 - F(1, 100) == F(199, 100)
assert closest(trapD, choices) == 3
assert trapD > S  # it is a ceiling, not the value
# E: forgot to square: 1 + 1/2 + ... + 1/100
H = sum(F(1, k) for k in range(1, 101))
print("harmonic:", float(H))
assert round(float(H), 2) == 5.19 and closest(H, choices) == 4

# ---------- Pre-pause figure: bars 1, 1/4, 1/9, 1/16, ..., 1/100^2 (only 4 + last drawn) ----------
stack = sq_sum(1, 4) + F(1, 100 ** 2)
print("stacked visible bars:", float(stack))
assert closest(stack, choices) != CORRECT  # nearest 1.25, can't be measured into the answer
assert closest(sq_sum(1, 4), choices) == 1

# running-total chips shown in Solution 1 intro (after the pause)
for n, val in ((1, 1.0), (2, 1.25), (3, 1.3611), (4, 1.4236), (5, 1.4636)):
    assert abs(float(sq_sum(1, n)) - val) < 1e-4

# ---------- Variant ----------
# Which is closest to 1/2^2 + 1/3^2 + ... + 1/50^2 ?  0.25, 0.36, 0.63, 1, 3.5  -> 0.63
vch = [F(25, 100), F(36, 100), F(63, 100), F(1), F(35, 10)]
V = sq_sum(2, 50)
print("variant V =", float(V))
assert closest(V, vch) == 2
vhead = F(1, 4)
vfloor = vhead + (F(1, 3) - F(1, 51))
vceil = vhead + (F(1, 2) - F(1, 50))
assert sum(F(1, k * (k + 1)) for k in range(3, 51)) == F(1, 3) - F(1, 51)
assert sum(F(1, (k - 1) * k) for k in range(3, 51)) == F(1, 2) - F(1, 50)
assert vfloor < V < vceil
assert F(1, 3) - F(1, 51) > F(1, 4)        # a third minus a crumb > a quarter
assert vfloor > F(1, 2) and vceil < F(3, 4)  # between 1/2 and 3/4
vlo_mid = (vch[1] + vch[2]) / 2   # 0.495
vhi_mid = (vch[2] + vch[3]) / 2   # 0.815
assert vlo_mid < F(1, 2) and F(3, 4) < vhi_mid
# variant's trap mirrors
assert vch[0] == F(1, 4)                                   # first term only
assert round(float(sq_sum(2, 3)), 2) == 0.36               # first two terms
assert closest(F(1) - F(1, 50), vch) == 3                  # domino ceiling from first gap: 1/1 - 1/50 = 0.98
assert round(float(sum(F(1, k) for k in range(2, 51))), 2) == 3.50  # forgot to square
print("variant window:", float(vfloor), float(vceil))
print("ALL CHECKS PASS")
