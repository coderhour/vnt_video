"""Checks for 2026-12-25-camps-near-two-roads. Run from anywhere."""
import json
from itertools import product
from math import hypot, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def corners(m, d1, d2):
    """Points at distance d1 from y = mx and d2 from y = -mx, going round the shape."""
    r = hypot(m, 1)
    pts = []
    for s, t in product((1, -1), repeat=2):
        a, b = s * d1 * r, t * d2 * r  # mx - y = a, mx + y = b
        p = ((a + b) / (2 * m), (b - a) / 2)
        assert isclose(abs(m * p[0] - p[1]) / r, d1) and isclose(abs(m * p[0] + p[1]) / r, d2)
        pts.append(p)
    pp, pn, np_, nn = pts
    return [pp, np_, nn, pn]  # right, top, left, bottom


def shoelace(p):
    return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2


def grid_area(m, d1, d2, step=0.01):
    """Independent: the shape is where both distances are at most d1, d2; count tiny cells."""
    r, top = hypot(m, 1), (d1 + d2) * hypot(m, 1) / 2
    n = 0
    X, Y = int(top / m / step) + 2, int(top / step) + 2
    for i in range(-X, X):
        x = (i + .5) * step
        lo = max(m * x - d1 * r, -m * x - d2 * r)
        hi = min(m * x + d1 * r, -m * x + d2 * r)
        n += max(0.0, hi - lo) * step
    return n


# main question
C = corners(2, 2, 3)
right, top, left, bottom = C
assert len(set(C)) == 4
assert isclose(shoelace(C), 30) and abs(grid_area(2, 2, 3) - 30) < .01
r5 = sqrt(5)
for got, want in zip(C, [(5*r5/4, r5/2), (r5/4, 5*r5/2), (-5*r5/4, -r5/2), (-r5/4, -5*r5/2)]):
    assert isclose(got[0], want[0]) and isclose(got[1], want[1])

# solution 1: right-top side is parallel to y = -2x, length 5; the other side is 7.5
assert isclose((top[1] - right[1]) / (top[0] - right[0]), -2) and isclose(hypot(top[0]-right[0], top[1]-right[1]), 5)
assert isclose((top[1] - left[1]) / (top[0] - left[0]), 2) and isclose(hypot(top[0]-left[0], top[1]-left[1]), 7.5)
assert 5 * 6 == 30 == 7.5 * 4
h = 4 / r5
assert isclose(r5 * h / 2, 2) and isclose(h, abs(2 * -1 - 2) / r5) and isclose(h / r5, 4 / 5)

# solution 2: 1 along y = 2x then 2 square to it lands on (root 5, 0); 1.5 times that for distance 3
foot = (1 / r5, 2 / r5)
assert isclose(foot[0] + 2 * 2 / r5, r5) and isclose(foot[1] - 2 * 1 / r5, 0, abs_tol=1e-9)
assert isclose(2 * r5 / r5, 2) and isclose(2 * (3 * r5 / 2) / r5, 3)
assert isclose(3 * r5 / 2 - r5, r5 / 2) and isclose(right[1], r5 / 2)
middle, tri = 2 * r5 * r5, 2 * r5 * 2 * r5 / 2
assert isclose(top[1] - right[1], 2 * r5)  # top triangle as tall as wide
assert isclose((right[1] - 2 * r5) / 2, right[0] - 2 * r5)  # left end of the top cut is on y = 2x + 2 root 5
assert isclose(middle, 10) and isclose(tri, 10) and isclose(middle + 2 * tri, 30)

# traps
assert [5 * 4, 4 * 6, 6 * 6] == [20, 24, 36] and isclose(4 / (3 / 5), 20 / 3) and isclose(20 / 3 * 6, 40)

# variant: y = 3x (distance 3), y = -3x (distance 4)
V = corners(3, 3, 4)
assert isclose(shoelace(V), 80) and abs(grid_area(3, 3, 4) - 80) < .01
r10 = sqrt(10)
assert isclose(r10 * (6 / r10) / 2, 3) and isclose(6 / r10 / r10, 3 / 5) and 6 * 5 / 3 * 8 == 80
assert isclose(hypot(V[1][0]-V[0][0], V[1][1]-V[0][1]), 10)

# bank answer
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c2-050")
    assert q["choices"][q["correct_index"]] == r"\(30\)"

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("corners", [(round(x, 3), round(y, 3)) for x, y in C])
print("variant", [(round(x, 3), round(y, 3)) for x, y in V])
print("all checks pass;", len(lines), "lines")
