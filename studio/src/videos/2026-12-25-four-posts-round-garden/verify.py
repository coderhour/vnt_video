"""Checks for 2026-12-25-four-posts-round-garden (amc_practice_amc10_geometry_template:c1-613).
Cyclic ABCD, AC perp BD, AB=2 BC=6 CD=9 -> area 30 (C). Variant 7, 3, 9 -> 48.
Run from anywhere: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_geometry_template:c1-613"
near = lambda a, b, e=1e-7: abs(a - b) < e
dist = math.dist


def area(*P):
    return abs(sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(P, P[1:] + P[:1]))) / 2


def angle(P, V, Q):
    u, v = (P[0]-V[0], P[1]-V[1]), (Q[0]-V[0], Q[1]-V[1])
    return math.degrees(math.acos((u[0]*v[0]+u[1]*v[1]) / (math.hypot(*u)*math.hypot(*v))))


def blind(ab, bc, cd):
    """No theorem used: scan arcs. For radius R the arcs of the three sides are fixed; bisect on R until the
    diagonals are perpendicular, then read the area off the coordinates."""
    def pts(R):
        t, out = 0.0, [(R, 0.0)]
        for s in (ab, bc, cd):
            t += 2*math.asin(min(1, s/(2*R)))
            out.append((R*math.cos(t), R*math.sin(t)))
        return out, t
    def dot(R):
        A, B, C, D = pts(R)[0]
        return (C[0]-A[0])*(D[0]-B[0]) + (C[1]-A[1])*(D[1]-B[1])
    lo, sols = max(ab, bc, cd)/2 + 1e-9, []
    Rs = [lo * (1 + k/4000) for k in range(20000)]
    for a, b in zip(Rs, Rs[1:]):
        if dot(a)*dot(b) < 0:
            for _ in range(100):
                m = (a+b)/2
                a, b = (a, m) if dot(a)*dot(m) <= 0 else (m, b)
            P, t = pts(a)
            if t < 2*math.pi:
                sols.append((area(*P), dist(P[3], P[0]), a))
    return sols


def figure(ab, bc, cd, da):
    """Crossing point at the origin, AC flat, B below, D above."""
    h = math.hypot(ab, cd)
    assert near(h, math.hypot(bc, da))
    m, n = da/h, bc/h
    A, B, C, D = (-ab*m, 0), (0, -ab*n), (cd*n, 0), (0, cd*m)
    O, R = ((A[0]+C[0])/2, (B[1]+D[1])/2), h/2
    assert all(near(dist(O, P), R) for P in (A, B, C, D))
    assert all(near(x, y) for x, y in zip((dist(A, B), dist(B, C), dist(C, D), dist(D, A)), (ab, bc, cd, da)))
    E = (2*O[0], D[1])                                   # D mirrored: the flip
    assert near(dist(O, E), R) and near(dist(A, E), cd) and near(dist(C, E), da) and near(dist(E, B), h)
    x, y, z, w = angle(B, A, C), angle(A, B, D), angle(A, C, B), angle(C, B, D)
    assert near(x+y, 90) and near(z+w, 90)
    assert near(angle(A, C, D), y) and near(angle(C, A, D), w)          # twins in the top piece
    assert near(angle(C, A, E), y) and near(angle(A, C, E), w)          # carried over by the flip
    assert near(angle(B, A, E), 90) and near(angle(B, C, E), 90)
    S = area(A, B, C, D)
    assert near(S, area(A, B, C, E)) and near(S, ab*cd/2 + bc*da/2)
    assert near(S, dist(A, C)*dist(B, D)/2) and near(dist(A, C)*dist(B, D), ab*cd + bc*da)
    return dict(A=A, B=B, C=C, D=D, E=E, O=O), (x, y, z, w), S


# main question
sols = blind(2, 6, 9)
assert len(sols) == 1 and near(sols[0][0], 30, 1e-6) and near(sols[0][1], 7, 1e-6), sols
assert 2**2 + 9**2 == 4 + 81 == 85 == 6**2 + 7**2 and 85 - 36 == 49
F, ang, S = figure(2, 6, 9, 7)
assert near(S, 30) and 2*9/2 == 9 and 6*7/2 == 21 and 9 + 21 == 30 and 18 + 42 == 60

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    data = json.loads(bank.read_text())
    q = next(q for q in (data if isinstance(data, list) else data["questions"]) if q.get("id") == "c1-613")
    vals = [int("".join(ch for ch in c if ch.isdigit())) for c in q["choices"]]
    assert vals == [15, 24, 30, 36, 60] and vals[q["correct_index"]] == 30

# traps
assert (2*9 + 6*7)/4 == 15 and (2*9 + 6*9)/2 == 36 and (2*9 + 6*5)/2 == 24 and 2 + 9 == 6 + 5
assert 36 + 25 == 61 != 85 and 36 + 81 == 117 != 85

# variant
sols = blind(7, 3, 9)
assert len(sols) == 1 and near(sols[0][0], 48, 1e-6) and near(sols[0][1], 11, 1e-6), sols
assert 49 + 81 == 130 and 130 - 9 == 121 == 11*11 and 63 + 33 == 96
V, vang, S = figure(7, 3, 9, 11)
assert near(S, 48)

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(n["title"]) <= 60 and set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1

for name, G, s, a in (("main", F, 72, ang), ("variant", V, 58, vang)):
    O = G["O"]
    print(name, "centre", [round(c, 3) for c in O], "angles x y z w", [round(t, 1) for t in a])
    for k, (x, y) in G.items():
        print("  ", k, (round(x, 3), round(y, 3)), "px", (round(470 + s*(x-O[0]), 1), round(450 - s*(y-O[1]), 1)))
print("all checks pass", len(lines), "lines")
