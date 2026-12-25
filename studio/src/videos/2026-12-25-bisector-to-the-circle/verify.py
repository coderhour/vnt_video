"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b: math.isclose(a, b, abs_tol=1e-9)
dist = math.dist


def build(ab, ac, bc):
    """Coordinates only (no bisector or chord theorem): B = origin, C on the x-axis."""
    x = (ab**2 + bc**2 - ac**2) / (2 * bc)
    A, B, C = (x, math.sqrt(ab**2 - x**2)), (0.0, 0.0), (float(bc), 0.0)
    # bisector direction = sum of the unit vectors to B and C
    u = [(B[i] - A[i]) / ab + (C[i] - A[i]) / ac for i in (0, 1)]
    t = -A[1] / u[1]
    D = (A[0] + t * u[0], 0.0)
    k = (A[0]**2 + A[1]**2 - bc * A[0]) / (2 * A[1])  # center (bc/2, k)
    O = (bc / 2, k)
    # second hit of line A + s*u with the circle
    w = (A[0] - O[0], A[1] - O[1])
    s = -2 * (w[0] * u[0] + w[1] * u[1]) / (u[0]**2 + u[1]**2)
    E = (A[0] + s * u[0], A[1] + s * u[1])
    R = dist(O, A)
    assert all(near(dist(O, p), R) for p in (B, C, E))
    return dict(A=A, B=B, C=C, D=D, E=E, O=O, F=(x, 0.0), R=R)


def angle(p, v, q):
    a, b = [(z[0] - v[0], z[1] - v[1]) for z in (p, q)]
    return math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b))


m = build(6, 8, 7)
A, B, C, D, E, Ft = (m[k] for k in "ABCDEF")
# answer, against the bank's choices (copied from c1-338)
choices, correct_index = [1, 2, 3, 4, 6], 1
assert near(dist(D, E), choices[correct_index])
# solution 1
assert near(dist(B, D), 3) and near(dist(D, C), 4) and near(dist(A, D), 6)
area = lambda p, q, r: abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / 2
d1, d2 = 2 * area(A, B, D) / 6, 2 * area(A, D, C) / 8
assert near(d1, d2) and near(area(A, B, D) / area(A, D, C), 6 / 8)
foot = math.sqrt(36 - d1**2)
assert foot < 6 and foot < 8  # both drops from D land on the sides
x = F(3, 2)
assert near(Ft[0], x) and 36 == 15 + 14 * x and 14 * x == 21 and 36 - x**2 == 64 - (7 - x)**2
assert near(angle(B, A, E), angle(E, A, C)) and near(angle(B, A, E), angle(B, C, E))
assert near(angle(A, D, B), angle(C, D, E))
for big, small in (((A, B), (C, E)), ((A, D), (C, D)), ((B, D), (E, D))):
    assert near(dist(*small) / dist(*big), 2 / 3)
# solution 2
assert near(dist(A, D) * dist(D, E), 12) and near(dist(A, D) * dist(A, E), 48)
assert near(angle(A, E, B), angle(A, C, B))
assert near(dist(A, B) / dist(A, D), dist(A, E) / dist(A, C))
# traps
assert 3 + 4 - 6 == choices[0] and 6 + 2 != 3 + 4
assert near(dist(B, D), choices[2]) and near(dist(D, C), choices[3]) and near(dist(A, D), choices[4])

# variant
v = build(14, 21, 25)
g = lambda a, b: dist(v[a], v[b])
assert near(g("B", "D"), 10) and near(g("D", "C"), 15) and near(g("A", "D"), 12) and near(g("D", "E"), 25 / 2)
assert 14 * 21 == 294 and 294 - 150 == 144 == 12**2 and F(150, 12) == F(25, 2)

# script limits
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]

for name, f in (("main", m), ("variant", v)):
    print(name, {k: tuple(round(c, 3) for c in p) if k != "R" else round(p, 3) for k, p in f.items()})
print("distance from D to each side", round(d1, 3), "feet", round(foot, 3), "from A | half angle", round(math.degrees(angle(B, A, E)), 1))
print("OK,", len(lines), "lines")
