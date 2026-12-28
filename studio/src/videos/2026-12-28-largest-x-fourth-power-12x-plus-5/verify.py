"""Verify 2026-12-28-largest-x-fourth-power-12x-plus-5 (amc_practice_amc10_algebra_template:c6-065).

Largest real x with x^4 = 12x + 5. Answer 1 + sqrt(2) (choice B, index 1).
Variant: x^4 = 24x + 32 -> 1 + sqrt(5).
"""
import json
from fractions import Fraction as F
from pathlib import Path

import numpy as np
import sympy as sp

x = sp.symbols("x")
r = sp.sqrt
same = lambda p, q: sp.expand(p - q) == 0


def reals(m, b):
    """Real solutions of x^4 = m x + b, numerically (independent of the algebra below)."""
    return sorted(t.real for t in np.roots([1, 0, 0, -m, -b]) if abs(t.imag) < 1e-9)


# --- answer ---
choices = [-1 + r(2), 1 + r(2), 1 + r(3), 2 + r(2), 2 + r(3)]
sol = reals(12, 5)
assert len(sol) == 2
assert [abs(float(c) - sol[-1]) < 1e-9 for c in choices] == [False, True, False, False, False]
assert same(choices[1] ** 4, 12 * choices[1] + 5)
assert [same(c**4, 12 * c + 5) for c in choices] == [False, True, False, False, False]

# --- solution 1: bowl and line ---
bowl = lambda t: t**4
line = lambda t: 12 * t + 5
h = F(5, 2)
assert (bowl(-1), line(-1)) == (1, -7)
assert (bowl(0), line(0)) == (0, 5)
assert (bowl(2), line(2)) == (16, 29)
assert (bowl(h), line(h)) == (F(625, 16), 35) and round(float(bowl(h))) == 39
assert -1 < sol[0] < 0 and 2 < sol[1] < h
assert sp.diff(x**4, x, 2) == 12 * x**2  # never negative: a line meets the bowl at most twice
assert F(3, 2) ** 2 == F(9, 4) and 2 < F(9, 4) < 3  # root 2 < 1 1/2 < root 3
assert choices[0] < 1 and all(c > sp.Rational(5, 2) for c in choices[2:])
assert 2 < choices[1] < sp.Rational(5, 2)

# --- solution 2: a square on each side ---
grown = lambda n, rhs: sp.expand((x**2 + n) ** 2 - x**4 + rhs)
R = 12 * x + 5
assert same((x**2 + 1) ** 2 - x**4, 2 * x**2 + 1) and same((x**2 + 2) ** 2 - x**4, 4 * x**2 + 4)
assert same(grown(1, R), 2 * x**2 + 12 * x + 6)
assert same(2 * (x + 3) ** 2, 2 * x**2 + 12 * x + 18) and sp.discriminant(grown(1, R), x) != 0
assert same(grown(2, R), 4 * x**2 + 12 * x + 9) and same(grown(2, R), (2 * x + 3) ** 2)
assert same((x**2 + 2) - (-2 * x - 3), x**2 + 2 * x + 5)
assert same(x**2 + 2 * x + 5, (x + 1) ** 2 + 4)  # >= 4, never 0
assert same((x**2 + 2) - (2 * x + 3), x**2 - 2 * x - 1)
assert same(x**2 - 2 * x + 1, (x - 1) ** 2)
assert set(sp.solve((x - 1) ** 2 - 2, x)) == {1 + r(2), 1 - r(2)}

# --- traps: larger root of each slip ---
big = lambda e: max(sp.solve(e, x))
assert same(big(x**2 + 2 * x - 1), choices[0])  # A: -2x became +2x
assert same(big((x - 1) ** 2 - (1 + 1 + 1)), choices[2])  # C: 1 added twice on the right
assert same(big((x - 2) ** 2 - 2), choices[3])  # D: (x - 2)^2 instead of (x - 1)^2
assert same((x - 2) ** 2, x**2 - 4 * x + 4)
assert same(big((x - 2) ** 2 - 3), choices[4])  # E: both slips

# --- variant ---
V = 24 * x + 32
assert same(grown(2, V), 4 * x**2 + 24 * x + 36) and same(grown(2, V), (2 * x + 6) ** 2)
assert same((x**2 + 2) + (2 * x + 6), x**2 + 2 * x + 8) and same(x**2 + 2 * x + 8, (x + 1) ** 2 + 7)
assert same((x**2 + 2) - (2 * x + 6), x**2 - 2 * x - 4) and same(x**2 - 2 * x - 4, (x - 1) ** 2 - 5)
assert abs(reals(24, 32)[-1] - float(1 + r(5))) < 1e-9 and same((1 + r(5)) ** 4, 24 * (1 + r(5)) + 32)

# --- brief.md figure coordinates (px) ---
X = lambda t: 320 + 200 * t
Y = lambda y: 830 - 10.6 * (y + 12)
near = lambda p, q: abs(p[0] - q[0]) <= 1 and abs(p[1] - q[1]) <= 1
P = lambda t, f: (X(t), Y(f(t)))
assert near((X(0), Y(0)), (320, 703))
for t, pb, pl in [(-1, (120, 692), (120, 777)), (0, (320, 703), (320, 650)), (2, (720, 533), (720, 395)), (2.5, (820, 289), (820, 332))]:
    assert near(P(t, bowl), pb) and near(P(t, line), pl), t
assert near(P(sol[0], line), (237, 702)) and near(P(sol[1], line), (803, 343))
assert near(P(-1.2, line), (80, 803)) and near(P(3, line), (920, 268))
assert near(P(50**0.25, bowl), (852, 173)) and near(P(-1.2, bowl), (80, 681))

# --- narration and bank agree with the above ---
here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-065":
                return o
            o = list(o.values())
        return next((q for v in o if (q := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 1 and q["choices"][1] == r"\(1+\sqrt{2}\)"
print("real solutions", sol, "| variant", reals(24, 32), "| lines", len(lines), "| all checks pass")
