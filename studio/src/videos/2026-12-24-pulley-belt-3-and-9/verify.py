"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from math import acos, atan2, cos, degrees, dist, hypot, isclose, pi, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]
near = lambda a, b, tol=1e-9: isclose(a, b, abs_tol=tol)


def hull_belt(r, R, d, n=20000):
    """Brute force: perimeter of the convex hull of points on both circles (no tangent formula used)."""
    pts = sorted((cx + rad * cos(2 * pi * k / n), rad * sin(2 * pi * k / n))
                 for cx, rad in ((0, r), (d, R)) for k in range(n))

    def half(ps):
        h = []
        for p in ps:
            while len(h) > 1 and ((h[-1][0] - h[-2][0]) * (p[1] - h[-2][1])
                                  - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0])) <= 0:
                h.pop()
            h.append(p)
        return h
    loop = half(pts)[:-1] + half(pts[::-1])
    return sum(dist(a, b) for a, b in zip(loop, loop[1:]))


def parts(r, R, d):
    assert d >= r + R, "pulleys must not overlap"
    gap = degrees(acos((R - r) / d))
    return sqrt(d * d - (R - r) ** 2), 360 - 2 * gap, 2 * gap  # straight, big wrap, small wrap


# Main question
true = hull_belt(3, 9, 12)
choices = [12 * sqrt(3) + 10 * pi, 6 * sqrt(3) + 14 * pi, 12 * sqrt(3) + 12 * pi, 24 + 12 * pi, 12 * sqrt(3) + 14 * pi]
assert [i for i, c in enumerate(choices) if near(c, true, 1e-4)] == [4]
s, big, small = parts(3, 9, 12)
assert near(s, 6 * sqrt(3)) and near(s * s, 144 - 36) and near(big, 240) and near(small, 120)
assert near(big / 360 * 18 * pi, 12 * pi) and near(small / 360 * 6 * pi, 2 * pi)

# Wrong choices
assert near(choices[0], 2 * s + 18 * pi / 3 + 6 * pi * 2 / 3)  # angles swapped
assert near(choices[1], s + 14 * pi)                             # one straight piece
assert near(choices[2], 2 * s + 9 * pi + 3 * pi)                 # half of each
assert near(choices[3], 2 * 12 + 9 * pi + 3 * pi)                # half of each, straight = 12

# Figure coordinates in the brief (y up)
assert 3 + 9 == 12                                               # the two pulleys touch, at (3, 0)
h = sqrt(3) / 2
O1, O2, T1, T2 = (0, 0), (12, 0), (-1.5, 3 * h), (7.5, 9 * h)
S, F, P = (9, 6 * h), (6, 12 * h), (-6, 0)
dot = lambda a, b, c: (a[0] - b[0]) * (c[0] - b[0]) + (a[1] - b[1]) * (c[1] - b[1])
assert near(dist(O1, T1), 3) and near(dist(O2, T2), 9) and near(dist(T1, T2), s)
assert near(dot(O1, T1, T2), 0) and near(dot(O2, T2, T1), 0)
assert near(dist(O2, S), 6) and near(dist(O1, S), s) and near(dot(O1, S, O2), 0)
assert near(dist(T1, O1), dist(T2, S))                           # slid by 3
assert near(dist(O1, F), 12) and near(dist(F, O2), 12) and near(dist(F, S), 6)
assert near(180 - degrees(atan2(T1[1], T1[0])), 60) and near(180 - degrees(atan2(T2[1], T2[0] - 12)), 60)

# Solution 2: the lines meet at P
assert near(dist(P, O1), 6) and near(dist(P, O2), 18) and near(dist(P, T1), 3 * sqrt(3)) and near(dist(P, T2), 9 * sqrt(3))
assert near(dist(P, T1) + dist(T1, T2), dist(P, T2))             # P, T1, T2 on one line

# "The bigger pulley gets the bigger angle"
assert all(parts(r, R, d)[1] > 180 > parts(r, R, d)[2] for r in range(1, 9) for R in range(r + 1, 12) for d in range(r + R + 1, 30))

# Variant: radii 3 and 15, centers 24 apart
s, big, small = parts(3, 15, 24)
assert near(s, 12 * sqrt(3)) and near(big, 240) and near(small, 120)
assert near(big / 360 * 30 * pi, 20 * pi) and near(small / 360 * 6 * pi, 2 * pi)
assert near(hull_belt(3, 15, 24), 24 * sqrt(3) + 22 * pi, 1e-4)
V1, V2, VS = (-1.5, 3 * h), (16.5, 15 * h), (18, 12 * h)
assert near(dist(V1, V2), s) and near(dist((0, 0), VS), s) and near(dist((24, 0), VS), 12) and near(hypot(V2[0] - 24, V2[1]), 15)

# Files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in nar["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 98, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["question_id"] == "amc_practice_amc10_geometry_template:c5-117" and len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines, answer E =", round(true, 4))
