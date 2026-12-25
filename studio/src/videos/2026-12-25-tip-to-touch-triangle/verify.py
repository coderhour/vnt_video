"""Triangle from the tip of two outer tangent lines to their touching points on the big circle. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
R3 = sp.sqrt(3)
eq = lambda a, b: sp.simplify(a - b) == 0


def dist(a, b):
    return sp.sqrt((a[0]-b[0])**2 + (a[1]-b[1])**2)


def area(a, b, c):
    return sp.Abs((b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1]))/2


def solve(r, R, d):
    """Independent of the script: centers (0,0), (d,0); line n.x = k with n a unit vector, tangent to both on one side."""
    c, s, k = sp.symbols('c s k', real=True)
    out = []
    # signed distances from the line are r and R: k = r, k - c*d = R
    for sol in sp.solve([k - r, k - c*d - R, c**2 + s**2 - 1], [c, s, k], dict=True):
        out.append((sol[c], sol[s], sol[k]))
    assert len(out) == 2
    (c1, s1, k1), (c2, s2, k2) = out
    M = sp.Matrix([[c1, s1], [c2, s2]])
    P = tuple(M.solve(sp.Matrix([k1, k2])))
    T, U = [(d + R*cc, R*ss) for cc, ss, _ in out]
    return P, T, U, (0, 0), (d, 0)


P, T, U, C, O = solve(2, 7, 10)
A = area(P, T, U)
assert eq(A, 147*R3/4)
assert dist(P, C) == 4 and dist(P, O) == 14
assert eq(dist(P, T)**2, 147) and eq(dist(P, U)**2, 147) and eq(dist(T, U)**2, 147)

# Purely numeric check: scan slopes for the line tangent to both circles, no formula
import math
def gap(t):  # line through (-4+x0) unknown: use tangent at angle t on the big circle, distance of small center minus 2
    tx, ty = 10 + 7*math.cos(t), 7*math.sin(t)
    return (tx*math.cos(t) + ty*math.sin(t)) - 2
lo, hi = math.pi/2, math.pi
for _ in range(80):
    m = (lo+hi)/2
    lo, hi = (m, hi) if gap(m) > 0 else (lo, m)
tx, ty = 10 + 7*math.cos(lo), 7*math.sin(lo)
px = tx + ty*math.tan(lo)          # the tangent line meets the center line y = 0
assert abs(px + 4) < 1e-9 and abs((tx-px)*ty - float(147*R3/4)) < 1e-9

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    data = json.loads(bank.read_text())
    q = next(q for q in (data['questions'] if isinstance(data, dict) else data) if q.get('id') == 'c1-202')
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{147\sqrt{3}}{4}\)'

# Brief coordinates (tip at the origin)
sh = lambda p: (p[0] - P[0], p[1] - P[1])
top = max((T, U), key=lambda p: p[1])
o, p0 = (14, 0), (0, 0)
t, u, m = (sp.Rational(21, 2), 7*R3/2), (sp.Rational(21, 2), -7*R3/2), (7, 0)
assert all(eq(a, b) for a, b in zip(sh(top), t))
flip = (7, 7*R3)                                   # big center over the tangent line
assert eq(dist(flip, o), 14) and eq(dist(flip, p0), 14) and eq((flip[0]+o[0])/2, t[0]) and eq((flip[1]+o[1])/2, t[1])
t1 = (3, R3)                                       # small circle's touching point
assert eq(dist(t1, (4, 0)), 2) and eq(t1[1]/t1[0], t[1]/t[0])

# Solution 2
z = (sp.Rational(23, 2), 5*R3/2)                   # slid line meets the big radius
assert dist(z, o) == 5 and dist(z, t) == 2 and dist((4, 0), o) == 10
assert eq((z[0]-4)*(z[0]-14) + z[1]**2, 0)         # right angle at z
assert eq(z[1]/(z[0]-4), t[1]/t[0])                # parallel to the tangent line
z2 = (9, 5*R3)
assert dist(z2, o) == 10 and dist(z2, (4, 0)) == 10 and dist(z2, z) == 5
for a in (o, t, u, p0):
    assert dist(m, a) == 7
piece = 49*R3/4
assert all(eq(x, piece) for x in (area(o, t, m), area(o, u, m), area(m, t, u), area(p0, m, t), area(p0, m, u)))
assert eq(3*piece, A)

# Traps, in pieces: A 1, B 2, D 4, E 6
assert eq(R3/4*7**2, piece)
assert eq(area(p0, t, o), 2*piece) and eq(2*piece, 49*R3/2)
assert eq(R3/4*14**2, 4*piece) and eq(2*area(p0, t, o), 4*piece) and eq(4*piece, 49*R3)
assert eq(7*R3*sp.Rational(21, 2), 6*piece) and eq(6*piece, 147*R3/2)

# Variant: radii 1 and 5, centers 8 apart
P, T, U, C, O = solve(1, 5, 8)
assert dist(P, C) == 2 and dist(P, O) == 10 and 1 + 5 < 8
assert all(eq(dist(*e)**2, 75) for e in ((P, T), (P, U), (T, U)))
assert eq(area(P, T, U), 75*R3/4) and eq(3*(R3/4*25), 75*R3/4)

# Script and package limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and lines.count("Hi, I'm Vantee.") == 1 and sum('Vantee' in l for l in lines) == 1
assert set(n['captions']) <= set(lines)
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and meta['title'] == n['title']
print('ok: 147√3/4 (C); variant 75√3/4;', len(lines), 'lines; title', len(meta['title']))
