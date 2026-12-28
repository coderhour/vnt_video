"""Verify 2026-12-24-girls-between-43-44 (amc_practice_amc8_mock_test_template:c2-885).

43% < girls/students < 44% (strict).  Smallest class?  Choices 7 16 23 25 100, correct_index 1 (16).
"""
from fractions import Fraction as F
from math import ceil

CHOICES = [7, 16, 23, 25, 100]
pct = lambda k, n: F(100 * k, n)


def works(n, lo, hi):
    return [k for k in range(n + 1) if lo < pct(k, n) < hi]


def smallest(lo, hi):
    return next((n, works(n, lo, hi)) for n in range(1, 1001) if works(n, lo, hi))


assert smallest(43, 44) == (16, [7]) and CHOICES[1] == 16
# --- landmark 3/7 ---
assert F(100, 7) == 14 + F(2, 7) and pct(3, 7) == 42 + F(6, 7) < 43
assert F(7, 3) == 2 + F(1, 3)
# --- table: biggest class under 2 1/3 x girls ---
lim = {k: k * F(7, 3) for k in range(1, 7)}
assert lim == {1: 2 + F(1, 3), 2: 4 + F(2, 3), 3: 7, 4: 9 + F(1, 3), 5: 11 + F(2, 3), 6: 14}
tab = {k: ceil(lim[k]) - 1 for k in lim}
assert tab == {1: 2, 2: 4, 3: 6, 4: 9, 5: 11, 6: 13}
p = {k: pct(k, n) for k, n in tab.items()}
assert p[1] == p[2] == p[3] == 50 and p[4] == 44 + F(4, 9) and 45 < p[5] < 46 < p[6] < 47
for k, n in tab.items():
    assert p[k] > 44 and all(pct(k, m) > p[k] for m in range(k, n))       # smaller classes: higher still
    assert all(pct(k, m) <= pct(3, 7) < 43 for m in range(n + 1, 300))     # bigger classes: too low
assert min(pct(k, n) for n in range(7, 16) for k in range(7, n + 1)) == pct(7, 15) and 46 < pct(7, 15) < 47
assert not any(works(n, 43, 44) for n in range(1, 16))
assert F(100, 16) == 6 + F(1, 4) and pct(7, 16) == 43 + F(3, 4)
# --- mixing ---
assert (3 + 4, 7 + 9) == (7, 16) and 42 < pct(3, 7) < 43 and 44 < pct(4, 9) < 45
for a in range(1, 8):                                                      # mixing lands strictly between
    for b in range(a, 9):
        for c in range(1, 8):
            for d in range(c, 9):
                if F(a, b) != F(c, d):
                    assert min(F(a, b), F(c, d)) < F(a + c, b + d) < max(F(a, b), F(c, d))
# --- traps ---
assert round(pct(3, 7)) == 43 and pct(4, 7) > 50 and not works(7, 43, 44)
assert works(23, 43, 44) == [10] and abs(pct(10, 23) - F(87, 2)) < F(1, 20)
assert pct(11, 25) == 44 and pct(10, 25) == 40 and not works(25, 43, 44)
assert not works(100, 43, 44) and pct(43, 100) == 43 and pct(44, 100) == 44
# --- variant 46..47 ---
assert smallest(46, 47) == (13, [6])
v = {k: pct(k, 2 * k + 1) for k in range(1, 7)}
assert [round(v[k]) for k in (1, 3, 4)] == [33, 43, 44] and v[2] == 40
assert v[5] == 45 + F(5, 11) < 46 and v[6] == 46 + F(2, 13)
assert all(v[k] < 46 for k in range(1, 6))
assert all(pct(k, m) < v[k] for k in v for m in range(2 * k + 2, 100))      # bigger classes: lower
assert all(pct(k, n) >= 50 for n in range(6, 13) for k in range(6, n + 1))
# pre-pause class strip: 20 icons drawn, 9 green, fading right end -> 20 is nearer 23 than 16 and is no choice
assert min(CHOICES, key=lambda c: abs(c - 20)) != 16 and 20 not in CHOICES
# thumbnail strip: 10 fading icons, nearest choice is 7
assert min(CHOICES, key=lambda c: abs(c - 10)) != 16 and 10 not in CHOICES
# --- six or fewer girls never fit, in a class of ANY size up to 1000 (the table's claim) ---
assert not any(43 < pct(k, n) < 44 for k in range(7) for n in range(max(k, 1), 1001))
assert all(n > 2 * k for n in range(1, 200) for k in works(n, 46, 47))     # under half -> more than double the players
print("ok: 16 (B), variant 13")
