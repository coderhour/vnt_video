"""Verify amc_practice_amc8_geometry_template:c1-611 (trapezoid 12 and 6, segment through the diagonals' crossing)."""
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


CHOICES = [4, 8, 9, 12, 18]
CORRECT_INDEX = 1


def solve(ab, dc, slant, h):
    """A(0,0) B(ab,0) C(slant+dc,h) D(slant,h): P by intersecting AC and BD; returns (P, E, F, down fraction)."""
    ab, dc, slant, h = map(F, (ab, dc, slant, h))
    cx = slant + dc                                                  # AC: t(cx, h);  BD: (ab,0) + u(slant-ab, h) -> t = u
    t = ab / (cx - slant + ab)
    P = (t * cx, t * h)
    assert P == (ab + t * (slant - ab), t * h)
    E = (slant * P[1] / h, P[1])                                     # on AD
    Fp = (ab + (cx - ab) * P[1] / h, P[1])                           # on BC
    return P, E, Fp, 1 - t


for slant in (F(-3), F(0), F(3, 2), F(4), F(9)):                     # any slant, any height
    for h in (1, 5, 6, 20):
        P, E, Fp, down = solve(12, 6, slant, h)
        assert Fp[0] - E[0] == 8 == CHOICES[CORRECT_INDEX]
        assert P[0] - E[0] == 4 == Fp[0] - P[0] and down == F(1, 3)
        # width grows steadily: at fraction k down it is 6 + 6k
        for k in (F(0), F(1, 4), F(1, 3), F(1, 2), F(1)):
            y = h * (1 - k); left = slant * y / h; right = 12 + (slant + 6 - 12) * y / h
            assert right - left == 6 + 6 * k
        P, E, Fp, down = solve(30, 20, slant, h)                     # variant
        assert Fp[0] - E[0] == 24 and P[0] - E[0] == 12 == Fp[0] - P[0] and down == F(2, 5)
assert F(12, 3) == 4 and 6 + F(1, 3) * 6 == 8
said("One third of twelve is four"); said("Six plus two is eight"); said("Eight units long!")

# Traps, as spoken
assert F(8, 2) == CHOICES[0] and F(6 + 12, 2) == CHOICES[2] and CHOICES[3] == 12 and 6 + 12 == CHOICES[4] > 12
# Variant
assert F(20, 30) == F(2, 3) and 2 + 3 == 5 and F(2, 5) * 30 == 12 and F(20 + 30, 2) == 25 and 24 not in CHOICES
said("two fifths of thirty is twelve"); said("Twenty-four units long!"); said("If you got twenty-five")

for c in CHOICES:                                                    # the question line reads out every choice; four get a trap
    said(w(c))
said("the average of six and twelve"); said("The bases are twenty on top and thirty below, so the ratio is two to three"); said("two fifths of the way down")
# Figure before the pause is OFF scale: top drawn 3/10 of the bottom. Neither label works as a ruler for EF.
A_, D_, C_ = (0, 0), (F(12, 5), 6), (6, 6)                           # drawing units (B = (12, 0))
P, E, Fp, _ = solve(12, F(18, 5), F(12, 5), 6)
ef = Fp[0] - E[0]
near = lambda v: min(CHOICES, key=lambda c: abs(c - v))
r12, r6 = ef, ef * 6 / F(18, 5)
assert near(r12) != 8 and near(r6) != 8, (float(r12), float(r6))
print("off-scale: E", *map(float, E), "F", *map(float, Fp), "P", *map(float, P), "| EF reads", round(float(r12), 2), "/", round(float(r6), 2))
# Variant before its pause: top drawn 12 long (of 30), slant 6. Neither 30 nor 20 as a ruler gives 24.
P, E, Fp, _ = solve(30, 12, 6, 14)
v = Fp[0] - E[0]
for ruler in (v, v * 20 / 12):
    assert min((12, 20, 24, 25, 30), key=lambda c: abs(c - ruler)) not in (24, 25) and abs(ruler - 24) > 4, float(ruler)
print("variant off-scale reads", round(float(v), 2), "/", round(float(v * 20 / 12), 2))
print("true: ", [tuple(map(float, q)) for q in solve(12, 6, F(3, 2), 6)[:3]])
print("variant (30, 20, slant 2.5, h 14):", [tuple(map(float, q)) for q in solve(30, 20, F(5, 2), 14)[:3]])
print("ok: 8 (B), variant 24")
