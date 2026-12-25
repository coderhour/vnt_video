"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

P2 = lambda x: x * x - 2 * x + 6
Q2 = lambda x: x * x + x + 4
VP2 = lambda x: x * x + 20
VQ2 = lambda x: x * x - 6 * x + 24
CHOICES = [-3, -1, 1, 2, 3]


def solve(p2, q2, k):
    """All real roots of sqrt(p2) - sqrt(q2) = k by sign changes on a fine grid (step 1/64, x from -200 to 200)."""
    f = lambda x: sqrt(p2(x)) - sqrt(q2(x)) - k
    out, xs = [], [i / 64 for i in range(-12800, 12801)]
    for a, b in zip(xs, xs[1:]):
        if f(a) == 0:
            out.append(a)
        elif f(a) * f(b) < 0:
            for _ in range(80):
                m = (a + b) / 2
                a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
            out.append(a)
    return out


# Insides are always positive (negative discriminants), so the ropes always have real, positive lengths
for b, c in [(-2, 6), (1, 4), (0, 20), (-6, 24)]:
    assert b * b - 4 * c < 0

# Main and variant answers, found without the algebra
assert solve(P2, Q2, 1) == [-1] and CHOICES[1] == -1
assert solve(VP2, VQ2, 2) == [4]
# The fakes solve the equation with the opposite sign
assert solve(P2, Q2, -1) == [3] and solve(VP2, VQ2, -2) == [-4]

# Identities (quadratics that agree at more than 3 points are equal)
for x in [F(i, 3) for i in range(-30, 31)]:
    assert P2(x) - Q2(x) == 2 - 3 * x
    assert P2(x) - Q2(x) - 1 == 1 - 3 * x                                # solution 1: 2q
    assert (1 - 3 * x) ** 2 == 1 - 6 * x + 9 * x * x and 4 * Q2(x) == 4 * x * x + 4 * x + 16
    assert (1 - 3 * x) ** 2 - 4 * Q2(x) == 5 * x * x - 10 * x - 15 == 5 * (x - 3) * (x + 1)
    w = x * x - 2 * x
    assert (3 - 3 * x) ** 2 == 9 * (w + 1) and P2(x) == w + 6             # solution 2
    assert 9 * (w + 1) - 4 * (w + 6) == 5 * w - 15
    assert VP2(x) - VQ2(x) == 6 * x - 4 == 2 * (3 * x - 2)                # variant
    assert (3 * x - 2) + 2 == 3 * x and 4 * VP2(x) == 4 * x * x + 80
    assert (3 * x) ** 2 - 4 * VP2(x) == 5 * (x * x - 16)

# Checks said aloud
assert (P2(3), Q2(3)) == (9, 16) and 1 - 3 * 3 == -8 and 2 - 3 * 3 == -7
assert (P2(-1), Q2(-1)) == (9, 4) and 2 - 3 * -1 == 5 == 3 + 2
assert (P2(1), Q2(1)) == (5, 6)
assert 3 + -1 == CHOICES[3] and 3 == CHOICES[4] and 3 * -1 == CHOICES[0] and -(-1) == CHOICES[2]
assert (VP2(4), VQ2(4)) == (36, 16) and 3 * 4 - 2 == 10 and 3 * -4 - 2 == -14

# Rope pixels in brief.md: 260 px per unit (main), 150 px per unit (variant)
assert [(round(260 * sqrt(P2(x))), round(260 * sqrt(Q2(x)))) for x in (0, 1, 2, 3, -1)] == [
    (637, 520), (581, 637), (637, 822), (780, 1040), (780, 520)]
assert [150 * sqrt(f(4)) for f in (VP2, VQ2)] == [900, 600] and [150 * sqrt(f(-4)) for f in (VP2, VQ2)] == [900, 1200]
assert isclose(P2(2 / 3), Q2(2 / 3))                                      # ropes are equal at x = 2/3

n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines; answer -1 (B); variant 4")
