"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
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
    """Three mutually tangent circles by coordinates (a at the origin, b on the x axis); no incircle used."""
    x = ((a + b) ** 2 + (a + c) ** 2 - (b + c) ** 2) / (2 * (a + b))
    A, B, C = (0, 0), (a + b, 0), (x, sqrt((a + c) ** 2 - x * x))
    on = lambda p, q, rp: tuple(p[i] + (q[i] - p[i]) * rp / dist(p, q) for i in (0, 1))
    pts = on(A, B, a), on(A, C, a), on(B, C, b)
    for t, ((u, ru), (v, rv)) in zip(pts, combinations(((A, a), (B, b), (C, c)), 2)):
        assert isclose(dist(t, u), ru) and isclose(dist(t, v), rv)
    return circumradius(*pts), (A, B, C), pts


def near(p, q):
    return isclose(p[0], q[0], abs_tol=1e-9) and isclose(p[1], q[1], abs_tol=1e-9)


s5, s7 = sqrt(5), sqrt(7)

# main question: bottom side 8 = radii 3 (left) and 5 (right), radius 4 on top
r, centers, pts = solve(3, 5, 4)
choices = [sqrt(3), 2, s5, sqrt(6), 2 * s5]
assert [isclose(r, c) for c in choices] == [False, False, True, False, False]
assert 2 < r < 3  # smaller than all three circles

# figure coordinates in the brief
assert near(centers[1], (8, 0)) and near(centers[2], (2, 3 * s5))
for t, want in zip(pts, ((3, 0), (6 / 7, 9 * s5 / 7), (14 / 3, 5 * s5 / 3))):
    assert near(t, want) and isclose(dist(t, (3, s5)), s5)

# off-scale figures before the pauses: a ruler on any labelled radius never lands nearest the answer
src = (HERE / "parts.tsx").read_text()
drawn = lambda name: json.loads(src.split(f"export const {name} = ")[1].split(";")[0])
g = drawn("GRAD")
for label, d in zip((3, 5, 4), g):
    reading = solve(*g)[0] * label / d
    assert min(choices, key=lambda c: abs(c - reading)) != s5, reading
gv = drawn("GVRAD")
assert all(abs(solve(*gv)[0] * label / d - s7) > 0.15 * s7 for label, d in zip((3, 7, 5), gv))

# solution 1
assert (3 + 4, 3 + 5, 4 + 5) == (7, 8, 9) and 49 + 64 == 113 != 81
assert [(x, y, z) for x in range(10) for y in range(10) for z in range(10)
        if (x + y, x + z, y + z) == (7, 8, 9)] == [(3, 4, 5)] and 7 + 8 - 9 == 6
assert 7 + 8 + 9 == 24
for k in range(-20, 21):  # 49 - k^2 = 81 - (8 - k)^2  <=>  16k = 32
    assert (49 - k * k) - (81 - (8 - k) ** 2) == 32 - 16 * k
assert 49 - 4 == 45 == 81 - 36 == 9 * 5 and isclose(8 * 3 * s5 / 2, 12 * s5)

# solution 2
assert 3 + 4 + 5 == 12 and (12 - 7, 12 - 8, 12 - 9) == (5, 4, 3)
assert 12 * 5 * 4 * 3 == 720 == 144 * 5

# wrong choices
assert isclose(8 * 3 * s5 / 12, choices[4]) and isclose(2 * r, choices[4])  # E: no one half; diameter
assert 8 * 6 / 2 / 12 == choices[1] and 8 - 2 == 6  # B: right piece 6 used as the height
assert isclose(3 * r, 3 * s5) and (9 * 3, 9 * 6, 9 * 5) == (27, 54, 45)  # A, D: h = 3r

# variant: bottom side 10 = radii 3 (left) and 7 (right), radius 5 on top
v, vc, vp = solve(3, 7, 5)
assert isclose(v, s7) and (3 + 5, 3 + 7, 5 + 7) == (8, 10, 12) and 3 + 5 + 7 == 15 == (8 + 10 + 12) / 2
assert (15 - 8, 15 - 10, 15 - 12) == (7, 5, 3) and 15 * 7 * 5 * 3 == 15 * 15 * 7
assert near(vc[1], (10, 0)) and near(vc[2], (1, 3 * s7)) and isclose(10 * 3 * s7 / 2, 15 * s7)
assert 64 - 1 == 63 == 144 - 81 == 9 * 7
for t, want in zip(vp, ((3, 0), (3 / 8, 9 * s7 / 8), (19 / 4, 7 * s7 / 4))):
    assert near(t, want) and isclose(dist(t, (3, s7)), s7)
assert {3, 5, 7} not in ({2, 3, 10}, {6, 7, 8}, {3, 4, 5})

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 97, max(lines, key=len)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-220":
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                yield from walk(x)
    q, = walk(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "sqrt{5}" in q["choices"][2] and "radii \\(3\\), \\(4\\) and \\(5\\)" in q["prompt"]
print("all checks pass:", len(lines), "lines, longest", max(map(len, lines)), "| title", len(meta["title"]))
for l in lines:
    if len(l) > 96:
        print(len(l), l)
