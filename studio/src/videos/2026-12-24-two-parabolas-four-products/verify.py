"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

x, y = sp.symbols('x y')
HERE = Path(__file__).resolve().parent


def meet(f):
    """All real points of y=f(x), x=f(y), found from the quartic alone (no x-y factoring)."""
    pts = [(r, f.subs(x, r)) for r in sp.Poly(sp.expand(f.subs(x, f) - x), x).nroots(n=40)]
    assert len(pts) == 4 and all(abs(sp.im(a)) < 1e-30 for a, _ in pts)
    pts = sorted((float(a), float(b)) for a, b in pts)
    assert all(abs(float(f.subs(x, b)) - a) < 1e-9 for a, b in pts)
    assert len({round(a, 6) for a, _ in pts}) == 4
    return pts


near = lambda a, b: abs(a - b) < 1e-9

# main question
f = x**2 - 4
P = meet(f)
total = sum(a * b for a, b in P)
assert near(total, 3)
on = [p for p in P if near(p[0], p[1])]
off = [p for p in P if not near(p[0], p[1])]
assert len(on) == len(off) == 2
assert near(sum(a * b for a, b in on), 9) and all(near(a * b, -3) and near(a + b, -1) for a, b in off)
assert [tuple(round(v, 2) for v in p) for p in P] == [(-2.3, 1.3), (-1.56, -1.56), (1.3, -2.3), (2.56, 2.56)]
assert sorted(round(a * b, 2) for a, b in P) == [-3, -3, 2.44, 6.56]
assert len({(a > 0, b > 0) for a, b in P}) == 4  # one point in each quadrant

# algebra rows
assert sp.expand((x**2 - y**2) - (y - x) - (x - y) * (x + y + 1)) == 0
assert sp.expand(f.subs(x, f) - x - (x**2 - x - 4) * (x**2 + x - 3)) == 0
assert set(sp.solve(x**2 - x - 4)) == {(1 + sp.sqrt(17)) / 2, (1 - sp.sqrt(17)) / 2}
assert 1**2 - 2 * (-4) == 9 and 1 + 8 == 9

# wrong choices: A off-line only, B sum of x values, D on-line only, E sign dropped
assert near(sum(a * b for a, b in off), -6)
assert near(sum(a for a, _ in P), 0) and near(sum(a for a, _ in on), 1) and near(sum(a for a, _ in off), -1)
assert near(sum(abs(a * b) for a, b in P), 15)

# bonus: with 6 in place of 4 it is 13 - 5 - 5, and the constant always cancels
Q = meet(x**2 - 6)
assert near(sum(a * b for a, b in Q if near(a, b)), 13) and near(sum(a * b for a, b in Q), 3)
assert sum(near(a * b, -5) for a, b in Q) == 2
c = sp.symbols('c')
assert sp.expand((1 + 2 * c) + 2 * (1 - c)) == 3
for k in (1, 2, 3, 5, 10):
    assert near(sum(a * b for a, b in meet(x**2 - k)), 3)

# variant: y = x^2 - 2x, x = y^2 - 2y
g = x**2 - 2 * x
V = meet(g)
assert near(sum(a * b for a, b in V), 7)
assert sorted(round(a * b, 6) for a, b in V) == [-1, -1, 0, 9]
assert sp.expand((x**2 - 2*x - y**2 + 2*y) - (y - x) - (x - y) * (x + y - 1)) == 0
assert sp.expand(g - (1 - x) - (x**2 - x - 1)) == 0

# bank
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json').read_text())
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-129': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
q = find(bank)
assert q['choices'][q['correct_index']] == r'\(3\)'

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60
assert max(map(len, lines)) <= 105, [l for l in lines if len(l) > 105]
print('all checks passed;', len(lines), 'lines')
