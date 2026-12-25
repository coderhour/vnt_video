"""Verify up-x-down-two-x: bank arithmetic c1-247. Up x%, then down 2x%, ends at 88%."""
from fractions import Fraction as F
import json, os
choices = [4, 6, 10, 12, 20]; correct_index = 2
def end(x, s=100): return F(s) * (1 + F(x, 100)) * (1 - F(2 * x, 100))
def solve(t): return [F(n, 10) for n in range(1, 501) if end(F(n, 10)) == t]  # cut 2x% <= 100%, so x <= 50; tenths
assert solve(88) == [10] and choices[correct_index] == 10
xs = [F(n, 10) for n in range(0, 501)]
assert all(end(a) > end(b) for a, b in zip(xs, xs[1:]))        # bigger x ends lower -> unique
assert all(end(x, 37) / 37 == end(x) / 100 for x in choices)    # starting price doesn't matter
for x in xs[1:]:
    extra = F(2 * x, 100) * x
    assert extra == x * x / 50 and 100 - end(x) == x + extra > x         # loses x, plus the extra piece
    assert 50 * (100 - end(x)) == 50 * x + x * x == x * (x + 50)
    assert F(2 * x, 100) * (100 + x) > 2 * x                               # cut takes more than 2x dollars
assert 100 - 88 == 12 and 50 * 12 == 600 == 10 * 60 and 60 - 10 == 50
assert F(110) * F(1, 10) == 11 and 2 * 11 == 22 and 110 - 22 == 88
assert all(F(2*a,100)*a < F(2*b,100)*b for a, b in zip(xs, xs[1:]))   # the extra piece grows with x
assert min(choices, key=lambda c: abs(c - 25)) != 10                   # brief: off-scale raise drawn at 1/4 of the bar
# traps
drop = 100 - 88
assert drop == choices[3] and 2 * 10 == choices[4]
assert F(drop, 1 + 2) == choices[0] and F(drop, 2) == choices[1]
assert [round(float(end(x))) for x in choices] == [96, 93, 88, 85, 72]   # chips in the brief
# variant
assert solve(52) == [30] and 100 - 52 == 48 and 48 * 50 == 2400 == 30 * 80 and 80 - 30 == 50
assert F(130) * F(60, 100) == 78 and 130 - 78 == 52
print("ok: 10 (C), variant 30")
