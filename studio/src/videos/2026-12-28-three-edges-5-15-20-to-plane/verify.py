"""Checks every number in narration.json / brief.md. `--figs` also prints the figure coordinates."""
import json, re, sys
from fractions import Fraction as Fr
from math import cos, sin, radians, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])

def solid(a, b, c):
    """volume, squared slanted-face area, squared distance from P to plane ABC, straight from coordinates."""
    A, B, C = (Fr(a), 0, 0), (0, Fr(b), 0), (0, 0, Fr(c))
    n = cross(sub(B, A), sub(C, A))
    return abs(dot(A, cross(B, C))) / 6, dot(n, n) / 4, dot(n, A) ** 2 / dot(n, n)

def nearest(a, b, c, N=400):
    """brute force: nearest of many points on the triangle ABC."""
    return min(sqrt((a*i/N)**2 + (b*j/N)**2 + (c*(N-i-j)/N)**2) for i in range(N+1) for j in range(N+1-i))

def shoelace(p):
    return abs(sum(p[i][0]*p[(i+1) % 3][1] - p[(i+1) % 3][0]*p[i][1] for i in range(3))) / Fr(2)

# main question
ans = Fr(60, 13)
assert solid(5, 15, 20)[2] == ans ** 2
assert 0 <= nearest(5, 15, 20) - float(ans) < 1e-3

# solution 1, every length divided by 5
assert (Fr(5, 5), Fr(15, 5), Fr(20, 5)) == (1, 3, 4)
V, S2, d2 = solid(1, 3, 4)
assert Fr(1*3, 2) == Fr(3, 2) and Fr(3, 2) * 4 == 6 and Fr(1, 3) * 6 == 2 == V
gA, gB, gC = (3, 0), (0, 1), (4, 4)
d = lambda p, q: dot(sub(p, q), sub(p, q))
assert (sub(gB, gA), sub(gC, gA), sub(gC, gB)) == ((-3, 1), (1, 4), (4, 3))
assert (d(gA, gB), d(gA, gC), d(gB, gC)) == (1+9, 1+16, 9+16) == (10, 17, 25)
corners = [[(0, 0), (3, 0), (0, 1)], [(3, 0), (4, 0), (4, 4)], [(0, 1), (0, 4), (4, 4)]]
assert [shoelace(t) for t in corners] == [Fr(3, 2), 2, 6] and Fr(3, 2) + 2 + 6 == Fr(19, 2)
area = 16 - Fr(19, 2)
assert area == shoelace([gA, gB, gC]) == Fr(13, 2) and area ** 2 == S2
h = 6 / area
assert h == Fr(12, 13) and h ** 2 == d2 and Fr(1, 3) * area * h == 2 and 5 * h == ans
# laid flat, P above the foot: the foot is inside the triangle and the slanted edges come out 1, 3, 4 long
w = (Fr(144, 169), Fr(16, 169), Fr(9, 169))
foot = tuple(sum(k * p[i] for k, p in zip(w, (gA, gB, gC))) for i in (0, 1))
assert sum(w) == 1 and foot == (Fr(36, 13), Fr(4, 13))
assert [d(p, foot) + d2 for p in (gA, gB, gC)] == [1, 9, 16]
# clockwise seen from P's side, as in space with PA, PB, PC right-handed: a true turn, not a mirror image
u, v = sub(gB, gA), sub(gC, gA)
assert u[0]*v[1] - u[1]*v[0] < 0

# solution 2, real lengths; floor coordinates (along PB, along PC, up PA)
P, A, B, C = (0, 0, 0), (0, 0, 5), (15, 0, 0), (0, 20, 0)
F = (Fr(48, 5), Fr(36, 5), 0)
H = tuple(a + Fr(25, 169) * (f - a) for a, f in zip(A, F))
assert 15**2 + 20**2 == 25**2 and 15 * 20 == 300 and 300 // 25 == 12
assert dot(F, sub(C, B)) == 0 and dot(F, F) == 12**2 and F == tuple(b + Fr(9, 25) * (c - b) for b, c in zip(B, C))
assert 5**2 + 12**2 == 13**2 == dot(sub(F, A), sub(F, A)) and Fr(5 * 12, 13) == ans
assert dot(H, H) == ans ** 2 and dot(H, sub(F, A)) == 0 == dot(H, sub(C, B))
assert dot(sub(C, B), A) == 0 == dot(sub(C, B), F)  # BC is square to PA and PF, so to the whole slice

# choices and traps
choices = [Fr(60, n) for n in (19, 17, 13, 11, 7)]
assert [c <= 5 for c in choices] == [True, True, True, False, False]
assert choices[0] == 5 * 6 / (Fr(1*3, 2) + Fr(1*4, 2) + Fr(3*4, 2))  # the other three faces
assert choices[1] == Fr(5 * 12, 5 + 12) and choices[4] == Fr(5 * 12, 12 - 5)
assert choices[2] == ans and choices[3] == 5 * 6 / Fr(11, 2) and Fr(11, 2) == area - 1
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-025': return o
            o = list(o.values())
        return next((r for x in o if isinstance(x, (dict, list)) for r in [find(x)] if r), None)
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 2
    assert [Fr(*map(int, re.findall(r'\d+', c))) for c in q['choices']] == choices

# variant 18, 30, 40
var = Fr(72, 5)
assert 30**2 + 40**2 == 50**2 and Fr(30 * 40, 50) == 24 and 18**2 + 24**2 == 30**2
assert 18 * 24 == 432 and Fr(432, 30) == var <= 18 and solid(18, 30, 40)[2] == var ** 2
assert 0 <= nearest(18, 30, 40) - float(var) < 1e-3

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
long = [c for c in (n['captions'].get(l, l) for l in lines) if len(c) > 100]
assert not long, long

if '--figs' in sys.argv:
    a, e = radians(65), radians(28)
    proj = lambda p: (round(-p[0]*sin(a) + p[1]*cos(a), 3), round(-sin(e)*(p[0]*cos(a) + p[1]*sin(a)) + p[2]*cos(e), 3))
    print('piece on PAB (1, 3, 4)', {k: proj(p) for k, p in dict(A=(1, 0, 0), B=(0, 3, 0), C=(0, 0, 4)).items()})
    print('piece on PBC (5, 15, 20)', {k: proj(p) for k, p in dict(A=A, B=B, C=C, F=F, H=H).items()})
    vF = (Fr(96, 5), Fr(72, 5), 0)
    assert dot(vF, vF) == 24**2 and dot(vF, (-30, 40, 0)) == 0
    print('variant on 30, 40', {k: proj(p) for k, p in {'18': (0, 0, 18), '30': (30, 0, 0), '40': (0, 40, 0), 'F': vF}.items()})
    t = Fr(25, 169)
    print('slice P (0,0) F (12,0) A (0,5) H', (round(float(12*t), 3), round(float(5*(1-t)), 3)))
print('all checks pass:', len(lines), 'lines')
