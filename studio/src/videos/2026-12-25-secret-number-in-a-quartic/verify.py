"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import sqrt
from pathlib import Path

f = lambda x: x**4 - 10 * x**2 - x + 20
g = lambda x: x**4 - 18 * x**2 + x + 72
r = lambda sign, n, pm=1: (sign + pm * sqrt(n)) / 2
near = lambda a, b: abs(a - b) < 1e-9


def roots(p):
    """All real roots by sign changes on a grid (step 1/64, -50..50); a quartic with 4 of them has no others."""
    out, xs = [], [i / 64 for i in range(-3200, 3201)]
    for a, b in zip(xs, xs[1:]):
        assert p(a) != 0
        if p(a) * p(b) < 0:
            for _ in range(80):
                m = (a + b) / 2
                a, b = (m, b) if p(a) * p(m) > 0 else (a, m)
            out.append(a)
    return out


# Answers found without the algebra
main, var = roots(f), roots(g)
assert len(main) == len(var) == 4
assert all(near(a, b) for a, b in zip(main, sorted([r(-1, 17), r(-1, 17, -1), r(1, 21), r(1, 21, -1)])))
assert all(near(a, b) for a, b in zip(var, sorted([r(-1, 37), r(-1, 37, -1), r(1, 33), r(1, 33, -1)])))
choices = [r(-1, 17), r(1, 13), r(1, 17), r(1, 21), r(1, 29)]
assert [near(c, main[-1]) for c in choices] == [False, False, False, True, False]
assert near(var[-1], r(1, 33))
assert [round(x, 2) for x in main] == [-2.56, -1.79, 1.56, 2.79]
assert [round(x, 2) for x in var] == [-3.54, -2.37, 2.54, 3.37]

# Identities at many exact points (more points than the degree, so they hold for all x)
pts = [F(i, 3) for i in range(-20, 21)]
for x in pts:
    assert f(x) == (x * x + x - 4) * (x * x - x - 5)
    assert g(x) == (x * x + x - 9) * (x * x - x - 8)
    assert (x * x + x - 5) * (x * x - x - 4) == f(x) + 2 * x                # choice C: wrong brackets, +x
    assert (2 * x * x + 1) ** 2 - 4 * (x**4 - x) == 4 * x * x + 4 * x + 1 == (2 * x + 1) ** 2
    assert (2 * x * x + 1 + 2 * x + 1) / 2 == x * x + x + 1 and (2 * x * x + 1 - 2 * x - 1) / 2 == x * x - x
    assert (2 * x * x + 1) ** 2 - 4 * (x**4 + x) == (2 * x - 1) ** 2         # variant
    assert (2 * x * x + 1 - 2 * x + 1) / 2 == x * x - x + 1 and (2 * x * x + 1 + 2 * x - 1) / 2 == x * x + x
    for a in range(-3, 12):
        assert x**4 - 2 * a * x * x - x + a * a - a == a * a - (2 * x * x + 1) * a + x**4 - x
    assert f(x) == 5**2 - (2 * x * x + 1) * 5 + x**4 - x and g(x) == 9**2 - (2 * x * x + 1) * 9 + x**4 + x
    for k, m, w in [(1, -4, -5), (2, 3, 7), (-3, 5, -2)]:                    # the 3 by 3 product table
        assert (x * x + k * x + m) * (x * x - k * x + w) == x**4 + (m + w - k * k) * x * x + k * (w - m) * x + m * w

# Whole-number splits: only k = 1 and its mirror
R = range(-25, 26)
assert [(k, m, w) for k in R for m in R for w in R
        if m * w == 20 and k * (w - m) == -1 and m + w - k * k == -10] == [(-1, -5, -4), (1, -4, -5)]

# Size claims
assert 10 == 2 * 5 and 20 == 5**2 - 5 and 18 == 2 * 9 and 72 == 9**2 - 9
assert r(-1, 17) < 2 < 2.5 < r(1, 21) < 3 and 4 < sqrt(17) < 5 and 4 < sqrt(21) < 5
assert r(-1, 37) < 3 < r(1, 33) and sqrt(37) < 7 and sqrt(33) > 5
assert r(-1, 17, -1) < 0 and r(1, 21, -1) < 0
# Traps
assert near(choices[0], sorted(main)[-2])
assert near(max(r(-1, 21), r(1, 17)), choices[2])
assert near(choices[1] ** 2 - choices[1] - 3, 0) and near(choices[4] ** 2 - choices[4] - 7, 0)
assert all(abs(f(choices[i])) > 1 for i in (1, 2, 4)) and 20 % 3 and 20 % 7

n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines; answer (1+sqrt21)/2 (D); variant (1+sqrt33)/2")
