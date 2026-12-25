"""Checks every number in narration.json and brief.md for c1-424."""
import json
import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
S3 = math.sqrt(3)


def sub(p, q): return (p[0] - q[0], p[1] - q[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def dist(p, q): return math.hypot(*sub(p, q))
def near(a, b): return abs(a - b) < 1e-6
def same(p, q): return dist(p, q) < 1e-6


def ang(p, v, q):
    return math.degrees(math.acos(dot(sub(p, v), sub(q, v)) / dist(p, v) / dist(q, v)))


def foot(p, a, b):
    d = sub(b, a)
    t = dot(sub(p, a), d) / dot(d, d)
    return (a[0] + t * d[0], a[1] + t * d[1])


def tri(A, B=60.0, base=1.0):
    """Angles A and B in degrees, BC on the x axis -> corner A, B, C, H."""
    c = base * math.sin(math.radians(180 - A - B)) / math.sin(math.radians(A))
    a = (c * math.cos(math.radians(B)), c * math.sin(math.radians(B)))
    C = (base, 0.0)
    # H is above/below A on the altitude x = a.x; BH is perpendicular to AC
    return a, (0.0, 0.0), C, (a[0], a[0] * (C[0] - a[0]) / a[1])


# Brute force: over all acute whole-degree triangles, AH = BC only when A = 45
hits = set()
for A in range(1, 90):
    for B in range(1, 90):
        if not 90 < A + B:
            continue
        a, b, c, h = tri(A, B)
        E = foot(b, a, c)
        assert near(dot(sub(h, c), sub(b, a)), 0)  # H is on all three altitudes
        r = dist(a, h) / dist(b, c)
        assert near(r, dist(a, E) / dist(b, E))  # traps: AH : BC = AE : BE
        assert near(ang(h, a, E), ang(c, b, E))  # orange angles
        assert (r > 1 + 1e-9) == (A < 45) and (r < 1 - 1e-9) == (A > 45)
        if near(r, 1):
            hits.add(A)
assert hits == {45}
random.seed(1)
for _ in range(2000):  # non-whole angles too
    A = random.uniform(1, 89)
    a, b, c, h = tri(A, random.uniform(90 - A, 90))
    assert near(dist(a, h) / dist(b, c), 1 / math.tan(math.radians(A)))

# Main figure
A, B, C, H = (3, 15), (0, 0), (13, 0), (3, 2)
D, E, F, K, O = (3, 0), (9, 6), (.5, 2.5), (13, 13), (6.5, 6.5)
assert same(foot(A, B, C), D) and same(foot(B, A, C), E) and same(foot(C, A, B), F)
for p, q, r, s in ((A, D, B, C), (B, E, A, C), (C, F, A, B)):
    assert near(dot(sub(q, p), sub(s, r)), 0)
    assert near(dist(p, H) + dist(H, q), dist(p, q))  # H inside each altitude
assert dist(A, H) == dist(B, C) == 13
assert near(dist(A, E), dist(B, E)) and near(dist(A, E), math.sqrt(117))
assert near(dist(H, E), dist(E, C)) and near(dist(H, E), math.sqrt(52))
assert near(ang(B, A, C), 45)
assert near(round(ang(A, B, C), 1), 78.7) and near(round(ang(A, C, B), 1), 56.3)
assert near(round(ang(H, A, E), 1), 33.7) and near(ang(H, A, E), ang(C, B, E))
# Quarter turn about E, counterclockwise with y up, sends A->B and H->C
turn = lambda p: (E[0] - (p[1] - E[1]), E[1] + (p[0] - E[0]))
assert same(turn(A), B) and same(turn(H), C)
# Solution 2
for p in (A, B, C, K):
    assert near(dist(p, O), 6.5 * math.sqrt(2))
assert same(((B[0] + K[0]) / 2, (B[1] + K[1]) / 2), O)
assert near(ang(B, C, K), 90) and near(ang(B, A, K), 90) and near(ang(B, K, C), 45)
assert sub(A, H) == sub(K, C)
assert dist(K, C) == dist(B, C)

# Trap table AH/BC, with angle B kept at 75
for a_deg, r in ((30, 1.73), (36, 1.38), (40, 1.19), (45, 1.0), (60, 0.58)):
    a, b, c, h = tri(a_deg, 75)
    assert max(ang(a, b, c), ang(a, c, b), a_deg) < 90
    assert round(dist(a, h) / dist(b, c), 2) == r
a, b, c, h = tri(60, 60)
assert near(dist(a, h), 1 / S3)

# Variant: A = 60, AH = 6 -> BC = 6 root 3, whatever B is
for b_deg in range(31, 90):
    a, b, c, h = tri(60, b_deg, 6 * S3)
    assert near(dist(a, h), 6)
a, b, c, h = tri(60, 70, 6 * S3)
E2 = foot(b, a, c)
print("variant A, H, E, C:", [tuple(round(x, 3) for x in p) for p in (a, h, E2, c)])
assert near(dist(b, E2), S3 * dist(a, E2))

# Bank and script
bank = json.loads((ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-424" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert "45" in q["choices"][q["correct_index"]] and q["correct_index"] == 3
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("lines:", len(lines), "longest:", max(map(len, lines)))
assert max(map(len, lines)) <= 105
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("all checks pass")
