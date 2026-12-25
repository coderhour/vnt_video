"""Checks every number in narration.json and brief.md."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent


def roots(cubic, top):
    """All roots in (0, top) by a sign scan plus bisection; needs no factoring or Vieta."""
    out, n = [], 20 * top + 1  # odd-ish step so no grid point is a root
    xs = [top * k / n for k in range(n + 1)]
    for lo, hi in zip(xs, xs[1:]):
        if cubic(lo) * cubic(hi) < 0:
            for _ in range(80):
                mid = (lo + hi) / 2
                lo, hi = (mid, hi) if cubic(lo) * cubic(mid) > 0 else (lo, mid)
            out.append(lo)
    return out


def area(a, b, c):
    """Independent of Heron: place the longest side on the x-axis and measure the height."""
    x = (c * c + b * b - a * a) / (2 * c)
    return c * math.sqrt(b * b - x * x) / 2


def check(e1, e2, e3, value, signs):
    f = lambda x: x**3 - e1 * x**2 + e2 * x - e3
    r = roots(f, e1)
    assert len(r) == 3 and r[0] + r[1] > r[2]
    assert all(f(k) for k in range(1, e3 + 1)), "a whole-number root would make the sides easy"
    p, q, t = r
    assert abs(p + q + t - e1) < 1e-9 and abs(p*q + p*t + q*t - e2) < 1e-9 and abs(p*q*t - e3) < 1e-9
    s = e1 // 2
    assert f(s) == value and abs((s - p) * (s - q) * (s - t) - value) < 1e-9
    assert [f(k) for k in range(1, s + 1)] == signs
    assert abs(area(p, q, t) - math.sqrt(s * value)) < 1e-9
    return r


# main question
r = check(12, 45, 51, 3, [-17, -1, 3, 1, -1, 3])
assert [int(v) for v in r] == [2, 4, 5]
assert [round(v, 3) for v in r] == [2.121, 4.347, 5.532]
A = area(*r)
choices = [math.sqrt(3), 3 * math.sqrt(2), 3 * math.sqrt(3), 6, 18]
assert [abs(A - c) < 1e-9 for c in choices].index(True) == 1
assert (6**3, 12 * 36, 45 * 6, 216 - 432 + 270 - 51) == (216, 432, 270, 3)

# traps: E no root, D whole perimeter, A no s, C squares to 27
assert 6 * 3 == 18 and math.sqrt(12 * 3) == 6 and round(choices[2] ** 2) == 27

# figure: longest side on the base, apex from the left end
x = (r[2]**2 + r[1]**2 - r[0]**2) / (2 * r[2])
assert (round(x, 2), round(math.sqrt(r[1]**2 - x * x), 2)) == (4.07, 1.53)

# variant
v = check(18, 101, 176, 4, [-92, -38, -8, 4, 4, -2, -8, -8, 4])
assert [round(k, 2) for k in v] == [3.51, 5.71, 8.78] and abs(area(*v) - 6) < 1e-9
assert (9**3, 18 * 81, 9 * 101, 729 - 1458 + 909 - 176) == (729, 1458, 909, 4)
xv = (v[2]**2 + v[1]**2 - v[0]**2) / (2 * v[2])
assert (round(xv, 2), round(math.sqrt(v[1]**2 - xv * xv), 2)) == (5.54, 1.37)

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if BANK.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-018":
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for i in o:
                yield from walk(i)
    q = next(walk(json.loads(BANK.read_text())))
    assert q["correct_index"] == 1 and "x^3-12x^2+45x-51=0" in q["prompt"]

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("ok", len(lines), "lines; sides", r, "area", A, "| variant sides", v)
