"""Checks for amc_practice_amc10_geometry_template:c5-063 (answer 24) and its variant (radius 10)."""
import json, math, random
from pathlib import Path


def pt(deg, r=1.0, o=(0.0, 0.0)):
    """Maths coordinates, y up."""
    return o[0] + r * math.cos(math.radians(deg)), o[1] + r * math.sin(math.radians(deg))


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def dot(p, q, r, s):
    """(q - p) . (s - r)"""
    return (q[0] - p[0]) * (s[0] - r[0]) + (q[1] - p[1]) * (s[1] - r[1])


def meet(a, c, b, d):
    ux, uy, vx, vy = c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]
    t = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / (ux * vy - uy * vx)
    return a[0] + t * ux, a[1] + t * uy


def near(x, y, eps=1e-6):
    return abs(x - y) < eps


# --- blind numeric check, no arc theorem: put perpendicular chords through a random point P,
# move P until CD = 10, and read AB.
def chords(px, py, th, r):
    def ends(t):
        ux, uy = math.cos(t), math.sin(t)
        b = px * ux + py * uy
        s = math.sqrt(b * b - (px * px + py * py - r * r))
        return (px + (-b + s) * ux, py + (-b + s) * uy), (px + (-b - s) * ux, py + (-b - s) * uy)
    c, a = ends(th)
    d, b = ends(th + math.pi / 2)
    return a, b, c, d


random.seed(1)
hits = 0
for _ in range(500):
    th, phi = random.uniform(0, 2 * math.pi), random.uniform(0, 2 * math.pi)

    def cd(rho):
        a, b, c, d = chords(rho * math.cos(phi), rho * math.sin(phi), th, 13)
        return dist(c, d), dist(a, b)
    s = [i * 12.99 / 400 for i in range(401)]
    for lo, hi in zip(s, s[1:]):
        if (cd(lo)[0] - 10) * (cd(hi)[0] - 10) < 0:
            up = cd(hi)[0] > 10
            for _ in range(60):
                m = (lo + hi) / 2
                if (cd(m)[0] > 10) == up:
                    hi = m
                else:
                    lo = m
            assert near(cd(lo)[1], 24)
            hits += 1
assert hits > 50, hits

# --- choices and traps
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
choices = [math.sqrt(69), 12, 24, 26, 2 * math.sqrt(194)]
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-063" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "24" in q["choices"][2]
assert 26**2 - 10**2 == 676 - 100 == 576 == 24**2
assert near(choices[0], math.sqrt(13**2 - 10**2))          # radius as the long side
assert 5**2 + 12**2 == 13**2 and 2 * 12 == 24              # half-size triangle
assert 676 + 100 == 776 and near(choices[4], math.sqrt(776))
assert round(choices[4]) == 28 and choices[4] > 26

# --- the main figure (maths angles, R = 320 px, O = (500, 455) on screen)
half_ab, half_cd = math.degrees(math.asin(12 / 13)), math.degrees(math.asin(5 / 13))
assert near(half_ab + half_cd, 90)
aA, aD = 200.0, 120.0
aB, aC, aE = aA + 2 * half_ab, aD - 2 * half_cd, 20.0
A, B, C, D, E = (pt(x, 13) for x in (aA, aB, aC, aD, aE))
O, P = (0.0, 0.0), meet(A, C, B, D)
assert near(dist(A, B), 24) and near(dist(C, D), 10) and near(dot(A, C, B, D), 0)
assert all(near(dist(X, O), 13) for X in (A, B, C, D, E))


def ang(p, v, q):
    return math.degrees(math.acos(dot(v, p, v, q) / dist(v, p) / dist(v, q)))


# solution 1: angles in triangle APD are half of the arcs
assert near(ang(D, P, A), 90) and near(ang(D, A, C), half_cd) and near(ang(A, D, B), half_ab)
# slide: rotating C, D clockwise by `turn` sends C to B and D to E, the far end of A's diameter
turn = (aC - aB) % 360
assert near(dist(pt(aC - turn, 13), B), 0) and near(dist(pt(aD - turn, 13), E), 0)
assert near(dist(A, E), 26) and near(ang(A, B, E), 90) and near(dist(B, E), 10)
# solution 2: CE || BD, and the mirror line through O perpendicular to both swaps C-E and D-B
assert near(ang(A, C, E), 90)
assert near((E[0] - C[0]) * (D[1] - B[1]) - (E[1] - C[1]) * (D[0] - B[0]), 0)
ax = (aC + aE) / 2
m = pt(ax)
assert near(dot(O, m, B, D), 0) and near(dot(O, m, C, E), 0)
assert near(dist(pt(2 * ax - aC, 13), E), 0) and near(dist(pt(2 * ax - aD, 13), B), 0)
# not misleading: four clearly different sides, AB visibly misses O, diagonals differ
sides = sorted([dist(A, B), dist(B, C), dist(C, D), dist(D, A)])
assert min(y - x for x, y in zip(sides, sides[1:])) > 1
M = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
assert near(dist(M, O), 5)


def px(p, k, ox=500, oy=455):
    return round(ox + p[0] * k, 1), round(oy - p[1] * k, 1)


print("main, R=320:", {n: px(v, 320 / 13) for n, v in dict(A=A, B=B, C=C, D=D, E=E, P=P, O=O, M=M).items()})
mm = [pt(ax, 13), pt(ax + 180, 13)]
print("angles A200 B%.2f C%.2f D120 E20, clockwise slide %.2f, fold axis %.2f" % (aB, aC, turn, ax), [px(v, 320 / 13) for v in mm])

# --- variant: AB = 16, CD = 12, radius 10
assert 16**2 + 12**2 == 256 + 144 == 400 == 20**2
h1, h2 = (math.degrees(math.asin(x)) for x in (.8, .6))
vA, vD = 200.0, 118.0
vB, vC = vA + 2 * h1, vD - 2 * h2
a, b, c, d = (pt(x, 10) for x in (vA, vB, vC, vD))
assert near(dist(a, b), 16) and near(dist(c, d), 12) and near(dot(a, c, b, d), 0)
assert dist(b, c) - dist(d, a) > 1 and dist(b, c) < 16 and dist(d, a) > 12
print("variant angles A200 B%.2f C%.2f D118, slide %.2f:" % (vB, vC, (vC - vB) % 360),
      {n: px(v, 32) for n, v in dict(A=a, B=b, C=c, D=d, E=pt(20, 10), P=meet(a, c, b, d)).items()})
assert near(dist(pt(vD - (vC - vB) % 360, 10), pt(20, 10)), 0)

# --- script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(n["captions"].get(l, l)) <= 105 for l in lines)
print("all checks pass:", len(lines), "lines")
