"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from itertools import combinations
from math import dist, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def circumradius(p, q, r):
    a, b, c = dist(q, r), dist(p, r), dist(p, q)
    area = abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2
    return a * b * c / (4 * area)


def solve(a, b, c):
    """Three mutually tangent circles by coordinates: centers and touch points, no incircle used."""
    x = ((a + b) ** 2 + (a + c) ** 2 - (b + c) ** 2) / (2 * (a + b))
    A, B, C = (0, 0), (a + b, 0), (x, sqrt((a + c) ** 2 - x * x))
    on = lambda p, q, rp: tuple(p[i] + (q[i] - p[i]) * rp / dist(p, q) for i in (0, 1))
    pts = on(A, B, a), on(A, C, a), on(B, C, b)
    for t, ((u, ru), (v, rv)) in zip(pts, combinations(((A, a), (B, b), (C, c)), 2)):
        assert isclose(dist(t, u), ru) and isclose(dist(t, v), rv)
    return circumradius(*pts), (A, B, C), pts


# main question
r, centers, pts = solve(2, 3, 10)
choices = [F(3, 2), F(2), F(5, 2), F(3), F(13, 2)]
assert isclose(r, 2) and [isclose(r, c) for c in choices].index(True) == 1
assert isclose(circumradius(*centers), 13 / 2)  # choice E: circle through the centers
assert choices[2] == F(2 + 3, 2) and choices[0] == F(3, 2)
assert r < 3  # hook

# exact figure coordinates in the brief: centers (0,0), (5,0), (0,12); new circle center (2,2)
P, Q, R, I = (F(2), F(0)), (F(0), F(2)), (F(50, 13), F(36, 13)), (F(2), F(2))
d2 = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
assert d2(P, I) == d2(Q, I) == d2(R, I) == 4
assert d2(R, (5, 0)) == 9 and d2(R, (0, 12)) == 100 and 12 * R[0] + 5 * R[1] == 60
assert (I[0] - R[0]) * 5 + (I[1] - R[1]) * -12 == 0  # radius to R is perpendicular to the long side

# solution 1
assert (2 + 3, 2 + 10, 3 + 10) == (5, 12, 13) and 25 + 144 == 169
assert [(x, y, z) for x in range(14) for y in range(14) for z in range(14)
        if (x + y, x + z, y + z) == (5, 12, 13)] == [(2, 3, 10)] and 5 + 12 - 13 == 4
# solution 2
assert 5 + 12 + 13 == 30 and F(5 * 12, 2) == 30 and F(30, F(30, 2)) == 2

# variant
r, centers, _ = solve(6, 7, 8)
assert isclose(r, 4) and (6 + 7, 6 + 8, 7 + 8) == (13, 14, 15)
assert 13**2 + 14**2 != 15**2 and 25 + 144 == 169 and 81 + 144 == 225 and 5 + 9 == 14
assert F(14 * 12, 2) == 84 and 13 + 14 + 15 == 42 and 84 / 21 == 4
V = (F(30, 13), F(72, 13)), (F(6), F(0)), (F(46, 5), F(32, 5))  # touch points in the brief
assert all(d2(t, (6, 4)) == 16 for t in V)
assert d2(V[0], (0, 0)) == 36 and d2(V[0], (5, 12)) == 49 and d2(V[2], (14, 0)) == 64
assert d2(V[2], (5, 12)) == 49

# "the smallest circle only ties when there is a right angle at its center"
for a in range(1, 25):
    for b in range(a, 40):
        for c in range(b, 60):
            tie = a * b * c == a * a * (a + b + c)  # r^2 = abc / (a+b+c)
            assert tie == ((a + b) ** 2 + (a + c) ** 2 == (b + c) ** 2)
for t in ((1, 1, 1), (2, 5, 9), (3, 4, 21), (6, 7, 8)):
    assert isclose(solve(*t)[0] ** 2, t[0] * t[1] * t[2] / sum(t))

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 102, max(lines, key=len)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    assert '"c1-518"' in bank.read_text()
print("all checks pass:", len(lines), "lines, longest", max(map(len, lines)), "| title", len(meta["title"]))
