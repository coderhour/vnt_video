"""Verify amc_practice_amc8_mixed_template:c1-725 (rectangle 12 by 8, two midpoint lines and a diagonal)."""
import json, os
from fractions import Fraction as F
from itertools import combinations
from math import gcd, isqrt

TEXT = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Whole number -> spoken words, as the narration writes them."""
    n = int(n)
    if n >= 100:
        return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def lst(ns):
    ns = [w(n) for n in ns]
    return ", ".join(ns[:-1]) + " and " + ns[-1]


def said(s):
    """A line of the script really says s (built from COMPUTED values)."""
    assert any(s.lower() in l.lower() for l in TEXT), "not in the script: " + s


CHOICES = [16, 18, 20, 24, 32]
CORRECT_INDEX = 0


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / F(2)


def inter(p, q, r, s):
    d1, d2 = (q[0] - p[0], q[1] - p[1]), (s[0] - r[0], s[1] - r[1])
    t = F((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / (d1[0] * d2[1] - d1[1] * d2[0])
    return (p[0] + t * d1[0], p[1] + t * d1[1])


def setup(wd, h, ae, cf):
    wd, h, ae, cf = map(F, (wd, h, ae, cf))
    A, B, C, D = (F(0), F(0)), (wd, F(0)), (wd, h), (F(0), h)
    E_, F_ = (ae, F(0)), (wd, h - cf)
    X, Y = inter(A, C, D, E_), inter(A, C, D, F_)
    return A, B, C, D, E_, F_, X, Y


A, B, C, D, E_, F_, X, Y = setup(12, 8, 6, 4)
assert area(D, X, Y) == 16 == CHOICES[CORRECT_INDEX]
# Solution 1
assert X[0] / 12 == F(1, 3) and (12 - Y[0]) / 12 == F(1, 3)          # AX = CY = AC/3, so XY is the middle third
assert X[0] / (12 - X[0]) == F(1, 2) == (12 - Y[0]) / Y[0]           # AX half of XC, CY half of YA
assert 12 * 8 == 96 and area(D, A, C) == 48
said("Triangle D A C is half of it, " + w(48)); said("One third of forty-eight is"); said("Sixteen square units!")
# Solution 2: 3 x 3 grid, in boxes from D (across, down)
box = lambda p: (p[0] / 4, (8 - p[1]) / F(8, 3))
assert box(E_) == (F(3, 2), 3) and box(F_) == (3, F(3, 2)) and box(X) == (1, 2) and box(Y) == (2, 1)
assert box(A) == (0, 3) and (0 + 1, 3 - 1) == box(X) and (0 + 2, 3 - 2) == box(Y)
corners = [area((0, 0), (0, 2), (1, 2)), area((1, 2), (2, 2), (2, 1)), area((0, 0), (2, 0), (2, 1))]
assert corners == [1, F(1, 2), 1] and 4 - sum(corners) == F(3, 2) == area((0, 0), (1, 2), (2, 1))
assert F(3, 2) / 9 == F(1, 6) and F(96, 6) == 16
assert corners == [F(1 * 2, 2), F(1 * 1, 2), F(2 * 1, 2)]              # each corner = half a rectangle
assert all(box((12 * F(k, 3), 8 * F(k, 3))) == (k, 3 - k) for k in range(4))  # diagonal AC: one up per box across
said("One and a half boxes are left, out of nine. That's one sixth, and one sixth of ninety-six is sixteen")
# Traps, as spoken
assert F(48, 2) == CHOICES[3] and F(2, 3) * 48 == CHOICES[4] == area(D, A, X) + area(D, Y, C)
assert area(D, A, X) == area(D, Y, C) == area(D, X, Y)               # three equal triangles fill 48
for c in (18, 20):
    assert c in CHOICES and 3 * c > 48; said(f"three times {w(c)} is {w(3 * c)}")
# Variant: 15 by 12, AE = 5, CF = 4
A, B, C, D, E_, F_, X, Y = setup(15, 12, 5, 4)
assert area(D, X, Y) == 45 and 45 not in CHOICES
assert F(5, 15) == F(1, 3) == F(4, 12) and X[0] / 15 == F(1, 4) == (15 - Y[0]) / 15 and (Y[0] - X[0]) / 15 == F(1, 2)
assert 15 * 12 / 2 == 90 == area(D, A, C); said("Half of ninety is"); said("Forty-five square units!")
said("A E is five and D C is fifteen. That's one to three"); said("C F is four and A D is twelve. One to three again")
said("one fourth of A C"); said("X Y is half of A C")
# Figure: the shaded part is 1/6 of ANY rectangle (off-scale is impossible)
for a, b in combinations((1, 2, 3, 5, 8, 12, 19), 2):
    q = setup(a, b, F(a, 2), F(b, 2)); assert area(q[3], q[6], q[7]) == F(a * b, 6)
# Off-scale rule (BUILD.md): with W : H drawn as r, the 12 as ruler reads 24/r and the 8 as ruler reads 32r/3. Their product is always 16 * 16,
# so one of them is <= 16, the SMALLEST choice: no rectangle keeps both rulers off 16. The figure stays 2 : 1 and is tagged "not to scale".
near = lambda v: min(CHOICES, key=lambda c: abs(c - v))
rulers = lambda r: (F(12) * (12 / r) / 6, F(8) * (8 * r) / 6)
for r in [F(k, 20) for k in range(10, 81)]:
    p, q = rulers(r); assert p * q == 16 ** 2 and min(p, q) <= 16 == min(CHOICES) and 16 in (near(p), near(q))
assert rulers(F(760, 380)) == (12, F(64, 3)) and near(F(64, 3)) == 20 and 12 not in CHOICES   # as drawn: no ruler reads exactly 16
print("ok: 16 (A), variant 45")
