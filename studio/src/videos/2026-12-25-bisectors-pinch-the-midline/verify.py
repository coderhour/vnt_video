"""Bisectors in a trapezoid: PQ. Coordinates built from the side lengths only; run from anywhere."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b: math.isclose(a, b, abs_tol=1e-9)
same = lambda p, q: near(p[0], q[0]) and near(p[1], q[1])
mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)


def unit(p, q):
    d = math.dist(p, q)
    return ((q[0] - p[0]) / d, (q[1] - p[1]) / d)


def bisector(v, a, b):
    """Point + direction of the bisector of angle a-v-b."""
    u, w = unit(v, a), unit(v, b)
    return v, (u[0] + w[0], u[1] + w[1])


def meet(l1, l2):
    (p, r), (q, s) = l1, l2
    c = r[0] * s[1] - r[1] * s[0]
    t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / c
    return p[0] + t * r[0], p[1] + t * r[1]


def solve(ab, dc, ad, bc):
    g = ab - dc
    x = (ad**2 - bc**2 + g**2) / (2 * g)
    h = math.sqrt(ad**2 - x**2)
    A, B, D, C = (0, 0), (ab, 0), (x, h), (x + dc, h)
    assert near(math.dist(A, D), ad) and near(math.dist(B, C), bc)
    bA, bD = bisector(A, B, D), bisector(D, A, C)
    bB, bC = bisector(B, A, C), bisector(C, B, D)
    P, Q = meet(bA, bD), meet(bB, bC)
    M, N = mid(A, D), mid(B, C)
    base = (A, (1, 0))
    E, F = meet(bD, base), meet(bC, base)
    # Solution 1: right angles, half legs, all on the midline, in the order M P Q N
    assert near(math.dist(A, P)**2 + math.dist(D, P)**2, ad**2)
    assert near(math.dist(B, Q)**2 + math.dist(C, Q)**2, bc**2)
    assert near(math.dist(M, P), ad / 2) and near(math.dist(N, Q), bc / 2)
    assert all(near(p[1], h / 2) for p in (M, P, Q, N)) and M[0] < P[0] < Q[0] < N[0]
    assert near(math.dist(M, N), (ab + dc) / 2)
    # Solution 2: isosceles triangles, P and Q are midpoints
    assert near(E[0], ad) and near(ab - F[0], bc)
    assert same(P, mid(D, E)) and same(Q, mid(C, F))
    return dict(A=A, B=B, C=C, D=D, P=P, Q=Q, M=M, N=N, E=E, F=F, h=h, PQ=math.dist(P, Q))


# --- the question ---
r = solve(35, 10, 15, 20)
assert near(r["PQ"], 5) and near(r["PQ"], (35 + 10) / 2 - 15 / 2 - 20 / 2)
assert same(r["E"], r["F"]) and same(r["E"], (15, 0))  # 15 + 20 = 35: one landing spot
want = dict(D=(9, 12), C=(19, 12), M=(4.5, 6), P=(12, 6), Q=(17, 6), N=(27, 6))
assert all(same(r[k], v) for k, v in want.items())
# wrong-choice stories
assert near(r["h"], 12) and near(math.dist(r["P"], r["N"]), 15)  # D = height, E = 22.5 - 7.5
assert near(math.dist(r["M"], r["P"]), 7.5) and near(math.dist(r["Q"], r["N"]), 10)
assert 15**2 + 20**2 == 25**2 and 15 * 20 / 25 == 12

# --- the variant ---
v = solve(30, 16, 13, 15)
assert near(v["PQ"], 9) and near(v["PQ"], 23 - 6.5 - 7.5)
foot = (7.2, 9.6)  # from P square to AD: well above M
assert near(math.dist(foot, r["P"]), 6) and near(foot[0] * 12, foot[1] * 9)
want = dict(D=(5, 12), C=(21, 12), M=(2.5, 6), P=(9, 6), Q=(18, 6), N=(25.5, 6), E=(13, 0), F=(15, 0))
assert all(same(v[k], p) for k, p in want.items())
assert v["PQ"] != 16 / 2  # halving the top fails here: E and F are 2 apart, (16 + 2) / 2 = 9

# --- the bank ---
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c1-773":
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((f for f in map(find, x) if f), None)


q = find(bank)
assert q["correct_index"] == 0 and q["choices"] == [rf"\({n}\)" for n in (5, 7, 10, 12, 15)]

# --- the script ---
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, (len(lines), max(lines, key=len))
print("ok: PQ = 5 (choice A), variant 9,", len(lines), "lines")
