"""Checks every number in narration.json / brief.md (bank answer, both solutions, traps, variant, figure coords)."""
import json, math
from pathlib import Path
from sympy import sqrt, Rational as R, simplify

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
r3 = sqrt(3)


def close(a, b, eps=1e-7):
    assert abs(a - b) < eps, (a, b)


def area(*p):
    return abs(sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(p, p[1:] + p[:1]))) / 2


def angle(p, v, q):
    a, b = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return math.degrees(math.acos((a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))


def rot(p, c, deg):
    t = math.radians(deg)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(t) - y * math.sin(t), c[1] + x * math.sin(t) + y * math.cos(t))


def build(apex, pb, pc):
    """Independent of both solutions: unit circle, AB = AC, apex angle at A; bisect P along the far arc until PB:PC fits."""
    A = (0.0, 1.0)
    B, C = (tuple(f(math.radians(a)) for f in (math.cos, math.sin)) for a in (90 + 2 * (90 - apex / 2), 90 - 2 * (90 - apex / 2)))
    # B and C sit symmetric about the vertical axis; the far arc runs from B through the bottom to C
    lo, hi = 270 - apex, 270 + apex
    for _ in range(200):
        mid = (lo + hi) / 2
        P = (math.cos(math.radians(mid)), math.sin(math.radians(mid)))
        if math.dist(P, B) / math.dist(P, C) < pb / pc:
            lo = mid
        else:
            hi = mid
    k = pb / math.dist(P, B)
    pts = [(x * k, y * k) for x, y in (A, B, C, P)]
    close(math.dist(pts[3], pts[2]), pc)
    close(angle(pts[1], pts[0], pts[2]), apex)
    close(math.dist(pts[0], pts[1]), math.dist(pts[0], pts[2]))
    return pts


# main question, purely numeric
A, B, C, P = build(60, 3, 5)
close(math.dist(B, C), 7)
close(area(A, B, P, C), 16 * math.sqrt(3))
close(angle(B, P, C), 120)

# solution 1
assert (R(3) + R(5, 2)) == R(11, 2) and (5 * r3 / 2) ** 2 == R(75, 4) and R(121, 4) + R(75, 4) == R(196, 4) == 49
top, bottom = r3 / 4 * 49, R(1, 2) * 3 * 5 * r3 / 2
assert bottom == 15 * r3 / 4 and simplify(top + bottom - 16 * r3) == 0
close(area(A, B, C), float(top)); close(area(B, P, C), float(bottom))
H = tuple(P[i] + (P[i] - B[i]) * 2.5 / 3 for i in (0, 1))
close(math.dist(C, H), 5 * math.sqrt(3) / 2); close(angle(B, H, C), 90, 1e-5); close(angle(H, P, C), 60)

# solution 2: spin ABP by 60 degrees about A
Q = rot(P, A, 60)
close(math.dist(rot(B, A, 60), C), 0); close(math.dist(C, Q), 3); close(angle(P, C, Q), 180, 1e-4)
for u, v in ((A, P), (A, Q), (P, Q)):
    close(math.dist(u, v), 8)
assert r3 / 4 * 64 == 16 * r3

# bank choices and trap sums
q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c5-064")
assert q["correct_index"] == 2 and q["choices"][2] == r"\(16\sqrt3\)"
assert simplify(top - bottom - 17 * r3 / 2) == 0                # A
assert top == 49 * r3 / 4                                       # B
assert simplify(top + 2 * bottom - 79 * r3 / 4) == 0            # D
assert 8 * (4 * r3) == 32 * r3                                  # E: base x height of the side-8 triangle, no 1/2

# variant: right angle at A, PB = 4, PC = 6
a, b, c, p = build(90, 4, 6)
close(area(a, b, p, c), 25)
z = rot(p, a, 90)
close(math.dist(rot(b, a, 90), c), 0); close(angle(p, c, z), 180, 1e-4); close(math.dist(p, z), 10)
close(math.dist(a, tuple((p[i] + z[i]) / 2 for i in (0, 1))), 5)
close(math.dist(b, c) ** 2, 52); close(area(a, b, c), 13); close(area(b, p, c), 12)

# brief coordinates (circle center at the origin)
def near(pt, x, y):
    close(pt[0], x, 1e-3); close(pt[1], y, 1e-3)
near(A, 0, 4.0415); near(B, -3.5, -2.0207); near(C, 3.5, -2.0207); near(P, -1.1429, -3.8765)
near(H, 0.8214, -5.4230); near(Q, 6.2857, -0.9073)
near(a, 0, 3.6056); near(b, -3.6056, 0); near(c, 3.6056, 0); near(p, -1.3868, -3.3282); near(z, 6.9338, 2.2188)

n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
print("all checks passed")
