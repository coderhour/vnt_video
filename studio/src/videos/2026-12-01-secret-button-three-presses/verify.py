"""Verify amc_practice_amc10_algebra_template:c2-060: f(x) = x - 6/x, sum of real x with f(f(f(x))) = 5.
Answer 5 (choice B, correct_index 1). Run: python3 verify.py"""
import sympy as sp
from fractions import Fraction

x = sp.symbols('x')
f = lambda t: t - 6 / t

# --- Direct: clear denominators of f(f(f(x))) = 5 and find all real roots ---
expr = sp.together(f(f(f(x))) - 5)
num, den = sp.fraction(expr)
P = sp.Poly(sp.expand(num), x)
assert P.degree() == 8
real = [r for r in sp.Poly(P).nroots(n=40) if abs(sp.im(r)) < 1e-25]
assert len(real) == 8, real
# none is a pole (x, f(x), f(f(x)) all nonzero) and each really solves the equation
for r in real:
    r = sp.re(r)
    assert abs(r) > 1e-9 and abs(f(r)) > 1e-9 and abs(f(f(r))) > 1e-9
    assert abs(f(f(f(r))) - 5) < 1e-20
assert len({round(float(sp.re(r)), 9) for r in real}) == 8  # distinct
S = sum(sp.re(r) for r in real)
assert abs(S - 5) < 1e-25, S
# exact: sum of all 8 roots of P = -(x^7 coeff)/(x^8 coeff)
c = P.all_coeffs()
assert sp.Rational(-c[1], c[0]) == 5

# --- Layer tree (solution 1) ---
w = sp.symbols('w')
W = sp.solve(sp.Eq(w**2 - 5*w - 6, 0), w)
assert sorted(W) == [-1, 6]                       # f(w)=5 -> (w-6)(w+1)=0
assert f(sp.Integer(6)) == 5 and f(sp.Integer(-1)) == 5
Y6 = sp.solve(w**2 - 6*w - 6, w)                  # f(y)=6 -> y = 3 +- sqrt15
assert set(Y6) == {3 + sp.sqrt(15), 3 - sp.sqrt(15)}
Ym1 = sp.solve(w**2 + w - 6, w)                   # f(y)=-1 -> (y-2)(y+3)=0
assert sorted(Ym1) == [-3, 2]
Y = Y6 + Ym1
assert sp.simplify(sum(Y)) == 5 and len(set(Y)) == 4
# x layer: f(x)=y -> x^2 - y x - 6 = 0, two real roots summing to y
X = []
for yv in Y:
    roots = sp.solve(w**2 - yv*w - 6, w)
    assert len(roots) == 2 and all(r.is_real for r in roots)
    assert sp.simplify(sum(roots) - yv) == 0
    X += roots
assert sp.simplify(sum(X) - 5) == 0
f2 = sp.solve(w**2 - 2*w - 6, w); assert set(f2) == {1 + sp.sqrt(7), 1 - sp.sqrt(7)}
f3 = sp.solve(w**2 + 3*w - 6, w); assert set(f3) == {sp.Rational(-3, 2) + sp.sqrt(33)/2, sp.Rational(-3, 2) - sp.sqrt(33)/2}

# --- Solution 2 facts: u^2 - v u - 6 = 0, disc v^2 + 24 > 0, product -6 (never 0) ---
u, v = sp.symbols('u v', real=True)
assert sp.expand((u - 6/u - v) * u) == u**2 - v*u - 6
assert sp.discriminant(u**2 - v*u - 6, u) == v**2 + 24
r, s = sp.symbols('r s')
assert sp.expand((u - r)*(u - s) - (u**2 - (r + s)*u + r*s)) == 0

# --- Wrong choices, as "what you'd get if" ---
assert 5 * 3 == 15      # add 5 for each of three layers
assert 5 * 4 == 20      # think each of the four x-pairs adds to 5
assert 5 * 8 == 40      # add 5 once per solution
# 0: assume solutions come in +/- pairs -- false: e.g. 6 and -1 are the first layer
assert sum(W) != 0

# --- Variant: g(x) = 2x - 3/x, sum of real x with g(g(x)) = 4. Answer 1. ---
g = lambda t: 2*t - sp.Integer(3) / t
num2, _ = sp.fraction(sp.together(g(g(x)) - 4))
P2 = sp.Poly(sp.expand(num2), x)
assert P2.degree() == 4
real2 = [sp.re(r) for r in P2.nroots(n=40) if abs(sp.im(r)) < 1e-25]
assert len(real2) == 4
for r_ in real2:
    assert abs(g(g(r_)) - 4) < 1e-20
assert abs(sum(real2) - 1) < 1e-25
# layers: g(w)=4 -> 2w^2 - 4w - 3 = 0, sum 2; then each g(x)=w gives sum w/2 -> total 1
Wv = sp.solve(2*w**2 - 4*w - 3, w)
assert sp.simplify(sum(Wv)) == 2 and all(r_.is_real for r_ in Wv)
assert sp.discriminant(2*u**2 - v*u - 3, u) == v**2 + 24
assert sp.Rational(2, 2) == 1

print("all checks pass: answer 5 (B); variant answer 1")
