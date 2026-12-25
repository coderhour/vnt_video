"""Checks every number in the script (python3 verify.py, from any directory)."""
import json
from pathlib import Path
import sympy as sp

x, y, k, a, b, c, r = sp.symbols('x y k a b c r')
HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-069':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((f for v in o if (f := find(v))), None)


def total(P, bottom):
    """Blind numeric sum over the actual roots, no algebra used."""
    roots = [sp.re(z) for z in sp.Poly(P, x).nroots(n=40)]
    assert len(set(roots)) == 3 and all(abs(P.subs(x, z)) < 1e-30 for z in roots)  # real and different
    return roots, sum(1 / bottom.subs(x, z) for z in roots)


near = lambda u, v: abs(u - v) < 1e-25

# main question
P = x**3 - 2*x**2 - x + 1
roots, tot = total(P, x**2 - 2*x)
assert near(tot, 1)
q = find(json.loads(BANK.read_text()))
assert q['correct_index'] == 2 and q['choices'][2] == r'\(1\)'

# solution 1
assert sp.expand(x*(x**2 - 2*x) - (x - 1) - P) == 0
assert P.subs(x, 0) == 1 and P.subs(x, 1) == -1
assert sp.simplify(x/(x - 1) - 1 - 1/(x - 1)) == 0
assert sp.expand((y + 1)**3) == y**3 + 3*y**2 + 3*y + 1
assert sp.expand(-2*(y + 1)**2) == -2*y**2 - 4*y - 2
assert sp.expand(-(y + 1) + 1) == -y
assert sp.expand(P.subs(x, y + 1)) == y**3 + y**2 - 2*y - 1
assert sp.simplify(1/a + 1/b + 1/c - (b*c + a*c + a*b)/(a*b*c)) == 0
pr = sp.Poly((y - a)*(y - b)*(y - c), y).all_coeffs()
assert sp.expand(pr[2] - (a*b + b*c + c*a)) == 0 and sp.expand(pr[3] + a*b*c) == 0
assert near(sum(1/(z - 1) for z in roots), -2)

# solution 2: the bottoms solve the same cubic, in a new order
assert sp.expand(sp.cancel(P.subs(x, 1/(1 - k)) * (1 - k)**3) - (1 - 2*(1 - k) - (1 - k)**2 + (1 - k)**3)) == 0
assert sp.expand(-(1 - 2*(1 - k) - (1 - k)**2 + (1 - k)**3)) == k**3 - 2*k**2 - k + 1
s_, r_, t_ = sorted(roots)  # figure labels: s < 0 < r < 1 < t
f = lambda z: z**2 - 2*z
assert near(f(r_), s_) and near(f(s_), t_) and near(f(t_), r_)
assert near(r_*s_ + s_*t_ + t_*r_, -1) and near(r_*s_*t_, -1)

assert [P.subs(x, v) for v in (-1, 0, 1, 3)] == [-1, 1, -1, 7]  # three sign changes, so three different roots

# traps and the opening guess
assert near(sum(roots), 2)
assert sorted(bool(1/f(z) > 0) for z in roots) == [False, True, True]

# variant
V = x**3 - x**2 - 2*x + 1
vroots, vt = total(V, x**2 - x - 1)
assert near(vt, 2)
assert sp.expand(x*(x**2 - x - 1) - (x - 1) - V) == 0 and V.subs(x, 0) == 1 and V.subs(x, 1) == -1
assert sp.expand(V.subs(x, y + 1)) == y**3 + 2*y**2 - y - 1
assert near(sum(1/(z - 1) for z in vroots), -1)

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines) and len(n['title']) <= 60
print('all checks pass;', len(lines), 'lines; roots', [round(float(z), 3) for z in (r_, s_, t_)])
