"""Checks every number in the script. AM = GM + 8, GM = HM + 6; variant AM = GM + 5, GM = HM + 4."""
import json
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def means(x, y):
    return (x + y) / 2, sqrt(x * y), 2 * x * y / (x + y)


def numbers(a, b):
    """Two numbers with AM - GM = a and GM - HM = b, by bisection on the means' definitions only (no shortcut).

    With ratio t = x / y > 1 fixed, both gaps scale with y, so find t from the ratio of the gaps, then scale."""
    def gap_ratio(t):
        am, gm, hm = means(t, 1.0)
        return (am - gm) / (gm - hm)
    ts = [1.01 * 1.01 ** k for k in range(1000)]
    assert all(gap_ratio(p) < gap_ratio(q) for p, q in zip(ts, ts[1:]))  # increasing: one solution
    lo, hi = 1.01, 1e4
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if gap_ratio(mid) < a / b else (lo, mid)
    am, gm, _ = means(lo, 1.0)
    y = a / (am - gm)
    return lo * y, y


# main question
x, y = numbers(8, 6)
A, G, H = means(x, y)
assert isclose(A, 32) and isclose(G, 24) and isclose(H, 18)
choices = [8 * sqrt(7), 12 * sqrt(7), 16 * sqrt(7), 8 * sqrt(46), 8 * sqrt(55)]
assert [i for i, c in enumerate(choices) if isclose(c, x - y)] == [2]  # C
assert y < H < G < A < x and 42 < x - y < 42.5

# warm-up 5 and 45
assert means(45, 5) == (25, 15, 9) and 25 * 9 == 225 == 15**2 == 5 * 45 and F(450, 50) == 9
# A * H = G^2 for every pair (exact)
assert all(F(p + q, 2) * F(2 * p * q, p + q) == p * q for p in range(1, 60) for q in range(1, 60))

# solution 1
assert [g for g in range(7, 1000) if (g + 8) * (g - 6) == g * g] == [24]
assert all((g + 8) * (g - 6) == g * g + 2 * g - 48 for g in range(100))
assert 64**2 == 4096 and 4 * 24**2 == 2304 and 4096 - 2304 == 1792 == 16**2 * 7 and 16**2 == 256
# pinwheel: 4 rectangles + hole fill the square
assert isclose(4 * x * y + (x - y) ** 2, (x + y) ** 2)

# solution 2
assert F(8, 6) == F(4, 3) == F(32, 24) == F(24, 18) and F(24, 3) == 8
assert 32**2 == 1024 and 24**2 == 576 and 1024 - 576 == 448 == 64 * 7
assert isclose(x, 32 + 8 * sqrt(7)) and isclose(y, 32 - 8 * sqrt(7))

# traps
assert isclose(choices[0], (x - y) / 2)
assert 24**2 - 18**2 == 252 == 36 * 7 and isclose(choices[1], 2 * sqrt(252))
assert 4096 - 2 * 576 == 2944 == 64 * 46 and isclose(choices[3], sqrt(2944))
assert 4096 - 576 == 3520 == 64 * 55 and isclose(choices[4], sqrt(3520))

# variant
u, v = numbers(5, 4)
assert isclose(u, 40) and isclose(v, 10) and means(40, 10) == (25, 20, 16)
assert 25**2 - 20**2 == 225 == 15**2 and F(2 * 400, 50) == 16
assert [(p, q) for p in range(1, 200) for q in range(1, p)
        if F(p + q, 2) ** 2 >= p * q and (F(p + q, 2) - 5) ** 2 == p * q and F(p + q, 2) > 5
        and F(p + q, 2) - 9 == F(2 * p * q, p + q)] == [(40, 10)]

# files
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok: 16*sqrt(7) =", x - y, "| variant", u, v, "|", len(lines), "lines")
