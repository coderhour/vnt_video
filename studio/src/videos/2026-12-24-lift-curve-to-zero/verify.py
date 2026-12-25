"""Checks for amc_practice_amc10_algebra_template:c2-054 (answer 25, choice C) and the variant (64)."""
import json
from fractions import Fraction as F
from math import isclose, prod, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def product(x, roots):
    return prod(x - r for r in roots)


def solve(roots, at):
    """Lift = -(lowest value), found numerically without the u-substitution."""
    lo, hi, n = min(roots) - 1, max(roots) + 1, 400_000
    low = min(product(lo + (hi - lo) * i / n, roots) for i in range(n + 1))
    return -low, product(at, roots) - low


lift, ans = solve([1, 2, 3, 4], 5)
assert isclose(lift, 1, abs_tol=1e-6) and isclose(ans, 25, abs_tol=1e-6)
vlift, vans = solve([1, 2, 5, 6], 7)
assert isclose(vlift, 4, abs_tol=1e-6) and isclose(vans, 64, abs_tol=1e-6)

# Exact identities: degree 4, so agreement at more than 4 points proves them.
for i in range(-20, 21):
    x = F(i, 3)
    p = product(x, [1, 2, 3, 4])
    assert (x - 1) * (x - 4) == x * x - 5 * x + 4 and (x - 2) * (x - 3) == x * x - 5 * x + 6
    u = x * x - 5 * x + 5
    assert p == (u - 1) * (u + 1) == u * u - 1
    assert p == product(5 - x, [1, 2, 3, 4])  # mirror about 5/2
    assert p + 1 == (x * x - 5 * x + 5) ** 2  # solution 2, q = 5
    v = product(x, [1, 2, 5, 6])
    w = x * x - 7 * x + 8
    assert (x - 1) * (x - 6) == w - 2 and (x - 2) * (x - 5) == w + 2
    assert v == w * w - 4

# u really reaches zero (sign change between 1 and 2), and where the curves touch zero
u = lambda x: x * x - 5 * x + 5
w = lambda x: x * x - 7 * x + 8
assert (u(1), u(2), u(5)) == (1, -1, 5) and (w(1), w(2), w(7)) == (2, -2, 8)
touch = [(5 - sqrt(5)) / 2, (5 + sqrt(5)) / 2]
assert all(isclose(u(t), 0, abs_tol=1e-12) for t in touch) and isclose(sum(touch), 5)
assert [round(t, 3) for t in touch] == [1.382, 3.618]
assert all(isclose(w((7 + s * sqrt(17)) / 2), 0, abs_tol=1e-12) for s in (1, -1))

# Solution 2: (q-4)^2 = (q-6)^2 only at q = 5; the middle is higher than x = 2
assert [q for q in range(-100, 101) if (q - 4) ** 2 == (q - 6) ** 2] == [5]
assert product(F(5, 2), [1, 2, 3, 4]) == F(9, 16) > product(2, [1, 2, 3, 4]) == 0

# Bank answer and trap card: choice = 24 + lift, lowest = lift - 1
bank = json.loads(BANK.read_text())
items = bank if isinstance(bank, list) else next(v for v in bank.values() if isinstance(v, list) and v and "prompt" in v[0])
q = next(i for i in items if i["id"] == "c2-054")
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [23, 24, 25, 26, 49] and choices[q["correct_index"]] == 25
assert product(5, [1, 2, 3, 4]) == 24 and product(7, [1, 2, 5, 6]) == 60
assert [(c - 24, c - 25) for c in choices] == [(-1, -2), (0, -1), (1, 0), (2, 1), (25, 24)]

# Script contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
too_long = [c for c in (n["captions"].get(l, l) for l in lines) if len(c) > 110]
assert not too_long, too_long
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks pass;", len(lines), "lines")
