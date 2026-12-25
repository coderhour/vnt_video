"""Checks every number in narration.json / brief.md for c1-530 (radii 2, 8) and the variant (1, 9)."""
import json
from fractions import Fraction as F
from math import dist, isclose, sqrt, hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent


def area_shoelace(a, b, c):
    return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2


def solve(r, R):
    """Independent numeric solve: slide the big circle right until it touches; K = nearest points."""
    lo, hi = 0.0, 100.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if hypot(mid, R - r) < r + R else (lo, mid)
    d = lo
    P, Q = (0, r), (d, R)
    u = ((Q[0] - P[0]) / (r + R), (Q[1] - P[1]) / (r + R))
    K = (P[0] + r * u[0], P[1] + r * u[1])
    assert isclose(dist(K, Q), R)
    return d, K, area_shoelace((0, 0), (d, 0), K)


choices = [F(32, 5), F(12), F(64, 5), F(16), F(32)]
d, K, area = solve(2, 8)
assert isclose(d, 8) and isclose(K[0], 1.6) and isclose(K[1], 16 / 5)
assert [i for i, c in enumerate(choices) if isclose(c, area)] == [2]

# solution 1
assert 10**2 - 6**2 == 8**2
h = 2 + F(1, 5) * 6
assert h == F(16, 5) and F(1, 2) * 8 * h == choices[2]

# solution 2
A, B, M, P, Q = (0, 0), (8, 0), (4, 0), (0, 2), (8, 8)
assert all(isclose(dist(M, X), 4) for X in (A, B, K))
dot = lambda o, a, b: (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
assert isclose(dot(K, M, P), 0, abs_tol=1e-9)  # MK is tangent at K
assert isclose(dot(K, A, B), 0, abs_tol=1e-9)
cross = (P[0] - M[0]) * (K[1] - B[1]) - (P[1] - M[1]) * (K[0] - B[0])
assert isclose(cross, 0, abs_tol=1e-9)  # MP parallel to BK
assert isclose(2 * dist(A, K), dist(B, K)) and isclose(dist(A, K) ** 2, 64 / 5)

# intro claim: right angle at K for any two sizes
for r in range(1, 15):
    for R in range(1, 15):
        d_, K_, _ = solve(r, R)
        assert isclose(dot(K_, (0, 0), (d_, 0)), 0, abs_tol=1e-6)

# trap sums
assert [F(1, 2) * 8 * t for t in (8, 4, 3)] == [choices[4], choices[3], choices[1]]
assert F(1, 2) * choices[2] == choices[0] and h > 3

# variant
d, K, area = solve(1, 9)
assert isclose(d, 6) and isclose(K[0], 0.6) and isclose(K[1], 9 / 5) and isclose(area, 27 / 5)
assert 1 + F(1, 10) * 8 == F(9, 5) and F(1, 2) * 6 * F(9, 5) == F(27, 5)

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60, len(m["title"])
print("ok: 64/5 (C), variant 27/5,", len(lines), "lines, title", len(m["title"]))
