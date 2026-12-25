"""Checks for amc_practice_amc10_algebra_template:c2-013 (a + b = 2, choice C) and the variant (4)."""
import json
import random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def f(n):
    return n**3 - 3 * n**2 + 5 * n


def g(n):
    return n**3 - 6 * n**2 + 15 * n


def roots(h, target, lo=-20, hi=20, step=F(1, 100)):
    """All sign changes of h - target on a fine grid, refined by bisection."""
    out, k = [], F(lo)
    while k < hi:
        l, r = k, k + step
        if h(l) == target:
            out.append(float(l))
        elif (h(l) - target) * (h(r) - target) < 0:
            l, r = float(l), float(r)
            for _ in range(80):
                m = (l + r) / 2
                l, r = (m, r) if (h(l) - target) * (h(m) - target) > 0 else (l, m)
            out.append(l)
        k += step
    return out


(a,), (b,) = roots(f, 1), roots(f, 5)
assert abs(a + b - 2) < 1e-12 and 0.229 < a < 0.230 and 1.770 < b < 1.771
choices = [0, 1, 2, 4, 6]
if BANK.exists():
    q = next(q for q in json.loads(BANK.read_text())["questions"] if q["id"] == "c2-013")
    assert q["correct_index"] == 2 and [int(c[2:-2]) for c in q["choices"]] == choices

# solution 1: table, balance around (1, 3), shifted form, flip and climb
assert [f(n) for n in (-1, 0, 1, 2, 3)] == [-9, 0, 3, 6, 15]
assert (1 - 3 + 5, 3 - 6 + 5, 3 - 3) == (3, 2, 0)
rnd = random.Random(1)
for _ in range(500):
    x, y = (F(rnd.randint(-900, 900), rnd.randint(1, 90)) for _ in range(2))
    assert (1 + x) ** 3 == 1 + 3 * x + 3 * x**2 + x**3
    assert -3 * (1 + x) ** 2 == -3 - 6 * x - 3 * x**2
    assert f(1 + x) == 3 + 2 * x + x**3 and f(1 + x) + f(1 - x) == 6
    assert x == y or (f(x) < f(y)) == (x < y)
    # solution 2: factoring, and the bracket is at least 2
    assert x**3 + 2 * x + y**3 + 2 * y == (x + y) * (x**2 - x * y + y**2 + 2)
    assert x**2 - x * y + y**2 == (x**2 + y**2 + (x - y) ** 2) / 2 >= 0
    # variant shift
    assert g(2 + x) == 14 + 3 * x + x**3
    assert x == y or (g(x) < g(y)) == (x < y)

# traps: each wrong choice, then the quick window
assert (1 + 5, 5 - 1) == (6, 4)
assert f(0) < 1 < f(1) < 5 < f(2)
assert [c for c in choices if 0 + 1 < c < 1 + 2] == [2]

# variant: rule n^3 - 6n^2 + 15n gives 9 and 19; no rational inputs, so guessing can't replace the method
(c,), (d,) = roots(g, 9), roots(g, 19)
assert abs(c + d - 4) < 1e-12 and 0.845 < c < 0.847 and 3.153 < d < 3.155
assert [g(n) for n in (1, 2, 3)] == [10, 14, 18] and (14 - 9, 19 - 14) == (5, 5)
assert all(k**3 + 3 * k != 5 for k in (-5, -1, 1, 5)) and all(k**3 + 2 * k != 2 for k in (-2, -1, 1, 2))

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 100]
print("all checks pass:", len(lines), "lines; a + b = 2 (C); variant 4")
