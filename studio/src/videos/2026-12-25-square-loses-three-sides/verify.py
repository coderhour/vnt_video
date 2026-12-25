"""Checks for 2026-12-25-square-loses-three-sides (amc_practice_amc10_mock_test_template:c4-070)."""
import json
from math import acos, cos, degrees, dist, hypot, isclose, pi, radians, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
R2, R3 = sqrt(2), sqrt(3)


def area(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2


def angle(p, q, r):
    u, v = (p[0] - q[0], p[1] - q[1]), (r[0] - q[0], r[1] - q[1])
    return degrees(acos((u[0] * v[0] + u[1] * v[1]) / (hypot(*u) * hypot(*v))))


def chain(turns, side=2):
    """Open chain of equal sticks; turns = turn at each hinge (convex when all >= 0)."""
    p, h, out = (0.0, 0.0), 0.0, [(0.0, 0.0)]
    for t in [0, *turns]:
        h -= t
        p = (p[0] + side * cos(h), p[1] + side * sin(h))
        out.append(p)
    return out


# 1. Main answer, brute force over both hinges (0.5 deg grid). At one best swing area(ABCD) = [ABC] + [ACD],
# so bent-in or crossed shapes never beat the convex ones searched here.
best, i, j = max((area(chain([radians(i / 2), radians(j / 2)])), i / 2, j / 2) for i in range(361) for j in range(361) if i + j <= 720)
assert isclose(best, 3 * R3) and (i, j) == (60, 60), (best, i, j)

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c4-070":
                return x
            x = list(x.values())
        if isinstance(x, list):
            for v in x:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and q["choices"][2] == r"\(3\sqrt3\)"

# 2. Figures, maths coordinates with y up (px = 140 + 150x, 560 - 150y unless the brief says otherwise)
GEN = [(0, 0), (.4, 1.9596), (2.35, 1.5152), (3.6555, 0)]
SQ = [(0, 0), (0, 2), (2, 2), (2, 0)]
BEST = [(0, 0), (1, R3), (3, R3), (4, 0)]
ONE = [(0, 0), (.3382, 1.9712), (2.3094, 1.6330), (3.4641, 0)]
for p in (GEN, SQ, BEST, ONE):
    assert all(abs(dist(p[k], p[k + 1]) - 2) < 1e-3 for k in range(3))
A, B, C, D = GEN
assert 4 < area(GEN) < 3 * R3
assert abs(angle(A, C, D) - 90) > 5 and abs(angle(A, B, D) - 90) > 5  # generic figure must not look finished
print("generic: area %.3f, ACD %.1f, ABD %.1f" % (area(GEN), angle(A, C, D), angle(A, B, D)))

# 3. Solution 1: swings, in the generic figure
Lac = dist(A, C)
D90 = (C[0] + 2 * (C[1] - A[1]) / Lac, C[1] - 2 * (C[0] - A[0]) / Lac)
Lbd = dist(B, D)
A90 = (B[0] - 2 * (B[1] - D[1]) / Lbd, B[1] - 2 * (D[0] - B[0]) / Lbd)
assert isclose(angle(A, C, D90), 90) and isclose(angle(A90, B, D), 90)
assert area([A, B, C, D90]) > area(GEN) and area([A90, B, C, D]) > area(GEN)
print("D90", D90, "A90", A90)
A, B, C, D = BEST
O = (2, 0)
assert isclose(angle(A, C, D), 90) and isclose(angle(A, B, D), 90)
assert all(isclose(dist(O, P), 2) for P in BEST)
assert all(isclose(angle(P, O, Q), 60) for P, Q in ((A, B), (B, C), (C, D)))
assert isclose(area([O, A, B]), R3) and isclose(area(BEST), 3 * R3)

# 4. Solution 2: hexagon
hexa = BEST + [(3, -R3), (1, -R3)]
assert isclose(area(hexa), 6 * R3)
for i in range(1, 60):  # random-ish equilateral hexagons (mirror images) never beat it
    for j in range(1, 60):
        assert 2 * area(chain([radians(3 * i), radians(3 * j)])) <= 6 * R3 + 1e-9

# 5. Traps
assert area(SQ) == 4 and isclose(angle(SQ[0], SQ[2], SQ[3]), 45)
A, B, C, D = ONE
assert isclose(area(ONE), 2 + 2 * R2, abs_tol=1e-3)
assert abs(angle(A, B, C) - 90) < .05 and abs(angle(A, C, D) - 90) < .05 and abs(angle(A, B, D) - 67.5) < .05
assert abs(area([A, B, C]) - 2) < 1e-3 and abs(area([A, C, D]) - 2 * R2) < 1e-3
assert 4 < 2 + 2 * R2 < 3 * R3 < 4 * R2 < 6 * R3
assert round((4 * R2) ** 2) == 32 and round((3 * R3) ** 2) == 27
# trapezoid lean: a = angle at A; the intro stops at 80 deg
lean = lambda a: 4 * sin(radians(a)) * (1 + cos(radians(a)))
assert isclose(lean(90), 4) and lean(80) > 4 and max(range(1, 180), key=lean) == 60

# 6. Variant: four sides of 2
V = 4 + 4 * R2
assert isclose(max(area(chain([radians(a), radians(b), radians(c)])) for a in range(0, 91, 3) for b in range(0, 91, 3) for c in range(0, 91, 3)), V)
assert isclose((2 + 2 * R2) ** 2, 12 + 8 * R2) and isclose(R2 * R2 / 2, 1)
rad = 1 / sin(pi / 8)
octa = [(rad * cos(k * pi / 4), rad * sin(k * pi / 4)) for k in range(8)]
assert all(isclose(dist(octa[k], octa[(k + 1) % 8]), 2) for k in range(8))
assert isclose(area(octa), 8 + 8 * R2) and isclose(area(octa[:5]), V)
VG = [(0, 0), (.3, 1.9774), (2.2, 2.6019), (4.0, 1.7301), (5.0033, 0)]
assert all(abs(dist(VG[k], VG[k + 1]) - 2) < 1e-3 for k in range(4)), [dist(VG[k], VG[k + 1]) for k in range(4)]
assert area(VG) < V - .1
print("octagon radius", rad, "variant generic area", area(VG), "of", V)

# 7. Script and meta
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
m = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"]
print("ok:", len(lines), "lines; answer 3√3 (C); variant 4+4√2")
