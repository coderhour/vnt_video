"""f(x) = x^2-2: sum of squares of all real solutions of f(f(x)) = x. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, a, b, c, d = sp.symbols('x a b c d')
f = lambda t: t**2 - 2
g = lambda t: t**2 - 6


def roots(expr):
    return sorted(set(sp.real_roots(sp.Poly(sp.expand(expr), x))))


def square_sum(rs):
    return sp.simplify(sum(r**2 for r in rs))


# Main answer, straight from the degree-4 polynomial
P = sp.expand(f(f(x)) - x)
sol = roots(P)
assert len(sol) == 4 and square_sum(sol) == 8

# Independent numeric check: bisection on a fine scan, no algebra (|x| > 3 gives f(f(x)) > |x|)
h = lambda t: (t*t - 2)**2 - 2 - t
found = []
grid = [-3.00037 + i/1000 for i in range(6002)]
for lo, hi in zip(grid, grid[1:]):
    if h(lo)*h(hi) < 0:
        for _ in range(60):
            m = (lo + hi)/2
            lo, hi = (lo, m) if h(lo)*h(m) <= 0 else (m, hi)
        found.append(lo)
assert len(found) == 4 and abs(sum(t*t for t in found) - 8) < 1e-9

# Bank agreement
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    data = json.loads(bank.read_text())
    q = next(q for q in (data['questions'] if isinstance(data, dict) else data) if q.get('id') == 'c6-011')
    assert q['choices'][q['correct_index']] == r'\(8\)' and q['correct_index'] == 3

# Solution 1
assert (f(3), f(7)) == (7, 47)
assert roots(f(x) - x) == [-1, 2] and f(2) == 2 and f(-1) == -1
assert P == x**4 - 4*x**2 - x + 2
assert sp.expand((x**2 - x - 2)*(x**2 + x - 1)) == P
p, q_ = (-1 + sp.sqrt(5))/2, (-1 - sp.sqrt(5))/2
assert roots(x**2 + x - 1) == [q_, p]
assert sp.expand(p + q_) == -1 and sp.expand(p*q_) == -1
assert sp.expand(p**2 - (1 - p)) == 0
assert sp.expand(f(p) - q_) == 0 and sp.expand(f(q_) - p) == 0
assert square_sum([p, q_]) == 3 and 2**2 + (-1)**2 == 5

# Solution 2
E4 = sp.Poly(sp.expand((x-a)*(x-b)*(x-c)*(x-d)), x).all_coeffs()
pairs = a*b + a*c + a*d + b*c + b*d + c*d
assert sp.expand(E4[1] + (a+b+c+d)) == 0 and sp.expand(E4[2] - pairs) == 0
assert sp.expand((a+b+c+d)**2 - (a*a+b*b+c*c+d*d) - 2*pairs) == 0
assert 0**2 - 2*(-4) == 8
tests = [P.subs(x, t) for t in (-2, sp.Rational(-3, 2), 0, 1, 3)]
assert tests == [4, sp.Rational(-7, 16), 2, -2, 44]

# Traps A 3, B 5, C 6, E 10
assert (3, 5, 5 + (-1)**2, 5 + 5) == (3, 5, 6, 10)

# Variant: g(x) = x^2-6
V = sp.expand(g(g(x)) - x)
assert V == x**4 - 12*x**2 - x + 30
assert roots(g(x) - x) == [-2, 3] and 9 + 4 == 13
assert sp.expand((x**2 - x - 6)*(x**2 + x - 5)) == V
vs = roots(V)
assert len(vs) == 4 and square_sum(vs) == 24
assert square_sum(roots(x**2 + x - 5)) == 11 == (-1)**2 - 2*(-5)

# Script and package limits
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 60 and lines.count("Hi, I'm Vantee.") == 1 and sum('Vantee' in l for l in lines) == 1
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('ok: 8 (D); variant 24;', len(lines), 'lines; longest', max(map(len, lines)), '; title', len(meta['title']))
