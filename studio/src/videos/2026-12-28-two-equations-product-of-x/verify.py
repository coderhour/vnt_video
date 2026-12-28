"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from math import prod
from pathlib import Path
import sympy as sp

x, y = sp.symbols('x y')
HERE = Path(__file__).resolve().parent
near = lambda a, b: abs(a - b) < 1e-9


def meet(f):
    """All real points of y=f(x), x=f(y), found from the quartic alone (no x-y factoring)."""
    rts = sp.Poly(sp.expand(f.subs(x, f) - x), x).nroots(n=40)
    assert len(rts) == 4 and all(abs(sp.im(a)) < 1e-30 for a in rts)
    pts = sorted((float(a), float(f.subs(x, a))) for a in rts)
    assert all(abs(float(f.subs(x, b)) - a) < 1e-9 for a, b in pts)
    assert len({round(a, 6) for a, _ in pts}) == 4
    return pts


def split(pts):
    on = [p for p in pts if near(*p)]
    off = [p for p in pts if not near(*p)]
    assert len(on) == len(off) == 2
    return on, off


xs = lambda pts: prod(a for a, _ in pts)

# main question
f = x**2 - 12
P = meet(f)
on, off = split(P)
assert near(xs(P), 132) and near(xs(on), -12) and near(xs(off), -11) and -12 * -11 == 132
assert [round(a, 6) for a, _ in on] == [-3, 4]
assert all(near(a + b, -1) for a, b in off)
assert [tuple(round(v, 2) for v in p) for p in P] == [(-3.85, 2.85), (-3, -3), (2.85, -3.85), (4, 4)]
for pair in (on, off):  # one positive x and one negative x in each pair
    assert sorted(a > 0 for a, _ in pair) == [False, True]

# solution 1 rows: (second equation) - (first equation)
assert sp.expand((x**2 - y**2) - (y - x) - (x - y) * (x + y + 1)) == 0
assert sp.expand((x - 4) * (x + 3) - (f - x)) == 0
assert sp.expand(f - (-1 - x) - (x**2 + x - 11)) == 0
assert set(sp.solve(x**2 + x - 11)) == {(-1 + 3 * sp.sqrt(5)) / 2, (-1 - 3 * sp.sqrt(5)) / 2}
r, s, t, u = sp.symbols('r s t u')
assert sp.expand((x - r) * (x - s)).subs(x, 0) == r * s

# solution 2 rows
assert sp.expand(f**2) == x**4 - 24 * x**2 + 144 and 144 - 12 == 132
assert sp.expand(f**2 - 12 - x) == x**4 - 24 * x**2 - x + 132
assert sp.expand((x - r) * (x - s) * (x - t) * (x - u)).subs(x, 0) == r * s * t * u

# wrong choices: A one minus lost, B y=x pair, C other pair, D y=x pair with its minus lost
assert -12 * 11 == 12 * -11 == -132 and -xs(on) == 12

# variant
g = x**2 + x - 3
V = meet(g)
von, voff = split(V)
assert near(xs(V), 3) and near(xs(von), -3) and near(xs(voff), -1)
assert sp.expand((g - g.subs(x, y)) - (y - x) - (x - y) * (x + y + 2)) == 0
assert sp.expand(g - x) == x**2 - 3 and sp.expand(g - (-2 - x)) == x**2 + 2 * x - 1
assert [tuple(round(v, 2) for v in p) for p in V] == [(-2.41, 0.41), (-1.73, -1.73), (0.41, -2.41), (1.73, 1.73)]

# bank
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json').read_text())
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-496': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
q = find(bank)
assert [c.strip('\\()') for c in q['choices']] == ['-132', '-12', '-11', '12', '132'] and q['correct_index'] == 4

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for sc in n['scenes'] for l in sc['lines']]
assert len(lines) <= 58
assert max(map(len, lines)) <= 100, [l for l in lines if len(l) > 100]
print('all checks passed;', len(lines), 'lines')
