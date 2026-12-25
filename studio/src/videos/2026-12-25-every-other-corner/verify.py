"""Checks every number in the video. Run from anywhere: python3 verify.py (prints figure coordinates)."""
import json, random
from math import acos, degrees, dist, isclose, sqrt
from pathlib import Path

r5 = sqrt(5)
near = lambda a, b: isclose(a, b, abs_tol=1e-9)
add = lambda *p: tuple(map(sum, zip(*p)))
neg = lambda p: (-p[0], -p[1])
sub = lambda a, b: add(a, neg(b))
cross = lambda u, v: u[0] * v[1] - u[1] * v[0]


def area(p):
    return abs(sum(cross(a, b) for a, b in zip(p, p[1:] + p[:1]))) / 2


def heron(a, b, c):
    s = (a + b + c) / 2
    return sqrt(s * (s - a) * (s - b) * (s - c))


def convex(p):
    n = len(p)
    return all(cross(sub(p[(i + 1) % n], p[i]), sub(p[(i + 2) % n], p[(i + 1) % n])) > 1e-9 for i in range(n))


def angles(p):
    out = []
    for i, q in enumerate(p):
        u, v = sub(p[i - 1], q), sub(p[(i + 1) % len(p)], q)
        out.append(round(degrees(acos((u[0] * v[0] + u[1] * v[1]) / dist(p[i - 1], q) / dist(p[(i + 1) % len(p)], q))), 1))
    return out


# Blind check: random centre O, D/E/F-type corners are reflections through O. Whenever the hexagon is convex, area is fixed.
random.seed(1)
A, C, E = (0, 0), (8, 0), (2, 3 * r5)
assert near(dist(A, C), 8) and near(dist(A, E), 7) and near(dist(C, E), 9)
found = 0
while found < 2000:
    two_o = (random.uniform(-5, 20), random.uniform(-5, 20))
    H = [A, sub(two_o, E), C, sub(two_o, A), E, sub(two_o, C)]
    if not convex(H):
        continue
    found += 1
    a, b, c, d, e, f = H
    for (p, q), (r, s) in [((a, b), (e, d)), ((b, c), (f, e)), ((c, d), (a, f))]:
        assert near(dist(p, q), dist(r, s)) and near(cross(sub(q, p), sub(s, r)), 0)
    assert near(area(H), 24 * r5)
    P = sub(add(a, c), b)                       # solution 1: B turned about the middle of AC
    assert near(dist(P, sub(add(c, e), d)), 0) and near(dist(P, sub(add(e, a), f)), 0)
    assert all(cross(sub(q, p), sub(P, p)) > 0 for p, q in [(a, c), (c, e), (e, a)])   # P inside
    assert near(area([a, b, c]) + area([c, d, e]) + area([e, f, a]), area([a, c, e]))
    assert near(d[1], f[1]) and near(d[0] - f[0], 8)     # solution 2: FD parallel to AC, length 8
    h, k = d[1], -b[1]
    assert near(h + k, 3 * r5) and near(8 * (h + k), area(H))

# Spoken numbers
assert 7 + 8 + 9 == 24 and [12 - s for s in (7, 8, 9)] == [5, 4, 3] and 12 * 5 * 4 * 3 == 720 == 144 * 5
assert near(heron(7, 8, 9), 12 * r5)
x = 2
assert 49 - x * x == 81 - (8 - x) ** 2 == 45 and 16 * x == 49 - 81 + 64 and near(sqrt(45), 3 * r5)
# Traps, in units of root 5: triangle 12, flaps 12
assert (12, 12 + 6, 12 + 12, 12 + 2 * 12, 12 + 3 * 12) == (12, 18, 24, 36, 48)

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-127' and 'choices' in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(24\sqrt5\)'

# Variant: BDF = 13, 14, 15
vB, vD, vF, vP = (0, 0), (14, 0), (5, 12), (6, 3.5)
V = [sub(add(vF, vB), vP), vB, sub(add(vB, vD), vP), vD, sub(add(vD, vF), vP), vF]   # A..F
assert convex(V) and near(area(V), 168)
assert (dist(vB, vD), dist(vB, vF), dist(vD, vF)) == (14, 13, 15)
assert [21 - s for s in (13, 14, 15)] == [8, 7, 6] and 21 * 8 * 7 * 6 == 7056 == 84 ** 2 and 2 * 84 == 168

# Figures used in the brief (y down)
M = [A, (5.2, 5.2 - 3 * r5), C, (7.2, 5.2), E, (-0.8, 5.2)]
assert convex(M) and near(area(M), 24 * r5)
mP = sub(add(A, C), M[1])
def show(name, pts, x0, y0, s):
    print(name, {k: (round(x0 + s * p[0], 1), round(y0 - s * p[1], 1)) for k, p in pts.items()})
show('MAIN', dict(zip('ABCDEF', M), P=mP, O=(3.6, 2.6), foot=(2, 0), G=(2, 5.2), midAC=(4, 0), midCE=(5, 1.5 * r5), midEA=(1, 1.5 * r5)), 240, 672, 76)
show('VARIANT', dict(zip('ABCDEF', V), P=vP, midBD=(7, 0), midDF=(9.5, 6), midFB=(2.5, 6)), 200, 660, 40)
print('main sides', [round(dist(p, q), 2) for p, q in zip(M, M[1:] + M[:1])], 'angles', angles(M))
print('variant sides', [round(dist(p, q), 2) for p, q in zip(V, V[1:] + V[:1])], 'angles', angles(V))

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print(len(lines), 'lines, all checks passed')
