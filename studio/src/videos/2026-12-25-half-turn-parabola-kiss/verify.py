"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def meet(b, c, a, h):
    """Number of real common points of f = x^2+bx+c and its half-turn about (a, h), exact.
    The half-turn sends (x, y) to (2a-x, 2h-y), so the new curve is g(x) = 2h - f(2a-x)."""
    f = lambda x: x * x + b * x + c
    diff = lambda x: f(x) - (2 * h - f(2 * a - x))
    # diff is a quadratic: recover it from three values, then use its discriminant
    C = diff(F(0)); p, m = diff(F(1)), diff(F(-1))
    A, B = (p + m) / 2 - C, (p - m) / 2
    assert A == 2 and diff(F(7)) == 49 * A + 7 * B + C
    D = B * B - 4 * A * C
    return 0 if D < 0 else 1 if D == 0 else 2


f = lambda x: x * x - 2 * x - 8
grid = [F(k, 12) for k in range(-240, 241)]

# question: scan pins; count is 2 strictly inside (-2, 4), 1 at the ends, 0 outside
assert [a for a in grid if meet(-2, -8, a, 0) == 1] == [-2, 4]
assert all(meet(-2, -8, a, 0) == (2 if abs(a - 1) < 3 else 1 if abs(a - 1) == 3 else 0) for a in grid)
assert -2 + 4 == 2

# solution 1: the hill for a = 4 is -x^2+14x-40 = 9-(x-7)^2, for a = -2 it is 9-(x+5)^2; one common point each
for x in grid:
    assert f(x) == (x - 1) ** 2 - 9 and x * x - 2 * x - 8 == (x - 4) * (x + 2)
    assert -f(8 - x) == -x * x + 14 * x - 40 == 9 - (x - 7) ** 2
    assert f(x) + f(8 - x) == 2 * x * x - 16 * x + 32 == 2 * (x - 4) ** 2
    assert -f(-4 - x) == -x * x - 10 * x - 16 == 9 - (x + 5) ** 2
    assert f(x) + f(-4 - x) == 2 * (x + 2) ** 2
# gap bars one step either side of the pin a = 4: bowl on top by 2 on both sides
assert (f(5), -f(3), f(3), -f(5)) == (7, 5, -5, -7)

# solution 2: with d = a-1, heights at a+t; equal exactly when d^2+t^2 = 9
for a in grid[::16]:
    for t in grid[::16]:
        d = a - 1
        assert f(a + t) == (d + t) ** 2 - 9 and -f(a - t) == 9 - (d - t) ** 2
        assert (d + t) ** 2 + (d - t) ** 2 == 2 * d * d + 2 * t * t
        assert (f(a + t) == -f(a - t)) == (d * d + t * t == 9)

# demo pin a = 0: shared points (+-2sqrt2, -+4sqrt2); far pin a = 5: none
r = 2 * sqrt(2)
assert isclose(f(r), -2 * r) and isclose(f(-r), 2 * r) and isclose(f(r), -f(-r))
assert meet(-2, -8, F(0), 0) == 2 and meet(-2, -8, F(5), 0) == 0

# traps: losing -2x gives roots +-2sqrt2, sum 0; pin at 1 meets twice, at (-2, 0) and (4, 0)
assert isclose(r * r - 8, 0, abs_tol=1e-9) and F(-2 + 4, 2) == 1
assert meet(-2, -8, F(1), 0) == 2 and all(f(x) == 0 == -f(2 - x) for x in (-2, 4))

# variant: y = x^2-4x+7 about (a, 4)
g = lambda x: x * x - 4 * x + 7
assert [a for a in grid if meet(-4, 7, a, 4) == 1] == [1, 3]
for x in grid:
    assert g(x) == (x - 2) ** 2 + 3 and g(x) - 4 == x * x - 4 * x + 3 == (x - 1) * (x - 3)
    assert 8 - g(2 - x) == 5 - x * x and 8 - g(6 - x) == 5 - (x - 4) ** 2
assert g(1) == g(3) == 4 and (-4) ** 2 - 4 * 7 < 0  # height 0 would give no real a

# files
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
assert not any(ch.isdigit() for l in lines for ch in l.replace("AMC 10", ""))
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-671")
    assert q["choices"][q["correct_index"]] == "\\(2\\)"
print(f"all checks pass: a = -2, 4, sum 2; variant a = 1, 3; {len(lines)} lines")
