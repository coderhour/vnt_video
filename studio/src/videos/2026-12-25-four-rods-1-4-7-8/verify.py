"""Checks every number and coordinate in narration.json / brief.md. Run from anywhere."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b, e=1e-3: abs(a - b) < e
dist = math.dist


def shoelace(p):
    return abs(sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p)))) / 2


def convex(p):
    n = len(p)
    c = [(p[(i + 1) % n][0] - p[i][0]) * (p[(i + 2) % n][1] - p[(i + 1) % n][1])
         - (p[(i + 1) % n][1] - p[i][1]) * (p[(i + 2) % n][0] - p[(i + 1) % n][0]) for i in range(n)]
    return all(x > 0 for x in c) or all(x < 0 for x in c)


def meet(p, r, q, s):
    """Both points at distance r from p and s from q."""
    d = dist(p, q)
    a = (d * d + r * r - s * s) / (2 * d)
    h2 = r * r - a * a
    if h2 < 0:
        return []
    h, ux, uy = math.sqrt(h2), (q[0] - p[0]) / d, (q[1] - p[1]) / d
    return [(p[0] + a * ux + k * h * uy, p[1] + a * uy - k * h * ux) for k in (1, -1)]


def frame(deg, ab, bc, cd, da):
    """A at 0, D on +x, angle A = deg; C on the far side of BD from A."""
    t = math.radians(deg)
    B, Dd = (ab * math.cos(t), ab * math.sin(t)), (da, 0)
    cs = meet(B, bc, Dd, cd)
    return [(0, 0), B, max(cs, key=lambda c: c[0] + 9 * c[1]), Dd] if cs else None


def best(ab, bc, cd, da):
    """Brute force over all bends, both positions of C (so dents count too); crossed shapes can't beat simple ones."""
    top = 0
    for i in range(1, 36000):
        t = math.radians(i / 100)
        B, Dd = (ab * math.cos(t), ab * math.sin(t)), (da, 0)
        for C in meet(B, bc, Dd, cd):
            top = max(top, shoelace([(0, 0), B, C, Dd]))
    return top


def formula(*s):
    h = sum(s) / 2
    return math.sqrt(math.prod(h - x for x in s))


# main question
assert near(best(1, 4, 7, 8), 18)
assert near(formula(1, 4, 7, 8), 18) and 9 * 6 * 3 * 2 == 54 * 6 == 324 == 18 ** 2
assert 1 + 64 == 16 + 49 == 65 and 8 / 2 + 28 / 2 == 18
A, B, C, D = (0, 0), (0, 1), (2.4, 4.2), (8, 0)
assert near(dist(B, C), 4) and near(dist(C, D), 7) and convex([A, B, C, D]) and near(shoelace([A, B, C, D]), 18)
assert near((B[0] - C[0]) * (D[0] - C[0]) + (B[1] - C[1]) * (D[1] - C[1]), 0)          # right angle at C
M, r = (4, .5), math.sqrt(65) / 2
assert all(near(dist(M, p), r) for p in (A, B, C, D)) and near(r, 4.0311)
# intro frame 1: right angle at B
B1, C1 = (-0.7308, 0.6827), (2, math.sqrt(13))
assert near(dist(A, B1), 1) and near(dist(B1, C1), 4) and near(dist(C1, D), 7) and near(dist(A, C1) ** 2, 17)
assert convex([A, B1, C1, D]) and near(shoelace([A, B1, C1, D]), 2 + 4 * math.sqrt(13)) and 16 < 2 + 4 * math.sqrt(13) < 17
# bend range used on screen, generic frame at 120 degrees
assert all(convex(frame(d, 1, 4, 7, 8)) for d in range(65, 131))
G = frame(120, 1, 4, 7, 8)
print("generic (A=120):", [tuple(round(x, 4) for x in p) for p in G], round(shoelace(G), 3))
assert shoelace(G) < 17.5
# traps
assert 28 / 2 == 14 and 4 / 2 + 28 / 2 == 16 and 4 / 2 + 56 / 2 == 30 and 8 + 28 == 36
assert 7 ** 2 + 8 ** 2 == 113 > 10 ** 2 and 1 + 4 == 5
# variant
assert near(best(3, 11, 7, 9), 48, 2e-3) and near(formula(3, 11, 7, 9), 48)
assert 9 + 121 == 49 + 81 == 130 and 9 + 81 == 90 and 121 + 49 == 170 and (33 + 63) / 2 == 48
vB, vA, vC = (0, 0), (0, 3), (11, 0)
vD = max(meet(vA, 9, vC, 7), key=lambda p: p[1])
print("variant D:", tuple(round(x, 4) for x in vD))
assert convex([vA, vB, vC, vD]) and near(shoelace([vA, vB, vC, vD]), 48)
assert near((vA[0] - vD[0]) * (vC[0] - vD[0]) + (vA[1] - vD[1]) * (vC[1] - vD[1]), 0)

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok,", len(lines), "lines, title", len(meta["title"]))
