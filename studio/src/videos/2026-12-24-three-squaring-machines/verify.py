"""f(x) = x^2+4x+2, f(f(f(x))) = 254: sum of real x. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x = sp.symbols('x')
f = lambda t: t**2 + 4*t + 2
g = lambda t: t**2 - 6*t + 12


def real_solutions(fn, target):
    return sorted(set(sp.real_roots(sp.Poly(sp.expand(fn(fn(fn(x))) - target), x))))


# Main answer, by brute force on the degree-8 polynomial
sol = real_solutions(f, 254)
assert sol == [-4, 0] and sum(sol) == -4

# Bank agreement
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(q for q in (d['questions'] if isinstance(d, dict) else d) if q.get('id') == 'c1-891')
    assert q['choices'][q['correct_index']] == r'\(-4\)'

# Solution 1: backwards tree
undo = lambda out: sorted(sp.real_roots(sp.Poly(f(x) - out, x)))
assert undo(254) == [-18, 14]
assert undo(14) == [-6, 2] and undo(-18) == []
assert undo(2) == [-4, 0] and undo(-6) == []
assert [f(0), f(2), f(14)] == [2, 14, 254] and f(-4) == 2
assert (-4)**2 == 16 and 4*-4 == -16

# Solution 2: the shift
assert sp.expand(f(x) + 2 - (x + 2)**2) == 0
assert sp.expand(f(f(x)) + 2 - (x + 2)**4) == 0
assert sp.expand(f(f(f(x))) + 2 - (x + 2)**8) == 0
assert 2**8 == (-2)**8 == 256 == 16**2 == 254 + 2

# Traps: A -8, C -2, D 0, E 2
assert -4 + -4 == -8 and sp.Rational(sum(sol), 2) == -2
assert max(sol) == 0 and 0 + 2 == 2

# Variant: g(x) = x^2-6x+12, g(g(g(x))) = 259
vs = real_solutions(g, 259)
assert vs == [1, 5] and sum(vs) == 6
assert sp.expand(g(x) - 3 - (x - 3)**2) == 0
assert sp.expand(g(g(g(x))) - 3 - (x - 3)**8) == 0
assert [g(5), g(7), g(19)] == [7, 19, 259] and g(1) == 7

# Script limits
n = HERE / 'narration.json'
scenes = json.loads(n.read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60 and lines.count("Hi, I'm Vantee.") == 1
assert sum('Vantee' in l for l in lines) == 1
print('ok: sum = -4 (B); variant = 6;', len(lines), 'lines; longest', max(map(len, lines)))
