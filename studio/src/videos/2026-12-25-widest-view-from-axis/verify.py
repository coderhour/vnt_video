"""Checks for 2026-12-25-widest-view-from-axis: python3 verify.py (any cwd)."""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
S5 = math.sqrt(5)
A, B, O = (2, 1), (8, 4), (0, 0)
near = lambda a, b, e=1e-9: abs(a - b) < e


def ang(p, q, r):
    """Angle PQR in degrees."""
    a = math.atan2(p[1] - q[1], p[0] - q[0]) - math.atan2(r[1] - q[1], r[0] - q[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def best(a, b, hi=60, n=600000):
    return max((i * hi / n for i in range(1, n + 1)), key=lambda x: ang(a, (x, 0), b))


# Brute force over the positive axis, then the choices.
p = 2 * S5
assert near(best(A, B), p, 2e-4)
choices = [2 * S5, 5, 5 * S5 / 2, 25 / 4, 4 * S5]
views = [ang(A, (x, 0), B) for x in choices]
assert max(views) == views[0]
print("angles at the choices:", [round(v, 2) for v in views])
assert [round(v) for v in views[:2]] == [109, 108]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-115":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    assert find(json.loads(bank.read_text()))["correct_index"] == 0

# The touching circle.
P, r = (p, 0), (25 - 8 * S5) / 2
C, D = (p, r), (p, 2 * r)
assert near(math.dist(C, A), r) and near(math.dist(C, B), r)
theta = ang(A, P, B)

# Sinking arc: centre (5-t, 2.5+2t). Smaller t = deeper arc below AB = smaller angle; first touch at t = 5 - p.
prev = 180
for i in range(200, -1, -1):
    t = i / 100
    c, rad = (5 - t, 2.5 + 2 * t), math.sqrt(11.25 + 5 * t * t)
    assert near(math.dist(c, A), rad) and near(math.dist(c, B), rad)
    # the arc's point on the perpendicular bisector, below AB (direction (1,-2)/sqrt5)
    low = (c[0] + rad / S5, c[1] - 2 * rad / S5)
    assert low[1] < low[0] / 2 and ang(A, low, B) < prev
    prev = ang(A, low, B)
    if t > 5 - p + 1e-9:
        assert c[1] - rad > 0, "arc must miss the axis before the touch"

# Any other Q is outside; QA (right side) or QB (left side) crosses the lower arc at R, and Q's angle is smaller.
def crossing(q, end):
    d = (end[0] - q[0], end[1] - q[1])
    # |q + s d - C|^2 = r^2 has the root s = 1 (the end point); the other is the product of the roots
    s = ((q[0] - C[0]) ** 2 + (q[1] - C[1]) ** 2 - r * r) / (d[0] ** 2 + d[1] ** 2)
    assert 0 < s < 1
    return (q[0] + s * d[0], q[1] + s * d[1])


for i in range(1, 2001):
    x = i / 100
    q = (x, 0)
    assert math.dist(q, C) > r
    end, other = (A, B) if x > p else (B, A)
    R = crossing(q, end)
    assert R[1] < R[0] / 2 and near(ang(A, R, B), theta, 1e-6)
    assert near(ang(A, R, B), ang(R, q, other) + ang(R, other, q), 1e-6)  # exterior angle
    assert ang(A, q, B) < theta
print("Q=(8.5,0): R =", [round(v, 3) for v in crossing((8.5, 0), A)], "Q angle", round(ang(A, (8.5, 0), B), 1))
print("Q=(1.5,0): R =", [round(v, 3) for v in crossing((1.5, 0), B)], "Q angle", round(ang(A, (1.5, 0), B), 1))

# Similar triangles OPA ~ OBP.
OA, OB = math.dist(O, A), math.dist(O, B)
assert near(OA, S5) and near(OB, 4 * S5) and near(OA * OB, 20) and near(p * p, 20)
assert near(ang(P, A, D), 90) and near(ang(O, P, A) + ang(A, P, D), 90) and near(ang(P, D, A) + ang(A, P, D), 90)
assert near(ang(O, P, A), ang(P, D, A)) and near(ang(P, D, A), ang(P, B, A)) and near(p / OA, OB / p)
side = lambda q: (A[0] - P[0]) * (q[1] - P[1]) - (A[1] - P[1]) * (q[0] - P[0])
assert side(B) * side(D) > 0  # B and D on the same side of chord PA

# Solution 2 rows, as identities in t.
for t in range(-9, 10):
    assert 4 * ((t - 2) ** 2 + 1) == 4 * t * t - 16 * t + 20
    assert (t - 8) ** 2 + 16 == t * t - 16 * t + 80
assert near((p - 2) ** 2 + 1, 2 * r) and near((p - 8) ** 2 + 16, 8 * r)

# Traps.
assert (A[0] + B[0]) / 2 == 5 and near((OA + OB) / 2, choices[2]) and near(OB, choices[4])
assert near(math.dist((6.25, 0), A), math.dist((6.25, 0), B))
assert near(best((2, 3), (8, 3)), 5, 2e-4)  # a level AB: under the middle IS best
assert near(best((0.8, 0.6), (3.2, 2.4)), 2, 2e-4)  # but a tilted AB can do that too, so never say "only when level"
assert ang(A, (40, 0), B) < 6 and ang(A, (0.2, 0), B) < 2  # the two "tiny" views in `asked`

# Variant: poster from 4 to 9 above eye level.
assert near(best((0, 4), (0, 9)), 6, 2e-4)
assert near(math.dist((6, 6.5), (0, 4)), 6.5) and near(math.dist((6, 6.5), (0, 9)), 6.5)

print("P", p, "r", r, "C", C, "D", D, "theta", theta, "variant angle", ang((0, 4), (6, 0), (0, 9)))
f = HERE / "narration.json"
if f.exists():
    n = json.loads(f.read_text())
    lines = [l for sc in n["scenes"] for l in sc["lines"]]
    assert len(lines) <= 60
    print("lines", len(lines), "longest", max(map(len, lines)), "words", sum(len(l.split()) for l in lines))
print("ALL OK")
