"""Checks for 2026-12-28-four-fractions-quartic-roots (amc_practice_amc10_algebra_template:c3-003).

x^4 - 4x^3 + 7x^2 - 6x + 1 = 0, four complex roots; sum of 1/(r^2 - 2r + 5) = 14/11 (D, index 3).
Variant: x^4 + 4x^3 + 9x^2 + 10x + 2 = 0, sum of 1/(r^2 + 2r + 7) = 9/8.
"""
from fractions import Fraction as F
from pathlib import Path
import json
import sympy as sp

x, u, v, a, b = sp.symbols('x u v a b')
P = x**4 - 4*x**3 + 7*x**2 - 6*x + 1
V = x**4 + 4*x**3 + 9*x**2 + 10*x + 2


def total(poly, bottom):
    """Brute force: numeric roots, straight into the fractions."""
    roots = sp.Poly(poly, x).nroots(n=40)
    assert len(roots) == 4 and all(abs(p - q) > 1e-6 for i, p in enumerate(roots) for q in roots[:i])
    assert sum(abs(complex(r).imag) < 1e-12 for r in roots) == 2      # two real, two not (the hook)
    return sum(1 / bottom.subs(x, r) for r in roots), roots


s, roots = total(P, x**2 - 2*x + 5)
assert abs(s - sp.Rational(14, 11)) < 1e-25
choices = [F(7, 11), F(10, 11), F(12, 11), F(14, 11), F(18, 11)]
assert choices[3] == F(14, 11)

# figure coordinates in brief.md: real roots 0.214, 1.786; the others 1 +- 1.272i
key = sorted((round(float(sp.re(r)), 3), round(float(sp.im(r)), 3)) for r in roots)
assert key == [(0.214, 0), (1.0, -1.272), (1.0, 1.272), (1.786, 0)]

# solution 1
U = x**2 - 2*x
assert sp.expand(U**2) == x**4 - 4*x**3 + 4*x**2
assert sp.expand(P - U**2) == 3*x**2 - 6*x + 1 and sp.expand(3*U) == 3*x**2 - 6*x
assert sp.expand(U**2 + 3*U + 1 - P) == 0
u1, u2 = sp.solve(u**2 + 3*u + 1, u)
assert sorted(round(float(sp.expand(U.subs(x, r)).as_real_imag()[0]), 3) for r in roots) == [-2.618, -2.618, -0.382, -0.382]
assert sp.expand((u - a)*(u - b) - (u**2 - (a + b)*u + a*b)) == 0
assert sp.simplify(u1 + u2) == -3 and sp.simplify(u1*u2) == 1
assert sp.expand((a + 5)*(b + 5) - (a*b + 5*(a + b) + 25)) == 0
assert -3 + 10 == 7 and 1 - 15 + 25 == 11
assert sp.simplify(1/(u1 + 5) + 1/(u2 + 5)) == sp.Rational(7, 11)

# solution 2
assert sp.expand((v - 5)**2) == v**2 - 10*v + 25 and sp.expand(3*(v - 5)) == 3*v - 15
assert sp.expand((v - 5)**2 + 3*(v - 5) + 1) == v**2 - 7*v + 11
assert sp.simplify(1/a + 1/b - (a + b)/(a*b)) == 0

# wrong choices
assert F(-3 + 10, 11) == choices[0]                 # A: pair counted once
assert F(5 + 5, 11) == choices[1]                   # B: top is 5 + 5 only, not doubled
assert 2 * F(6, 11) == choices[2]                   # C: -3 + 10 taken as 6
assert 2 * F(-1 + 10, 11) == choices[4]             # E: -1 + 10 on top

# variant
W = x**2 + 2*x
assert sp.expand(W**2 + 5*W + 2 - V) == 0
assert sp.expand((v - 7)**2) == v**2 - 14*v + 49 and sp.expand(5*(v - 7)) == 5*v - 35
assert sp.expand((v - 7)**2 + 5*(v - 7) + 2) == v**2 - 9*v + 16
s, _ = total(V, W + 7)
assert abs(s - sp.Rational(9, 8)) < 1e-25 and 2 * F(9, 16) == F(18, 16) == F(9, 8)

# script limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for c in n['scenes'] for l in c['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines) and len(n['title']) <= 60
print(f'all checks pass: 14/11 (D); variant 9/8; {len(lines)} lines')
