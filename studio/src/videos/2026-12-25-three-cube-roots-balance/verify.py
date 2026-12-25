"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import copysign, isclose, sqrt
from pathlib import Path

CHOICES = [4, 5, 8, 10, 20]
cbrt = lambda t: copysign(abs(t) ** (1 / 3), t)
left = lambda x, a: cbrt(x + a) + cbrt(x - a)


def ties(a, k):
    """Real x with cbrt(x+a) + cbrt(x-a) = cbrt(kx), found by sign changes only (grid step 1/64 from -200 to 200, no algebra)."""
    f = lambda x: left(x, a) - cbrt(k * x)
    xs, out = [i / 64 for i in range(-12800, 12801)], []
    vals = [0 if abs(f(x)) < 1e-12 else f(x) for x in xs]
    out += [x for x, y in zip(xs, vals) if y == 0]
    for (p, fp), (q, fq) in zip(zip(xs, vals), zip(xs[1:], vals[1:])):
        if fp * fq < 0:
            for _ in range(80):
                m = (p + q) / 2
                p, q = (m, q) if f(m) * fp > 0 else (p, m)
            out.append(p)
    return sorted(out)


# Main and variant answers
main, var = ties(2, 5), ties(5, 2)
assert len(main) == 3 and all(isclose(x, y, abs_tol=1e-9) for x, y in zip(main, [-sqrt(5), 0, sqrt(5)]))
assert var == [-5, 0, 5] and sum(x * x for x in var) == 50
assert isclose(sum(x * x for x in main), CHOICES[3])

# Solution 1: identities
for i in range(-20, 21):
    x = F(i, 3)
    assert (x + 2) * (x - 2) * 5 * x == 5 * x**3 - 20 * x
    assert 5 * x**3 - 20 * x - x**3 == 4 * x * (x * x - 5)
    for j in range(-20, 21):
        v = F(j, 7)
        assert (x + v) ** 3 == x**3 + 3 * x * x * v + 3 * x * v * v + v**3 == x**3 + v**3 + 3 * x * v * (x + v)

# Exact check at root five: (a, b) means a + b*sqrt(5)
mul = lambda p, q: (p[0] * q[0] + 5 * p[1] * q[1], p[0] * q[1] + p[1] * q[0])
u, v, r5 = (F(1, 2), F(1, 2)), (F(-1, 2), F(1, 2)), (F(0), F(1))
assert mul(u, u) == (F(3, 2), F(1, 2)) and mul(mul(u, u), u) == (2, 1)
assert mul(v, v) == (F(3, 2), F(-1, 2)) and mul(mul(v, v), v) == (-2, 1)
assert (u[0] + v[0], u[1] + v[1]) == r5 and mul(mul(r5, r5), r5) == (0, 5)
assert mul(u, v) == (1, 0)                                            # so x = uvw holds: 1 * root five

# Solution 2: symmetry and squeeze
for x in (0.7, 2, 3, 11):
    assert isclose(left(-x, 2), -left(x, 2))
assert F(3, 2) ** 3 == F(27, 8) < 5 and F(5, 2) ** 3 == F(125, 8) > 15
assert left(2, 2) < cbrt(10) and left(3, 2) > 2.5 > cbrt(15)
assert [c for c in CHOICES if 2 * 2**2 < c < 2 * 3**2] == [10]

# Traps
assert CHOICES[0] == 2**2 and CHOICES[1] == 5 and CHOICES[2] == 2**2 + (-2) ** 2 and CHOICES[4] == 4 * 5

# Pixels in brief.md: bars 300 px per unit; number line 960 + 200x
assert [round(300 * t) for t in (cbrt(4), cbrt(10), cbrt(5), 1, left(3, 2), cbrt(15), 2.5)] == [476, 646, 513, 300, 813, 740, 750]
assert [960 + 200 * x for x in (-3, -2, 0, 2, 3)] == [360, 560, 960, 1360, 1560] and round(960 + 200 * sqrt(5)) == 1407

n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines; answer 10 (D); variant 50")
