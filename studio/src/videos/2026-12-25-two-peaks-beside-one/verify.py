"""Checks for 2026-12-25-two-peaks-beside-one (exact where possible)."""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def f(x, k=11):
    return x * (x * x + 1) / (x**4 + k * x * x + 1)


def mul(a, b):  # polynomials, lowest power first
    out = [0] * (len(a) + len(b) - 1)
    for i, p in enumerate(a):
        for j, q in enumerate(b):
            out[i + j] += p * q
    return out


# question + variant: value = t/(t^2 + r^2), bottom - 2r*top = (x^2 - rx + 1)^2
grid = [F(n, 60) for n in range(-1200, 1201)]
for k, r in ((11, 3), (18, 4)):
    best = F(1, 2 * r)
    assert k - 2 == r * r
    assert [1, -2 * r, k, -2 * r, 1] == mul([1, -r, 1], [1, -r, 1])  # proves the bound for every real x
    assert r * r - 4 > 0  # x + 1/x = r has real solutions
    for s in (1, -1):
        assert math.isclose(f((r + s * math.sqrt(r * r - 4)) / 2, k), best)
    vals = [f(x, k) for x in grid]
    assert all(v < best for v in vals) and best - max(vals) < F(1, 10000)  # brute force
    for x in grid:
        assert x**4 + k * x * x + 1 >= 1
        assert (f(x, k) > 0) == (x > 0)
        if x > 0:
            t = x + 1 / x
            assert t >= 2 and f(x, k) == t / (t * t + r * r) == f(1 / x, k)

# choices
choices = [F(1, 9), F(1, 8), F(1, 7), F(2, 13), F(1, 6)]
assert choices[4] == F(1, 6)  # correct_index 4
assert f(F(2)) == f(F(1, 2)) == F(10, 61)  # intro
assert f(F(1)) == F(2, 13) == choices[3]
assert all(c < F(2, 13) for c in choices[:3]) and F(1, 7) == F(2, 14)
assert f(F(1)) < f(F(9, 10)) and f(F(1)) < f(F(11, 10))  # a dip at x = 1
assert f(F(1), 18) == F(1, 10)  # variant's x = 1 value (not the largest)

# graph points in the brief
for x, y in ((0.382, 0.1667), (1, 0.1538), (2, 0.1639), (2.618, 0.1667), (4.5, 0.1509)):
    assert abs(f(x) - y) < 6e-5, (x, f(x))
assert abs(f(0.145) - 0.12) < 5e-4

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
print("ok:", len(lines), "lines,", sum(len(l.split()) for l in lines), "words; answer 1/6 (E), variant 1/8")
