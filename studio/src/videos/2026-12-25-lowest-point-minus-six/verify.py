"""Checks every number in the script. min over the window is found by scanning x exactly (Fractions), not by the case split."""
import json, pathlib
from fractions import Fraction as F

HERE = pathlib.Path(__file__).resolve().parent
f = lambda x, a: x * x - 2 * a * x + a


def low(a, k, n=720):
    """Lowest value on 0 <= x <= k by scanning a grid that contains every turning point tested."""
    return min(f(F(k * i, n), a) for i in range(n + 1))


def answers(k, m, lo, hi, step):
    """All a on a grid where the scanned minimum is m; plus proof that nothing hides between grid points (sign changes)."""
    n = (hi - lo) * step
    # x grid = same step as the a grid, so every turning point inside the window is hit exactly
    v = [(F(lo) + F(i, step), low(F(lo) + F(i, step), k, k * step)) for i in range(n + 1)]
    hits = [a for a, y in v if y == m]
    crossings = sum((y1 - m) * (y2 - m) < 0 for (_, y1), (_, y2) in zip(v, v[1:]))
    # goes up once, then down once => at most two hits
    peak = max(range(len(v)), key=lambda i: v[i][1])
    ys = [y for _, y in v]
    assert all(p < q for p, q in zip(ys[:peak], ys[1:peak + 1]))
    assert all(p > q for p, q in zip(ys[peak:], ys[peak + 1:]))
    return hits, crossings, v[peak]


# Question
hits, cross, peak = answers(3, -6, -10, 10, 12)
assert hits == [-6, 3] and cross == 0 and peak == (F(1, 2), F(1, 4))
CH = [-6, -3, -2, 1, 3]
assert sum(hits) == -3 == CH[1]

# Steps of solution 1
for a in (F(-6), F(-2), F(1, 2), F(3), F(4)):
    for x in (F(-1), F(0), F(5, 7), F(3)):
        assert f(x, a) == (x - a) ** 2 + a - a * a
    assert f(0, a) == a and f(3, a) == 9 - 5 * a and f(5, a) == 25 - 9 * a
    assert (a - 3) * (a + 2) == a * a - a - 6 and (a - 4) * (a + 3) == a * a - a - 12
# Map values in solution 2
assert [low(F(a), 3) for a in (-6, -2, 0, 1, 2, 3, 4, 5)] == [-6, -2, 0, 0, -2, -6, -11, -16]
# Traps: a = -2 gives lowest -2, not -6; 3 + (-2) = 1
assert low(F(-2), 3) == -2 and f(F(-2), F(-2)) == -6 and 3 + -2 == CH[3]

# Variant: window 0..5, smallest value -12
hits, cross, _ = answers(5, -12, -16, 12, 18)
assert hits == [-12, 4] and cross == 0 and sum(hits) == -8
assert 25 - 9 * F(37, 9) == -12 and 4 < F(37, 9) < 5

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("all checks pass;", len(lines), "lines")
