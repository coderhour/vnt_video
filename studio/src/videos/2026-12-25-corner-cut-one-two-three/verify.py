"""Checks every number in narration.json / brief.md. `--figs` also prints the figure coordinates."""
import json, sys
from fractions import Fraction as Fr
from itertools import product
from math import cos, sin, radians, sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])

def solid(a, b, c):
    """volume, squared face area, squared distance from O to plane PQR, straight from coordinates."""
    P, Q, R = (Fr(a), 0, 0), (0, Fr(b), 0), (0, 0, Fr(c))
    n = cross(sub(Q, P), sub(R, P))
    return abs(dot(P, cross(Q, R))) / 6, dot(n, n) / 4, dot(n, P) ** 2 / dot(n, n)

def shoelace(p):
    return abs(sum(p[i][0]*p[(i+1) % 3][1] - p[(i+1) % 3][0]*p[i][1] for i in range(3))) / Fr(2)

def sides2(p):
    return sorted(dot(sub(p[i], p[j]), sub(p[i], p[j])) for i, j in ((0, 1), (1, 2), (0, 2)))

# main question
V, S2, d2 = solid(1, 2, 3)
assert V == 1 and S2 == Fr(7, 2) ** 2 and d2 == Fr(6, 7) ** 2
# brute force: nearest of many points on the triangle PQR
N = 400
best = min(sqrt((i/N)**2 + (2*j/N)**2 + (3*(N-i-j)/N)**2) for i in range(N+1) for j in range(N+1-i))
assert 0 <= best - 6/7 < 1e-4, best
# the foot is inside the removed face, so "the cut" and "the plane of the cut" agree; cube size never enters
H = tuple(Fr(36, 49) / k for k in (1, 2, 3))
assert sum(H[i] / (i + 1) for i in range(3)) == 1 and dot(H, H) == d2 and min(H) > 0

# solution 1
assert Fr(1, 3) * Fr(1*2, 2) * 3 == 1
grid = [(2, 0), (3, 2), (0, 3)]
assert sides2(grid) == [5, 10, 13] == sorted([1+4, 1+9, 4+9])
# laid flat: P, Q, R on the dots, foot = same weights as H, and the three slanted edges come out 1, 2, 3 long
flat = [(3, 2), (2, 0), (0, 3)]
foot = tuple(sum(w * p[i] for w, p in zip((Fr(36, 49), Fr(9, 49), Fr(4, 49)), flat)) for i in (0, 1))
assert foot == (Fr(18, 7), Fr(12, 7))
assert [dot(sub(p, foot), sub(p, foot)) + d2 for p in flat] == [1, 4, 9]
corners = [[(2, 0), (3, 0), (3, 2)], [(0, 0), (2, 0), (0, 3)], [(3, 2), (3, 3), (0, 3)]]
assert [shoelace(t) for t in corners] == [1, 3, Fr(3, 2)] and 9 - Fr(11, 2) == shoelace(grid) == Fr(7, 2)
assert 3 / Fr(7, 2) == Fr(6, 7)

# solution 2 (squares, to stay exact)
F = (Fr(4, 5), Fr(2, 5), 0)
P, Q, R = (1, 0, 0), (0, 2, 0), (0, 0, 3)
PQ, RF = sub(Q, P), sub(F, R)
assert dot(F, PQ) == 0 and F[0] + F[1] / 2 == 1 and dot(F, F) == Fr(4, 5)
assert dot(RF, RF) == Fr(4, 5) + 9 == Fr(49, 5)
assert dot(H, RF) == 0 and dot(H, PQ) == 0 and Fr(4, 5) * 9 / Fr(49, 5) == d2
assert dot(PQ, R) == 0  # PQ is square to OF and OR, so to the whole slice

# choices and traps
choices = [Fr(6, 7), Fr(7, 6), Fr(12, 7), Fr(11, 6), Fr(2)]
assert [c <= 1 for c in choices] == [True] + [False] * 4
assert choices[1] == Fr(7, 2) / 3 and choices[2] == 3 * Fr(1*2*3, 3) / Fr(7, 2)
assert choices[3] == 1 + Fr(1, 2) + Fr(1, 3) and choices[4] == Fr(1+2+3, 3)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-128': return o
            o = list(o.values())
        return next((r for x in o if isinstance(x, (dict, list)) for r in [find(x)] if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 0 and q['choices'][0] == r'\(\frac67\)'

# variant 3, 3, 6
V, S2, d2 = solid(3, 3, 6)
assert V == Fr(1, 3) * Fr(9, 2) * 6 == 9 and S2 == Fr(27, 2) ** 2 and d2 == 4
vgrid = [(0, 0), (6, 3), (3, 6)]
assert sides2(vgrid) == [18, 45, 45] and shoelace(vgrid) == 36 - 9 - 9 - Fr(9, 2) == Fr(27, 2)

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)

if '--figs' in sys.argv:
    a, e = radians(65), radians(28)
    proj = lambda p: (round(-p[0]*sin(a) + p[1]*cos(a), 3), round(-sin(e)*(p[0]*cos(a) + p[1]*sin(a)) + p[2]*cos(e), 3))
    pts = lambda p, q, r: dict(P=(p, 0, 0), Q=(0, q, 0), R=(0, 0, r))
    print('standing piece', {k: proj(v) for k, v in {**pts(1, 2, 3), 'F': F, 'H': H}.items()})
    print('variant piece ', {k: proj(v) for k, v in pts(3, 3, 6).items()}, 'H', proj((Fr(4, 3), Fr(4, 3), Fr(2, 3))))
    u = [(-24, 0), (21.6/2, -15.1/2), (0, 24)]  # bank svg: px per unit along each edge
    sv = lambda p: tuple(round(o + sum(float(c)*k[i] for c, k in zip(p, u)), 1) for i, o in enumerate((144, 45.4)))
    print('bank svg', {k: sv(v) for k, v in {**pts(1, 2, 3), 'H': H}.items()})
    print('slice', 'F', (round(sqrt(.8), 3), 0), 'R (0, 3)', 'H', (round(float(H[0])*sqrt(5)/2, 3), round(float(H[2]), 3)))
print('all checks pass:', len(lines), 'lines')
