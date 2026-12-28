"""f(x) = x^2-5x+7: sum of all real x with f(f(x)) = x. Run from anywhere."""
import json
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, a, b, c, d = sp.symbols('x a b c d')
f = lambda t: t**2 - 5*t + 7
g = lambda t: t**2 - 4*t + 6
R2 = sp.sqrt(2)


def roots(expr):
    return sorted(set(sp.real_roots(sp.Poly(sp.expand(expr), x))))


def scan(fn):
    """Independent numeric check: sign changes of fn(fn(t)) - t, no algebra (all solutions lie in (-1, 7))."""
    h = lambda t: fn(fn(t)) - t
    grid = [-1.00037 + i/1000 for i in range(8001)]
    out = []
    for lo, hi in zip(grid, grid[1:]):
        if h(lo)*h(hi) < 0:
            for _ in range(60):
                m = (lo + hi)/2
                lo, hi = (lo, m) if h(lo)*h(m) <= 0 else (m, hi)
            out.append(lo)
    return out


# Main answer
P = sp.expand(f(f(x)) - x)
sol = roots(P)
assert sol == [1, 3 - R2, 3, 3 + R2] and sp.simplify(sum(sol)) == 10
found = scan(f)
assert len(found) == 4 and abs(sum(found) - 10) < 1e-9

# Bank agreement, prompt and choices
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    data = json.loads(bank.read_text())
    q = next(q for q in (data['questions'] if isinstance(data, dict) else data) if q.get('id') == 'c1-888')
    assert q['choices'] == [rf'\({n}\)' for n in (4, 6, 8, 10, 12)] and q['correct_index'] == 3
    assert 'f(x) = x^2 - 5x + 7' in q['prompt']

# Solution 1
assert (f(5), f(7)) == (7, 21)
assert sp.expand(f(x) - x - (x**2 - 6*x + 7)) == 0 and sp.expand((x - 3)**2 - 2 - (x**2 - 6*x + 7)) == 0
assert roots(f(x) - x) == [3 - R2, 3 + R2]
assert P == x**4 - 10*x**3 + 34*x**2 - 46*x + 21
assert sp.expand((x**2 - 5*x + 7)**2) == x**4 - 10*x**3 + 39*x**2 - 70*x + 49
assert sp.expand((x**2 - 6*x + 7)*(x**2 - 4*x + 3)) == P and 7*3 == 21 and -6 - 4 == -10
assert sp.expand((x - 1)*(x - 3)) == x**2 - 4*x + 3
assert f(1) == 1 - 5 + 7 == 3 and f(3) == 9 - 15 + 7 == 1
assert (3 + 3, 1 + 3, 6 + 4) == (6, 4, 10)

# Solution 2
E4 = sp.Poly(sp.expand((x-a)*(x-b)*(x-c)*(x-d)), x).all_coeffs()
assert sp.expand(E4[1] + (a+b+c+d)) == 0
assert sp.Poly(-5*f(x) + 7 - x, x).coeff_monomial(x**3) == 0 and 2*(-5) == -10
tests = [P.subs(x, t) for t in (0, sp.Rational(3, 2), 2, 4, 5)]
assert tests == [21, sp.Rational(-3, 16), 1, -3, 16]

# Traps A 4, B 6, C 8, E 12
assert (1 + 3, 3 + 3, 4 + 4, 6 + 6) == (4, 6, 8, 12)

# Variant: g(x) = x^2-4x+6, the left-over factor has no real roots
V = sp.expand(g(g(x)) - x)
assert V == x**4 - 8*x**3 + 24*x**2 - 33*x + 18
assert roots(g(x) - x) == [2, 3] and sp.expand(g(x) - x) == x**2 - 5*x + 6
assert sp.expand((x**2 - 5*x + 6)*(x**2 - 3*x + 3)) == V
assert (-3)**2 - 4*1*3 == 9 - 12 < 0
assert roots(V) == [2, 3] and sum(roots(V)) == 5
vf = scan(g)
assert len(vf) == 2 and abs(sum(vf) - 5) < 1e-9

# Script and package limits
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 58 and lines.count("Hi, I'm Vantee.") == 1 and sum('Vantee' in l for l in lines) == 1
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('ok: 10 (D); variant 5;', len(lines), 'lines; title', len(meta['title']))
