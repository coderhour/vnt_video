"""Checks every number and coordinate used in narration.json and brief.md."""
import json
from fractions import Fraction as F
from math import acos, dist, degrees, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b: isclose(a, b, abs_tol=1e-9)


def build(c, a, b):
    """AB=c, BC=a, CA=b with B at 0 and C at (a, 0). Tangent from radius ⟂ tangent only (no similarity).
    Returns the points moved so that P is the origin."""
    x = (c * c + a * a - b * b) / (2 * a)
    A = (x, sqrt(c * c - x * x))
    # circumcenter: x = a/2, equally far from A and B
    ox = a / 2
    oy = (c * c - 2 * A[0] * ox) / (2 * A[1])
    # tangent: (X - A) . (A - O) = 0, at y = 0
    px = A[0] + A[1] * (A[1] - oy) / (A[0] - ox)
    s = lambda q: (q[0] - px, q[1])
    return dict(P=(0.0, 0.0), A=s(A), B=s((0, 0)), C=s((a, 0)), O=s((ox, oy)))


def ang(p, v, q):
    a, b = (p[0]-v[0], p[1]-v[1]), (q[0]-v[0], q[1]-v[1])
    return degrees(acos((a[0]*b[0]+a[1]*b[1]) / (dist(p, v)*dist(q, v))))


def check(c, a, b, PB, PA, PC, BD):
    g = build(c, a, b)
    P, A, B, C, O = (g[k] for k in "PABCO")
    assert near(dist(A, B), c) and near(dist(B, C), a) and near(dist(C, A), b)
    assert near(dist(O, A), dist(O, B)) and near(dist(O, B), dist(O, C))
    assert near(dist(P, A), PA) and near(dist(P, B), PB) and near(dist(P, C), PC)
    assert near(PA**2, PB * PC) and F(c, b) == F(PB, PA) == F(PA, PC)
    blue = ang(A, C, B)
    assert blue < 90 and near(ang(P, A, B), blue)          # tangent-chord
    assert near(ang(A, O, B), 2 * blue) and near(ang(O, A, B), 90 - blue) and near(ang(P, A, O), 90)
    Dp = (B[0] + BD, 0)                                     # angle bisector foot
    assert near(ang(B, A, Dp), ang(Dp, A, C)) and near(dist(P, Dp), PA)
    assert near(ang(P, A, Dp), ang(P, Dp, A)) and near(PA - PB, BD)
    # flip over the bisector at P, then scale b/c: A -> C, B -> A
    k, L = b / c, dist(P, A)
    u = (A[0] / L, A[1] / L)
    assert near(k * L, C[0]) and near(k * PB * u[0], A[0]) and near(k * PB * u[1], A[1])
    return g


# main: AB=6, BC=7, CA=8
g = check(6, 7, 8, 9, 12, 16, 3)
choices = [9, 10, 12, 14, 16]
assert choices.index(12) == 2                               # bank correct_index
assert F(6, 8) == F(3, 4) and 16 * F(3, 4) == 12 and 12 * F(3, 4) == 9 and 16 - 9 == 7
assert 9 * 16 == 144 == 12**2 and F(12, 4) == 3
assert 6**2 + 8**2 == 10**2 and 6 + 8 == 14                 # choices B, D
assert F(10, 4) == F(5, 2) and F(14, 4) == F(7, 2)          # quarter test
assert max(6, 7, 8)**2 < 49 + 36                            # acute: no right angle
R = dist(g["O"], g["A"])
for k, v in dict(A=(10.5, 5.809), B=(9, 0), C=(16, 0), O=(12.5, 2.195)).items():
    assert dist(g[k], v) < 1e-3, k
assert abs(R - 4.131) < 1e-3
# only x = 12 satisfies the two ratios and the gap of 7
assert [x for x in range(1, 200) if F(4, 3)*x - F(3, 4)*x == 7] == [12]

# variant: AB=5, BC=9, CA=10
v = check(5, 9, 10, 3, 6, 12, 3)
assert F(5, 10) == F(1, 2) and 3 * 3 == 9 and 3 * 12 == 36 == 6**2
for k, q in dict(A=(3.333, 4.989), B=(3, 0), C=(12, 0), O=(7.5, 2.205)).items():
    assert dist(v[k], q) < 1e-3, k
assert abs(dist(v["O"], v["A"]) - 5.011) < 1e-3

# screen coordinates in brief.md
px = lambda q, s, x0, y0: (round(x0 + s*q[0]), round(y0 - s*q[1]))
assert [px(g[k], 52, 60, 560) for k in "PABCO"] == [(60, 560), (606, 258), (528, 560), (892, 560), (710, 446)]
assert px((12, 0), 52, 60, 560) == (684, 560) and round(52*R) == 215
assert [px(v[k], 56, 100, 560) for k in "PABCO"] == [(100, 560), (287, 281), (268, 560), (772, 560), (520, 437)]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and lines.count("Hi, I'm Vantee.") == 1
assert sum("Vantee" in l for l in lines) == 1
print("ok", len(lines), "lines")
