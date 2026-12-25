"""Checks for 2026-12-25-circle-through-incenter (amc10_geometry c1-431)."""
import json, math, random
from pathlib import Path

S3 = math.sqrt(3)
near = lambda a, b, e=1e-9: abs(a - b) < e
dist = math.dist


def ang(p, q, r):
    """Angle pqr in degrees."""
    a, b = [p[i] - q[i] for i in (0, 1)], [r[i] - q[i] for i in (0, 1)]
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def circle(p, q, r):
    (ax, ay), (bx, by), (cx, cy) = p, q, r
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    a, b, c = ax**2 + ay**2, bx**2 + by**2, cx**2 + cy**2
    o = ((a * (by - cy) + b * (cy - ay) + c * (ay - by)) / d, (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / d)
    return o, dist(o, p)


def setup(A, B, bc):
    """Triangle with B(0,0), C(bc,0), angles A and B in degrees; I from side lengths, not from half angles."""
    C = 180 - A - B
    ab = bc * math.sin(math.radians(C)) / math.sin(math.radians(A))
    a = (ab * math.cos(math.radians(B)), ab * math.sin(math.radians(B)))
    b, c = (0.0, 0.0), (float(bc), 0.0)
    la, lb, lc = dist(b, c), dist(a, c), dist(a, b)
    t = la + lb + lc
    i = tuple((la * a[k] + lb * b[k] + lc * c[k]) / t for k in (0, 1))
    p, r = circle(b, i, c)
    return a, b, c, i, p, r


rnd = random.Random(1)
for A, bc, bic, center, want in [(60, 12, 120, 120, 4 * S3), (90, 10, 135, 90, 5 * math.sqrt(2))]:
    for _ in range(2000):
        a, b, c, i, p, r = setup(A, rnd.uniform(2, 178 - A), bc)
        assert near(ang(b, a, c), A, 1e-6)
        assert near(ang(b, i, c), bic, 1e-6) and near(ang(b, p, c), center, 1e-6) and near(r, want, 1e-6)
        assert p[1] < 0 < i[1]  # center is always on the other side of BC
        # isosceles copies; PBIC is convex with angle sum 360
        x, y = ang(p, b, i), ang(p, c, i)
        assert near(x, ang(p, i, b), 1e-5) and near(y, ang(p, i, c), 1e-5) and near(x + y, bic, 1e-5) and max(x, y) < 90

# bank answer: choice C
choices = [2 * S3, 3 * S3, 4 * S3, 6 * S3, 8 * S3]
assert [near(v, 12 / S3) for v in choices].index(True) == 2

# Solution 1: h = PM, r = 2h, 4h^2 = h^2 + 36
h = 2 * S3
assert near(4 * h * h, h * h + 36) and near(h * h, 12) and near(2 * h, 4 * S3)
P, P2, B, C = (6, -h), (6, h), (0, 0), (12, 0)  # flipped half: equilateral P P2 B
assert all(near(v, 60, 1e-6) for v in (ang(B, P, P2), ang(P, P2, B), ang(P2, B, P)))

# Solution 2: equilateral, side 12; Q = mirror image of I
a, b, c, i, p, r = setup(60, 60, 12)
assert near(a[1] ** 2, 108) and near(a[1], 6 * S3) and near(i[1], a[1] / 3) and near(i[1], 2 * S3)
q = (i[0], -i[1])
assert all(near(dist(q, z), 4 * S3) for z in (b, i, c)) and near(dist(p, q), 0)
assert near(ang(i, b, q), 60, 1e-6)

# traps: A = PM, B = 6 taken as the hypotenuse, D = 6 * root3 (= 12 sin 60), E = diameter
assert near(choices[0], 6 / S3) and near(choices[1] ** 2 + 3**2, 36) and near(choices[3], 12 * math.sin(math.pi / 3))
assert near(choices[4], 2 * choices[2])

# variant
assert near((5 * math.sqrt(2)) ** 2 * 2, 100)

# figures in brief.md
for name, A, Bq, bc in [("main", 60, 76, 12), ("equilateral", 60, 60, 12), ("variant", 90, 55, 10)]:
    a, b, c, i, p, r = setup(A, Bq, bc)
    print(name, "A", a, "I", i, "P", p, "r", r, "x,y", ang(p, b, i), ang(p, c, i))

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n.get("captions", {})) <= set(lines)
print(len(lines), "lines, longest", max(map(len, lines)), "| all checks pass")
