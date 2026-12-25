"""Exact checks for every number in the script. Coordinates: A origin, B on the y-axis, C on the x-axis."""
import json, math
from fractions import Fraction as Fr
from pathlib import Path

here = Path(__file__).resolve().parent


def area(P, Q, R):
    return abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / Fr(2)


def cut(P, Q, t):
    return (P[0]+(Q[0]-P[0])*t, P[1]+(Q[1]-P[1])*t)


def foot_by_angle(V, P, Q):
    """Theorem-free: walk along the unit-vector bisector from V until it hits line PQ (floats)."""
    u = [(P[i]-V[i])/math.dist(V, P) + (Q[i]-V[i])/math.dist(V, Q) for i in (0, 1)]
    ex, ey = Q[0]-P[0], Q[1]-P[1]
    s = ((P[0]-V[0])*ey - (P[1]-V[1])*ex) / (u[0]*ey - u[1]*ex)
    return (V[0]+s*u[0], V[1]+s*u[1])


def solve(c, b, a):
    assert a*a == b*b + c*c
    A, B, C = (Fr(0), Fr(0)), (Fr(0), Fr(c)), (Fr(b), Fr(0))
    D, E, F = cut(B, C, Fr(c, b+c)), cut(A, C, Fr(c, c+a)), cut(A, B, Fr(b, a+b))
    fl = lambda P: (float(P[0]), float(P[1]))
    for got, tri in ((D, (A, B, C)), (E, (B, A, C)), (F, (C, A, B))):
        assert math.dist(fl(got), foot_by_angle(*map(fl, tri))) < 1e-12
    whole = area(A, B, C)
    kA, kB, kC, inner = area(A, F, E), area(B, D, F), area(C, D, E), area(D, E, F)
    assert inner == whole - kA - kB - kC
    h = D[0]
    assert h == D[1] and Fr(b+c, 2)*h == whole
    quad = (F[1]+E[0])*h/2
    assert quad == area(A, F, D) + area(A, D, E) and quad - kA == inner
    for P, (Q, R) in ((D, (B, C)), (E, (A, C)), (F, (A, B))):  # hook: no midpoints
        assert P != cut(Q, R, Fr(1, 2))
    return dict(A=A, B=B, C=C, D=D, E=E, F=F, whole=whole, kA=kA, kB=kB, kC=kC, inner=inner, h=h, quad=quad)


m = solve(5, 12, 13)
S17 = lambda n: Fr(n, 17)
assert (m['whole'], m['kA'], m['kB'], m['kC'], m['inner']) == (30, 4, S17(78), S17(260), S17(104))
assert (m['F'][1], m['E'][0], m['h'], m['quad']) == (Fr(12, 5), Fr(10, 3), S17(60), S17(172))
assert m['F'][1] + m['E'][0] == Fr(86, 15)
assert area(m['A'], m['B'], m['D']) == S17(150) == Fr(5, 17)*30 and Fr(13, 25)*S17(150) == S17(78)
assert area(m['A'], m['C'], m['D']) == S17(360) == Fr(12, 17)*30 and Fr(13, 18)*S17(360) == S17(260)
assert 510 == 30*17 and 68 == 4*17 and 510-68-78-260 == 104
# choices, in bank order: right, midpoints, forgot corner A, forgot corner B, forgot corner C
stories = [m['inner'], m['whole']/4, m['inner']+m['kA'], m['inner']+m['kB'], m['inner']+m['kC']]
assert stories == [S17(104), Fr(15, 2), S17(172), S17(182), S17(364)]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-136':
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 0
    assert q['choices'] == ['\\(\\frac{%d}{%d}\\)' % (s.numerator, s.denominator) for s in stories]

v = solve(3, 4, 5)
assert (v['whole'], v['F'][1], v['E'][0], v['kA'], v['h'], v['quad'], v['inner']) == \
    (6, Fr(4, 3), Fr(3, 2), 1, Fr(12, 7), Fr(17, 7), Fr(10, 7))
assert v['F'][1] + v['E'][0] == Fr(17, 6)

n = here / 'narration.json'
if n.exists():
    lines = [l for s in json.loads(n.read_text())['scenes'] for l in s['lines']]
    assert len(lines) <= 60 and max(map(len, lines)) <= 110, (len(lines), max(lines, key=len))
    print(len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')

if __name__ == '__main__':
    I = (Fr(2), Fr(2)); alt = (Fr(300, 169), Fr(720, 169))
    pts = {k: m[k] for k in 'ABCDEF'} | {'I': I, 'alt': alt, 'midBC': (6, Fr(5, 2)), 'midAC': (6, 0), 'midAB': (0, Fr(5, 2))}
    for name, (ox, oy, k) in {'wide': (180, 800, 130), 'P': (110, 640, 70), 'Z': (160, 800, 140)}.items():
        print(name, {p: (round(float(ox+k*x)), round(float(oy-k*y))) for p, (x, y) in pts.items()})
    print('variant P', {p: (round(float(130+190*v[p][0])), round(float(740-190*v[p][1]))) for p in 'ABCDEF'})
    print('all checks pass: answer 104/17 (A), variant 10/7')
