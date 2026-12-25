"""Checks for 2026-12-24-three-semicircles-triangle (amc_practice_amc10_geometry_template:c2-057).

Maths units, y up: B(0,0), C(4,0), A(2,2*sqrt3). Midpoints M (BC), N (CA), P (AB). Works from any directory.
"""
import json
from math import acos, dist, isclose, pi, sqrt
from pathlib import Path

r3 = sqrt(3)
A, B, C = (2, 2 * r3), (0, 0), (4, 0)
M, N, P = (2, 0), (3, r3), (1, r3)
CHOICES = [2*pi - 3*r3, pi - r3, 2*pi - 2*r3, 2*pi - r3, 2*pi + r3]
ANS = CHOICES[2]


def side(p, q, x):
    return (q[0]-p[0]) * (x[1]-p[1]) - (q[1]-p[1]) * (x[0]-p[0])


def inside(tri, x):
    s = [side(tri[i], tri[(i+1) % 3], x) for i in range(3)]
    return all(v >= -1e-12 for v in s) or all(v <= 1e-12 for v in s)


def semi(p, q, apex, x):
    """x is in the half disk with diameter pq on apex's side."""
    c = ((p[0]+q[0])/2, (p[1]+q[1])/2)
    return dist(c, x) <= dist(p, q)/2 and side(p, q, x) * side(p, q, apex) >= 0


# 1. brute force: midpoint grid over the literal question; the decomposition is checked at every grid point
n, h = 0, 0.004
for i in range(-50, 1050):
    for j in range(-100, 900):
        x = ((i+.5)*h, (j+.5)*h)
        hit = semi(B, C, A, x) and semi(C, A, B, x) and semi(A, B, C, x)
        n += hit
        if hit:
            assert inside((A, B, C), x)
        if inside((M, N, P), x):
            assert hit                              # the whole middle triangle is in
        for corner, a, b, far in ((A, N, P, M), (B, M, P, N), (C, M, N, P)):
            if inside((corner, a, b), x):
                assert hit == (dist(far, x) <= 2)   # only the far center's arc cuts a corner
area = n * h * h
assert abs(area - ANS) < 0.01, area
assert min(range(5), key=lambda k: abs(CHOICES[k] - area)) == 2
for name in ('amc_practice_amc10_geometry_template',):
    bank = Path('/home/brad/code/vnt/priv/quiz_banks') / f'{name}.json'
    if bank.exists():
        def find(o):
            kids = o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()
            return o if isinstance(o, dict) and o.get('id') == 'c2-057' else next(filter(None, map(find, kids)), None)
        assert find(json.loads(bank.read_text()))['correct_index'] == 2

# 2. facts used in the solutions
for p, q in ((M, N), (N, P), (P, M)):
    assert isclose(dist(p, q), 2)
u, v = (N[0]-M[0], N[1]-M[1]), (P[0]-M[0], P[1]-M[1])
assert isclose(acos((u[0]*v[0] + u[1]*v[1]) / 4), pi/3)
tri, sector = r3, 4*pi/6
assert isclose(sector, 2*pi/3)
assert isclose(tri + 3*(sector - tri), ANS) and isclose(3*sector - 2*tri, ANS)

# 3. the guess: less than half of the big triangle (4 root 3)
assert ANS < 3 < 2*r3 < 3.5

# 4. wrong choices
assert isclose(CHOICES[0], 3*(sector - tri))
assert isclose(CHOICES[3], 3*sector - tri)
assert isclose(CHOICES[4], 3*sector + tri)
s1, t1 = pi*2/6, r3/4*2                              # forgot to square the 2
assert isclose(CHOICES[1], 3*s1 - 2*t1) and isclose(CHOICES[1], t1 + 3*(s1 - t1))
assert CHOICES[0] < tri and CHOICES[1] < tri and CHOICES[4] > 4*r3

# 5. variant: three circles of radius 6 through each other's centers
X, Y, Z = (0, 0), (6, 0), (3, 3*r3)
assert isclose(dist(X, Z), 6) and isclose(dist(Y, Z), 6)
k = sum(all(dist(c, ((i+.5)*.01, (j+.5)*.01)) <= 6 for c in (X, Y, Z)) for i in range(-100, 700) for j in range(-150, 700))
var = 18*pi - 18*r3
assert abs(k * 1e-4 - var) < 0.02, k * 1e-4
assert isclose(var, 3*(36*pi/6) - 2*(6*3*r3/2)) and isclose(var, 9*ANS)

# 6. script limits
nar = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)
assert [l for l in lines if 'Vantee' in l] == ["Hi, I'm Vantee."]
print('all checks pass:', 'area', round(area, 4), '| C', round(ANS, 4), '| variant', round(var, 4), '| lines', len(lines))
