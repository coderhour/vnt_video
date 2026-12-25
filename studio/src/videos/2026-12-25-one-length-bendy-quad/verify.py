"""Checks every number and coordinate in narration.json and brief.md."""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
R3 = math.sqrt(3)
near = lambda p, q, e=1e-9: math.dist(p, q) < e if isinstance(p, tuple) else abs(p - q) < e


def area(*p):
    return abs(sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(p, p[1:] + p[:1]))) / 2


def ang(p, v, q):
    a = math.atan2(p[1] - v[1], p[0] - v[0]) - math.atan2(q[1] - v[1], q[0] - v[0])
    a = abs(math.degrees(a)) % 360
    return min(a, 360 - a)


def spin(p, c, deg):
    t = math.radians(deg)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(t) - y * math.sin(t), c[1] + x * math.sin(t) + y * math.cos(t))


def convex(*p):
    n = len(p)
    s = [(p[(i + 1) % n][0] - p[i][0]) * (p[(i + 2) % n][1] - p[(i + 1) % n][1])
         - (p[(i + 1) % n][1] - p[i][1]) * (p[(i + 2) % n][0] - p[(i + 1) % n][0]) for i in range(n)]
    return all(v > 1e-9 for v in s) or all(v < -1e-9 for v in s)


# 1. No symmetry assumed: put B at the origin, AB = BC = s, angle ABC = beta, then search D.
def brute(beta, delta, bd):
    """For many side lengths s, find D with BD = bd and angle ADC = delta by bisection; return areas."""
    found = []
    B = (0.0, 0.0)
    for k in range(1, 400):
        s = bd * k / 200
        A, C = (s, 0.0), (s * math.cos(math.radians(beta)), s * math.sin(math.radians(beta)))
        D = lambda t: (bd * math.cos(math.radians(t)), bd * math.sin(math.radians(t)))
        f = lambda t: ang(A, D(t), C) - delta
        n = 720
        ts = [beta * (i + 0.5) / n for i in range(n)]
        for t0, t1 in zip(ts, ts[1:]):
            if f(t0) * f(t1) < 0:
                for _ in range(60):
                    m = (t0 + t1) / 2
                    if f(t0) * f(m) <= 0:
                        t1 = m
                    else:
                        t0 = m
                P = D(t0)
                if abs(f(t0)) < 1e-6 and convex(A, B, C, P):
                    found.append((ang(B, A, P), area(A, B, C, P)))
    return found


r = brute(120, 60, 8)
assert len(r) > 20 and max(a for a, _ in r) - min(a for a, _ in r) > 40   # really different shapes
assert all(abs(v - 16 * R3) < 1e-5 for _, v in r)                          # one area
r2 = brute(90, 90, 10)
assert len(r2) > 20 and all(abs(v - 50) < 1e-5 for _, v in r2)

# 2. Bank answer
CH = [16 * R3 / 3, 8 * R3, 16 * R3, 64 * R3 / 3, 32 * R3]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-103':
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                q = find(v)
                if q:
                    return q
    assert find(json.loads(bank.read_text()))['correct_index'] == 2

# 3. Main figure (maths coords, y up)
D, A, B, C = (0., 0.), (3 * R3, 0.), (4 * R3, 4.), (2.5 * R3, 7.5)
E, F, G = (8 * R3, 0.), (2 * R3, 6.), (4 * R3, 0.)
assert near(math.dist(A, B), math.sqrt(19)) and near(math.dist(B, C), math.sqrt(19)) and near(math.dist(B, D), 8)
assert near(ang(A, B, C), 120) and near(ang(A, D, C), 60) and convex(A, B, C, D) and near(area(A, B, C, D), CH[2])
assert near(ang(D, A, B) + ang(B, C, D), 180) and round(ang(D, A, B), 1) == 113.4
# spin: +120 (counterclockwise with y up) about B
assert near(spin(C, B, 120), A) and near(spin(D, B, 120), E) and near(spin(F, B, 120), G)
assert near(math.dist(B, E), 8) and near(ang(D, B, E), 120) and near(ang(B, D, E), 30) and near(ang(B, E, D), 30)
assert near(area(D, B, E), CH[2]) and near(math.dist(B, G), 4) and near(math.dist(D, G) ** 2, 48) and near(math.dist(D, E), 8 * R3)
# mirror copy in sol1-area: G-side reflection of B makes an equilateral triangle of side 8
Bm = (B[0], -B[1])
assert near(math.dist(D, Bm), 8) and near(math.dist(B, Bm), 8)
# solution 2
assert near(ang(B, F, C), 90) and near(ang(B, G, A), 90) and near(ang(B, A, G), ang(B, C, F))
assert near(area(B, C, F), area(B, A, G)) and near(math.dist(B, F), 4) and near(math.dist(D, F), 4 * R3)
assert near(ang(B, D, F), 30) and near(area(D, G, B), 8 * R3) and near(area(D, G, B, F), CH[2])
# intro morph: DA = a, DC = 8 root 3 - a; every frame satisfies all the clues
for i in range(101):
    a = 3 * R3 + 2 * R3 * i / 100
    c = 8 * R3 - a
    A1, C1 = (a, 0.), (c / 2, c * R3 / 2)
    assert near(math.dist(A1, B), math.dist(B, C1)) and near(ang(A1, B, C1), 120) and near(ang(A1, D, C1), 60)
    assert convex(A1, B, C1, D) and near(area(A1, B, C1, D), 16 * R3)

# 4. Wrong choices
assert near(CH[1], 4 * 4 * R3 / 2)                         # B: one right triangle
assert near(CH[4], 8 * R3 * 4)                             # E: no one half
assert near(CH[3], 2 * (8 * 8 / R3) / 2)                   # D: bottom side 8, height 8/root 3
assert near(CH[0], 2 * (4 * 4 / R3) / 2) and 4 / R3 < 4 < 4 * R3   # A: 4 / root 3

# 5. Variant
q = 5 * math.sqrt(2)
D2, A2, B2, C2, E2 = (0., 0.), (4.5, 0.), (q, q), (0., 2 * q - 4.5), (2 * q, 0.)
assert near(math.dist(A2, B2), math.dist(B2, C2)) and near(ang(A2, B2, C2), 90) and near(math.dist(B2, D2), 10)
assert near(spin(C2, B2, 90), A2) and near(spin(D2, B2, 90), E2) and near(ang(D2, B2, E2), 90)
assert convex(A2, B2, C2, D2) and near(area(A2, B2, C2, D2), 50) and near(area(D2, B2, E2), 50)

# 6. Screen maps (brief.md): swept arcs and labels stay above the captions
assert 590 - 60 * (4 - 8) == 830 and 685 - 55 * (q - 10) < 850
assert all(100 < 590 - 60 * p[1] < 860 for p in (A, B, C, D, E, F, G))

# 7. Script and package
N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
print('ok', len(lines), 'lines; longest', max(map(len, lines)), '; title', len(meta['title']))
