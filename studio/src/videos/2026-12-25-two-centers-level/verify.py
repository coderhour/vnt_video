"""Checks for 2026-12-25-two-centers-level (amc10_geometry c1-432). Run from anywhere."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
near = lambda p, q, e=1e-6: math.dist(p, q) < e if isinstance(p, tuple) else abs(p - q) < e


def tri(c, a, b):
    """AB=c, BC=a, CA=b with B at the origin, C on the x axis -> A, B, C."""
    x = (c * c + a * a - b * b) / (2 * a)
    return (x, math.sqrt(c * c - x * x)), (0.0, 0.0), (float(a), 0.0)


def line_dist(P, U, V):
    return abs((V[0] - U[0]) * (P[1] - U[1]) - (V[1] - U[1]) * (P[0] - U[0])) / math.dist(U, V)


def meet(P, d, Q, e):
    t = ((Q[0] - P[0]) * e[1] - (Q[1] - P[1]) * e[0]) / (d[0] * e[1] - d[1] * e[0])
    return P[0] + t * d[0], P[1] + t * d[1]


def bis(P, U, V):
    return tuple((U[k] - P[k]) / math.dist(P, U) + (V[k] - P[k]) / math.dist(P, V) for k in (0, 1))


def centers(c, a, b):
    """Centroid and incenter by definition: medians crossed, angle bisectors crossed."""
    A, B, C = tri(c, a, b)
    mid = lambda U, V: ((U[0] + V[0]) / 2, (U[1] + V[1]) / 2)
    M, N = mid(B, C), mid(A, C)
    G = meet(A, (M[0] - A[0], M[1] - A[1]), B, N)
    I = meet(A, bis(A, B, C), B, bis(B, A, C))
    r = line_dist(I, B, C)
    assert near(r, line_dist(I, A, B)) and near(r, line_dist(I, A, C))
    return G, I


def area(P, Q, R):
    return abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) / 2


gap = lambda c, a, b: (lambda G, I: I[1] - G[1])(*centers(c, a, b))

# main: sweep every legal BC (6 < BC < 26); the centers are level only at 13
for n in range(601, 2600):
    a = n / 100
    g = gap(10, a, 16)
    assert (g > 0) == (a > 13) or n == 1300, a
    assert near(g, 0) == (n == 1300), a

A, B, C = tri(10, 13, 16)
G, I = centers(10, 13, 16)
assert near(A, (0.5, math.sqrt(99.75))) and near(A[1], 9.98749, 1e-4)
assert near(G, (4.5, A[1] / 3)) and near(I, (3.5, A[1] / 3)) and near(I[1], 3.32916, 1e-4)
assert 87 < math.degrees(math.atan2(A[1], A[0])) < 87.2  # NOT a right angle
# solution 1: pieces
K = area(A, B, C)
for p in (area(G, B, C), area(G, A, B), area(G, A, C), area(I, B, C)):
    assert near(p, K / 3)
assert near(area(I, A, B) / 10, area(I, A, C) / 16) and near(area(I, A, B) / 10, area(I, B, C) / 13)
assert 10 + 16 == 2 * 13 and 10 + 16 + 13 == 3 * 13
# solution 2: the bisector's foot
D = meet(A, bis(A, B, C), B, C)
assert near(D, (5.0, 0.0)) and near(math.dist(A, I), 2 * math.dist(I, D))
assert near(area(A, B, I), 2 * area(D, B, I)) and near(area(A, C, I), 2 * area(D, C, I))
assert 10 == 2 * 5 and 16 == 2 * 8 and 5 + 8 == 13
# touch points quoted in the brief
for T, U, V in (((3.5, 0.0), B, C), ((0.175, 3.49562), A, B), ((5.57813, 5.93007), A, C)):
    assert near(math.dist(T, I), I[1], 1e-4) and line_dist(T, U, V) < 1e-4
# traps
assert 16 - 10 == 6 and 6 + 10 == 16  # flat
assert 10 + 16 == 26  # flat
assert gap(10, 8, 16) < 0 and gap(10, 10, 16) < 0  # incenter below the centroid
assert 10 + 16 + 8 == 34 and 3 * 8 < 34 and 10 + 16 + 10 == 36 and 3 * 10 < 36
# stretch demo in sol1-check: endpoints 9 and 18
assert gap(10, 9, 16) < 0 < gap(10, 18, 16)

# variant: AB = 9, BC = 12, level centers -> CA = 15 (legal CA: 3..21)
hits = [n / 100 for n in range(301, 2100) if near(gap(9, 12, n / 100), 0)]
assert hits == [15.0], hits
assert 3 * 12 == 36 and 36 - 12 == 24 and 24 - 9 == 15 and 9**2 + 12**2 == 15**2
A2 = tri(9, 12, 15)[0]
G2, I2 = centers(9, 12, 15)
assert near(A2, (0.0, 9.0)) and near(G2, (4.0, 3.0)) and near(I2, (3.0, 3.0))
assert 9 * 12 / 2 == 54 and 36 * 3 / 2 == 54
# variant-q sketch (not to scale): an 8-12-16 shape, which really has level centers
G3, I3 = centers(8, 12, 16)
assert near(tri(8, 12, 16)[0], (-2.0, math.sqrt(60))) and near(G3[1], I3[1])
assert near(G3[0], 10 / 3) and near(I3[0], 2.0) and near(G3[1], 2.58199, 1e-4)

# bank and script
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-432":
            return o
        o = list(o.values())
    return next((r for v in o if isinstance(v, (dict, list)) and (r := find(v))), None) if isinstance(o, list) else None


q = find(bank)
assert [int(c.strip("\\()")) for c in q["choices"]] == [6, 8, 10, 13, 26] and q["correct_index"] == 3
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 115, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("ok", len(lines), "lines, title", len(meta["title"]))
