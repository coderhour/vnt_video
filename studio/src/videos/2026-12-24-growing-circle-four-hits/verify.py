"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def points(r, c):
    """Exact number of common points of x^2+y^2=r^2 and y=x^2-c, by sign changes / exact roots in t=x^2.
    t + (t-c)^2 = r^2  <=>  g(t) = t^2 - (2c-1)t + c^2 - r^2 = 0, need t >= 0 (t > 0: two points, t = 0: one)."""
    b, k = 2 * c - 1, c * c - r * r
    disc = b * b - 4 * k
    if disc < 0:
        return 0
    if disc == 0:
        return 2  # vertex t = b/2 > 0
    small = 2 if k > 0 else (1 if k == 0 else 0)  # sign of the smaller root = sign of the product (sum b > 0)
    return 2 + small


def points_scan(r, c, n=200000):
    """Independent numeric check: walk the right half of the parabola, count crossings of x^2+y^2=r^2."""
    f = lambda x: x * x + (x * x - c) ** 2 - r * r
    xs = [(i + 0.5) * (r + 1) / n for i in range(n)]
    sg = [f(x) > 0 for x in xs]
    return 2 * sum(a != b for a, b in zip(sg, sg[1:])) + (f(0) == 0)


def good(c):
    out = [r for r in range(1, 60) if points(r, c) == 4]
    for r in range(1, c + 4):
        assert points(r, c) == points_scan(r, c), (r, c)
    return out


# --- main question ---
assert good(9) == [3, 4, 5, 6, 7, 8]
assert [points(r, 9) for r in (1, 2, 3, 8, 9, 10)] == [0, 0, 4, 4, 3, 2]
rsq = lambda y, c=9: F(y) ** 2 + y + c
for up, lo, v in [(0, -1, 9), (1, -2, 11), (2, -3, 15), (3, -4, 21), (4, -5, 29), (5, -6, 39), (6, -7, 51), (7, -8, 65), (8, -9, 81)]:
    assert rsq(up) == rsq(lo) == v and up + lo == -1
assert rsq(F(-1, 2)) == F(1, 4) - F(1, 2) + 9 == F(35, 4)
for k in range(-900, 900):
    y = F(k, 100)
    assert rsq(y) == (y + F(1, 2)) ** 2 + F(35, 4)
# r = 3: (+-3, 0) and (+-sqrt 8, -1); r = 9: (+-sqrt 17, 8) and (0, -9)
for x2, y, r in [(9, 0, 3), (8, -1, 3), (17, 8, 9), (0, -9, 9)]:
    assert x2 + y * y == r * r and y == x2 - 9
# zoom gap at height -1/2: circle x - parabola x
assert abs(sqrt(9 - 0.25) - sqrt(8.5) - 0.0426) < 1e-3
# --- solution 2 ---
for r in range(1, 60):
    d = 4 * r * r - 35
    assert d == 1 - 4 * (9 - r * r)
    assert (d > 0 and d < 17 ** 2) == (3 <= r <= 8)
assert 17 ** 2 == 289 and 289 + 35 == 4 * 81 and 4 * 4 == 16 < 35 < 36 == 4 * 9
# --- traps ---
assert len([r for r in range(1, 60) if 9 < r * r < 81]) == 5
assert len(range(3, 10)) == 7 and len(range(1, 9)) == 8 and len(range(1, 10)) == 9
# --- variant ---
assert good(6) == [3, 4, 5]
assert rsq(F(-1, 2), 6) == F(23, 4) and rsq(-6, 6) == 36 == rsq(5, 6) and 4 < F(23, 4) < 9
assert points(6, 6) == 3 and points(2, 6) == 0
# --- bank, script ---
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-614":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((x for x in map(find, o) if x), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == "\\(6\\)" and "x^2 - 9" in q["prompt"]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, (len(lines), [l for l in lines if len(l) > 100])
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("all checks passed:", len(lines), "lines")
