"""Checks for 2026-12-25-medians-cross-square (AB 38, AC 44, medians from B and C perpendicular -> 39). Run from anywhere."""
import json
from fractions import Fraction as F
from math import acos, degrees, dist, hypot, isclose, isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
eq = lambda a, b: isclose(a, b, abs_tol=1e-7)
mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
dot = lambda p, q, r, s: (q[0] - p[0]) * (s[0] - r[0]) + (q[1] - p[1]) * (s[1] - r[1])


def tri(ab, ac, bc):
    x = (bc * bc + ab * ab - ac * ac) / (2 * bc)
    return (x, sqrt(ab * ab - x * x)), (0.0, 0.0), (bc, 0.0)


def perp_bc(ab, ac):
    """Independent solve: bisect on BC until BE . CF = 0; also checks there is only one root."""
    def f(bc):
        A, B, C = tri(ab, ac, bc)
        return dot(B, mid(A, C), C, mid(A, B))
    lo, hi = ac - ab + 1e-6, ac + ab - 1e-6
    n = 4000
    s = [f(lo + (hi - lo) * i / n) > 0 for i in range(n + 1)]
    assert sum(a != b for a, b in zip(s, s[1:])) == 1
    up = f(hi) > 0
    for _ in range(100):
        m = (lo + hi) / 2
        lo, hi = (lo, m) if (f(m) > 0) == up else (m, hi)
    return lo


def ang(p, q, r):
    return degrees(acos(dot(q, p, q, r) / dist(p, q) / dist(q, r)))


def check(ab, ac, bc, median):
    assert eq(perp_bc(ab, ac), bc)
    A, B, C = tri(ab, ac, bc)
    D, E, Fm = mid(B, C), mid(A, C), mid(A, B)
    G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
    assert eq(dist(A, D), median) and eq(dist(G, D), median / 3) and eq(dist(A, G), bc)
    assert eq(dot(B, E, C, Fm), 0) and eq(dist(E, Fm), bc / 2)
    x, y = dist(G, E), dist(G, Fm)
    assert eq(dist(B, G), 2 * x) and eq(dist(C, G), 2 * y)
    assert eq(4 * x * x + y * y, (ab / 2) ** 2) and eq(x * x + 4 * y * y, (ac / 2) ** 2)
    assert F(ab * ab + ac * ac, 5) == bc * bc and median < (ab + ac) / 2
    return dict(A=A, B=B, C=C, D=D, E=E, F=Fm, G=G)


pts = check(38, 44, 26, 39)
A, B, C, D, E, Fm, G = pts.values()

# bank
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-011" and "choices" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "AB = 38" in q["prompt"] and q["correct_index"] == 0 and "39" in q["choices"][0]

# solution 1 arithmetic and the rectangle BGCP
assert (19**2, 22**2, 361 + 484, 845 // 5, isqrt(169)) == (361, 484, 845, 169, 13) and 845 % 5 == 0
P = (2 * D[0] - G[0], 2 * D[1] - G[1])
for t in ((B, G, C), (G, C, P), (C, P, B), (P, B, G)):
    assert eq(ang(*t), 90)
assert eq(dist(G, P), dist(B, C))

# solution 2: grid with G at the origin, B's median along the across axis
p, q2 = 16.0, 2 * sqrt(105)
gA, gB, gC = (p, q2), (-p, 0.0), (0.0, -q2)
assert eq(dist(gA, gB), 38) and eq(dist(gA, gC), 44) and eq(dist(gB, gC), 26) and eq(hypot(*gA), 26)
assert mid(gA, gB)[0] == 0 and mid(gA, gC)[1] == 0  # F on the up axis, E on the across axis
assert eq(p, dist(B, G)) and eq(q2, dist(C, G))
turn = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
assert turn(A, B, C) > 0 and turn(gA, gB, gC) > 0  # same orientation: a pure turn, no mirror
assert 38**2 == 1444 and 44**2 == 1936 and 1444 + 1936 == 3380 == 5 * 676 and 26**2 == 676

# traps
assert (38 + 44) / 2 == 41 and 2 * 26 == 52 and 3 * 19 == 57 and 3 * 22 == 66
Q = (2 * D[0] - A[0], 2 * D[1] - A[1])
assert eq(dist(A, Q), 78) and eq(dist(C, Q), 38) and eq(dist(A, C) + dist(C, Q), 82)

# variant
vpts = check(44, 62, 34, 51)
assert 22**2 + 31**2 == 484 + 961 == 1445 == 5 * 289 and 17**2 == 289 and 3 * 17 == 51

# recap rule: third median = 3/2 of BC whenever the other two are perpendicular
for ab, ac in ((5, 6), (7, 9), (10, 10), (12, 19)):
    bc = perp_bc(ab, ac)
    a, b, c = tri(ab, ac, bc)
    assert eq(dist(a, mid(b, c)), 1.5 * bc)

# only the angles at G (and in the rectangle) are right angles in the figure
for t in ((A, B, C), (B, A, C), (A, C, B), (A, D, B), (A, G, B), (A, G, C)):
    assert abs(ang(*t) - 90) > 5, t

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 110

if __name__ == "__main__":
    for name, d in (("question", {**pts, "P": P}), ("variant", vpts)):
        print(name, {k: (round(v[0], 3), round(v[1], 3)) for k, v in d.items()})
    # laid-down parallelogram ABQC for the traps scene: A at 0, D and Q on the horizontal axis
    u = ((D[0] - A[0]) / 39, (D[1] - A[1]) / 39)
    for k, v in (("B", B), ("C", C)):
        w = (v[0] - A[0], v[1] - A[1])
        print("flat", k, round(w[0] * u[0] + w[1] * u[1], 3), round(u[0] * w[1] - u[1] * w[0], 3))
    print("angle at B", round(ang(A, B, C), 2), "lines", len(lines), "longest", max(map(len, lines)))
    print("all checks pass")
