"""Checks for amc_practice_amc10_algebra_template:c2-046 (answer D = 8) and every number in the video."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
L = lambda x: F(8) ** x + F(27) ** x
R = lambda x: F(12) ** x + F(18) ** x


def sign_changes(f, lo=-8.0, hi=8.0, n=16001):
    """Roots of f on a grid that avoids the integer roots, by sign change + bisection."""
    pts = [lo + 0.00037 + (hi - lo) * i / n for i in range(n)]
    out = []
    for a, b in zip(pts, pts[1:]):
        if (f(a) > 0) != (f(b) > 0):
            for _ in range(60):
                m = (a + b) / 2
                a, b = (m, b) if (f(m) > 0) == (f(a) > 0) else (a, m)
            out.append(round(a, 6))
    return out


# main question: exact solutions, and no others (numerically on [-8, 8], then by the shape of t + 1/t)
for x in (2, -2):
    assert 36 * L(x) == 61 * R(x)
main = lambda x: 36 * (8 ** x + 27 ** x) / (12 ** x + 18 ** x) - 61
roots = sign_changes(main)
assert roots == [-2.0, 2.0], roots
choices = [1, 2, 4, 8, 12]
assert sum(round(r) ** 2 for r in roots) == 8 == choices[3]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-046":
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q["correct_index"] == 3 and q["choices"][3] == "\\(8\\)"

# Solution 1: p = 2^x, q = 3^x
for p in range(1, 12):
    for q in range(1, 12):
        assert p**3 + q**3 == (p + q) * (p*p - p*q + q*q)
        assert p*p*q + p*q*q == p*q * (p + q)
        assert 36 * (p*p - p*q + q*q) - 61*p*q == 36*p*p - 97*p*q + 36*q*q
for t in range(-9, 10):
    assert (4*t - 9) * (9*t - 4) == 36*t*t - 97*t + 36
assert 36 * 36 == 1296 == 81 * 16 and 81 + 16 == 97 == 36 + 61
assert F(3, 2) ** 2 == F(9, 4) and F(3, 2) ** -2 == F(4, 9)

# Solution 2: mirror trick, small tests, and why only one positive x
assert 8 * 27 == 12 * 18 == 216
for x in range(-5, 6):
    assert L(-x) * F(216) ** x == L(x) and R(-x) * F(216) ** x == R(x)
    t = F(3, 2) ** x
    assert L(x) / R(x) == t + 1 / t - 1
assert [(36 * L(x), 61 * R(x)) for x in (0, 1, 2)] == [(72, 122), (1260, 1830), (28548, 28548)]
assert F(9, 4) + F(4, 9) == F(97, 36) == F(61, 36) + 1
for i in range(101, 400):  # t > 1, growing by d: the flip loses less than d
    t, d = F(i, 100), F(1, 100)
    assert 1 / t - 1 / (t + d) == d / (t * (t + d)) < d

# traps
assert 2**2 == 4                      # C: only x = 2
assert F(9, 4) * F(4, 9) == 1         # A: product of the two values of t
assert (-1 + 1) * (36 - 97 + 36) == 0 and 3 * 4 == 12  # E: third root t = -1 of the cubic, counted as another 4
for t in (F(-1), F(9, 4), F(4, 9)):
    assert 36 * (1 + t**3) == 61 * (t + t*t)

# variant: 10*8^x + 10*125^x = 19(20^x + 50^x) -> x = 1, -1
for x in (1, -1):
    assert 10 * (F(8)**x + F(125)**x) == 19 * (F(20)**x + F(50)**x)
assert 10 * (8 + 125) == 19 * (20 + 50) == 1330
var = lambda x: 10 * (8**x + 125**x) / (20**x + 50**x) - 19
assert sign_changes(var, -5, 5) == [-1.0, 1.0]
for t in range(-9, 10):
    assert (2*t - 5) * (5*t - 2) == 10*t*t - 29*t + 10
assert 10 * 10 == 100 == 25 * 4 and 25 + 4 == 29 == 10 + 19

# narration shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass:", len(lines), "lines")
