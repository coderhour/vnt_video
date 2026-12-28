"""Checks for 2026-12-28-sixty-degree-bisector-di (amc_practice_amc10_geometry_template:c1-479).
ABC on a circle, angle A = 60, BC = 12, bisector of A meets the circle again at D, I = incenter. Find DI.
Run: python3 verify.py  (asserts everything, prints the screen coordinates)."""
import json
from math import acos, cos, degrees, dist, isclose, radians, sin, sqrt
from pathlib import Path

S3 = sqrt(3)
CHOICES = [2 * S3, 3 * S3, 4 * S3, 6 * S3, 8 * S3]
HERE = Path(__file__).resolve().parent


def ang(v, p, q):
    a, b = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return degrees(acos((a[0] * b[0] + a[1] * b[1]) / (dist(v, p) * dist(v, q))))


def figure(angA, theta, O=(560, 450), R=300):
    """Screen points (y down): BC level below O, A at angle theta (degrees, counterclockwise from the right)."""
    half = radians(angA)                       # central angle BOD = COD = angA
    B, C = (O[0] - R * sin(half), O[1] + R * cos(half)), (O[0] + R * sin(half), O[1] + R * cos(half))
    A = (O[0] + R * cos(radians(theta)), O[1] - R * sin(radians(theta)))
    a, b, c = dist(B, C), dist(A, C), dist(A, B)
    I = tuple((a * A[i] + b * B[i] + c * C[i]) / (a + b + c) for i in (0, 1))
    # second meeting of line AI with the circle, computed (not assumed to be the lowest point)
    u = [(I[i] - A[i]) / dist(A, I) for i in (0, 1)]
    t = 2 * sum(u[i] * (O[i] - A[i]) for i in (0, 1))
    D = tuple(A[i] + t * u[i] for i in (0, 1))
    M = tuple((B[i] + C[i]) / 2 for i in (0, 1))
    return dict(A=A, B=B, C=C, D=D, I=I, M=M, O=O)


# ---- 1. answer, for every shape of the triangle (this is also the intro sweep of A) ----
for k in range(325, 1475):
    P = figure(60, k / 10)
    assert isclose(ang(P["A"], P["B"], P["C"]), 60, abs_tol=1e-6)
    u = dist(P["B"], P["C"]) / 12               # px per unit
    DI = dist(P["D"], P["I"]) / u
    assert isclose(DI, 4 * S3) and dist(P["D"], (560, 750)) < 1e-6
assert [i for i, v in enumerate(CHOICES) if isclose(v, DI)] == [2]
q = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if q.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-479":
                return o
            o = list(o.values())
        return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
    assert find(json.loads(q.read_text()))["correct_index"] == 2

# ---- main figure: same points as the parent ----
P = figure(60, degrees(acos(-206.8 / 300)))
A, B, C, D, I, M, O = (P[k] for k in "ABCDIMO")
u = dist(B, C) / 12
L = lambda p, q: dist(p, q) / u

# ---- 2. Solution 1 ----
for v, p, r in [(A, B, D), (A, D, C), (B, D, C), (C, D, B)]:
    assert isclose(ang(v, p, r), 30)
assert isclose(L(D, B), L(D, C)) and isclose(L(B, M), 6) and isclose(ang(M, D, B), 90)
assert isclose(L(D, M), 6 / S3) and isclose(6 / S3, 2 * S3) and isclose(L(D, B), 2 * L(D, M)) and isclose(L(D, B), 4 * S3)
y = ang(B, A, C) / 2
assert isclose(ang(B, C, I), y) and isclose(ang(B, D, I), 30 + y) and isclose(ang(I, D, B), 30 + y)

# ---- 3. Solution 2: hidden radius ----
assert isclose(ang(O, B, D), 60) and isclose(L(O, B), L(O, D)) and isclose(L(O, D), L(D, B))
assert isclose(L(O, M), L(M, D)) and isclose(ang(M, B, O), 90)      # M halfway along OD, right angle
x = L(D, M)
assert isclose(L(D, B), 2 * x) and isclose(4 * x * x, x * x + 36) and isclose(3 * x * x, 36) and isclose(x * x, 12)

# ---- 4. Solution 3: equilateral triangle ----
E = figure(60, 90)
e = lambda a, b: dist(E[a], E[b]) / u
assert isclose(e("A", "B"), 12) and isclose(e("A", "C"), 12) and dist(E["I"], E["O"]) < 1e-9
assert isclose(e("A", "M"), 6 * S3) and isclose(e("A", "I"), e("A", "M") * 2 / 3) and isclose(e("A", "I"), e("D", "I"))
assert isclose(6 * S3 * 2 / 3, 4 * S3)

# ---- 5. wrong choices ----
assert isclose(CHOICES[0], L(D, M))                 # DM: stops at side BC
assert isclose(CHOICES[1], e("A", "M") / 2)         # halfway down the height, not two thirds
assert isclose(CHOICES[3], L(B, M) * S3)            # 6 times root 3 instead of divided
assert isclose(CHOICES[4], 2 * L(O, B))             # diameter

# ---- 6. variant: angle A = 90, BC = 10 -> 5 root 2 ----
V = figure(90, 125)
v = dist(V["B"], V["C"]) / 10
assert isclose(ang(V["A"], V["B"], V["C"]), 90)
assert isclose(ang(V["B"], V["D"], V["C"]), 45) and isclose(ang(V["C"], V["D"], V["B"]), 45)
assert isclose(dist(V["B"], V["M"]) / v, 5) and isclose(dist(V["D"], V["M"]) / v, 5) and isclose(ang(V["M"], V["D"], V["B"]), 90)
assert isclose(dist(V["D"], V["B"]) / v, 5 * sqrt(2)) and isclose(dist(V["D"], V["I"]) / v, 5 * sqrt(2))

# ---- 7. script limits ----
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(set(n["captions"]) - set(lines)) == 0
assert all(len(c) <= 95 for c in [n["captions"].get(l, l) for l in lines]), [c for c in map(lambda l: n["captions"].get(l, l), lines) if len(c) > 95]

for name, F in [("main", P), ("equilateral", E), ("variant", V)]:
    print(name, {k: (round(p[0], 1), round(p[1], 1)) for k, p in F.items()},
          "angles", [round(ang(F[a], F[b], F[c]), 1) for a, b, c in ("ABC", "BCA", "CAB")])
print("px per unit: main %.2f, variant %.2f" % (u, v))
print("DI = 4*sqrt3, variant 5*sqrt2,", len(lines), "lines: all checks passed")
