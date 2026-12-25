"""Checks for c2-024 (cube edge 6, lines AC and BG, d^2 = 12). `--figs` prints the screen points used in brief.md."""
import itertools, json, math, sys
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
sub = lambda p, q: tuple(a - b for a, b in zip(p, q))
dot = lambda u, v: sum(a * b for a, b in zip(u, v))
cross = lambda u, v: (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0])


def cube(e):
    return dict(A=(0, 0, 0), B=(e, 0, 0), C=(e, e, 0), D=(0, e, 0), E=(0, 0, e), F=(e, 0, e), G=(e, e, e), H=(0, e, e))


def line_d2(p, q, r, s):
    n = cross(sub(q, p), sub(s, r))
    return F(dot(n, sub(r, p)) ** 2, dot(n, n))


c = cube(6)
A, B, C, G, H = (c[k] for k in 'ABCGH')
assert line_d2(A, C, B, G) == 12
# Independent grid search over points of the (extended) lines, exact in fifths
grid = [F(i, 5) for i in range(-30, 61)]
best = min(((6-t)**2 + (t-s)**2 + s**2, t, s) for t in grid for s in grid)
assert best == (12, 4, 2)
assert all((6-t) + (t-s) + s == 6 for t in grid for s in grid)
# Example thread, equal gaps, and the identity behind "twelve plus three squares"
assert sum(g*g for g in (3, 1, 2)) == 14 and 3**2 + 1**2 == 10 and 10 + 2**2 == 14
for p, q in itertools.product(grid, grid):
    r = -p - q
    assert (2+p)**2 + (2+q)**2 + (2+r)**2 == 12 + p*p + q*q + r*r
# Solution 2: AH is parallel to BG; pyramid ABCH two ways
assert sub(H, A) == sub(G, B)
n = cross(sub(C, A), sub(H, A))
assert dot(n, sub(B, A)) == dot(n, sub(G, A)) != 0
assert F(abs(dot(n, sub(B, A))), 6) == 36 == F(1, 3) * 18 * 6
assert {dot(sub(p, q), sub(p, q)) for p, q in ((A, C), (C, H), (A, H))} == {72}
area = math.sqrt(3) / 4 * 72
assert math.isclose(area, 18 * math.sqrt(3)) and math.isclose(area, math.sqrt(dot(n, n)) / 2)
assert math.isclose(area * (6 / math.sqrt(3)) / 3, 36) and F(36, 3) == 12
P, Q = (4, 4, 0), (6, 2, 2)
assert cross(sub(Q, P), n) == (0, 0, 0)  # the best thread is square to the sheet
# Traps
d2 = lambda p, q: dot(sub(p, q), sub(p, q))
assert d2(A, B) == 36 and d2((3, 3, 0), B) == 18 and 3**2 == 9 < 12 and 2**2 + 2**2 == 8
# Variant: edge 9, lines AC and DE
v = cube(9)
assert line_d2(v['A'], v['C'], v['D'], v['E']) == 27
assert min((t*t + (9-s-t)**2 + s*s, t, s) for t in grid for s in grid) == (27, 3, 3)
assert d2((3, 3, 0), (0, 6, 3)) == 27
# Bank and script
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-024' and 'prompt' in o:
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                yield from walk(x)
    q = next(walk(json.loads(bank.read_text())))
    assert '12' in q['choices'][q['correct_index']] and q['correct_index'] == 2
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines) and len(set(lines)) == len(lines)
assert max(len(nar['captions'].get(l, l)) for l in lines) <= 110
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and meta['title'] == nar['title'] and '0:00 The question' in meta['description']

if '--figs' in sys.argv:
    def show(name, u, x0, y0, pts):
        print(name, ' '.join(f"{k}({x0+u*(x+55/140*y):.0f},{y0-u*(z+45/140*y):.0f})" for k, (x, y, z) in pts.items()))
    show('cube', 80, 150, 790, {**c, 'antA': (3, 3, 0), 'k1': (6, 3, 0), 'k2': (6, 2, 0), 'spA': (6, 2, 2), 'P': P, 'm1': (6, 4, 0), 'Q': Q})
    show('variant', 53.33, 150, 790, {**v, 'P': (3, 3, 0), 'k1': (0, 3, 0), 'k2': (0, 6, 0), 'Q': (0, 6, 3)})
    r2, r6 = math.sqrt(2), math.sqrt(6)
    pts = {**{k: c[k] for k in 'ACHBG'}, 'P': P, 'Q': Q}
    print('sheet', {k: (round(180 + 70*(x+y)/r2), round(660 - 70*(-x+y+2*z)/r6)) for k, (x, y, z) in pts.items()})
words = sum(len(l.split()) for l in lines)
print('ok', len(lines), 'lines', words, 'words; longest caption', max(len(nar['captions'].get(l, l)) for l in lines))
