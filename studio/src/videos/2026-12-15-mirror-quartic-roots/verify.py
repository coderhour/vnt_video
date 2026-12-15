"""Checks for 2026-12-15-mirror-quartic-roots (amc_practice_amc10_algebra_template:c3-021).

x^4 - 10x^3 + 26x^2 - 10x + 1 = 0, four real roots r_i; find sum r_i / (r_i^2 + 1).
Answer 5/6 (choice E, correct_index 4). Variant: x^4 - 8x^3 + 17x^2 - 8x + 1 -> 16/15.
"""
from fractions import Fraction as F
import math
import numpy as np
import sympy as sp

x, u = sp.symbols('x u')

# ---- the question --------------------------------------------------------
P = x**4 - 10*x**3 + 26*x**2 - 10*x + 1
coeffs = [1, -10, 26, -10, 1]
assert coeffs == coeffs[::-1]                    # mirror coefficients

# brute force: numeric roots, all real, sum the target
roots = np.roots(coeffs)
assert all(abs(r.imag) < 1e-12 for r in roots)
roots = sorted(r.real for r in roots)
total = sum(r / (r * r + 1) for r in roots)
assert abs(total - 5 / 6) < 1e-12, total

# exact roots: 2 +- sqrt3, 3 +- 2 sqrt2
exact = sorted(sp.solve(P, x), key=lambda e: float(e))
want = sorted([2 - sp.sqrt(3), 2 + sp.sqrt(3), 3 - 2*sp.sqrt(2), 3 + 2*sp.sqrt(2)], key=float)
assert all(sp.simplify(a - b) == 0 for a, b in zip(exact, want))
assert sp.nsimplify(sum(r / (r**2 + 1) for r in exact)) == sp.Rational(5, 6)
# rough sizes shown on screen: about 0.27, 3.73, 0.17, 5.83
assert [round(float(r), 2) for r in want] == [0.17, 0.27, 3.73, 5.83]

# Solution 1: factor into two "mirror" quadratics (x^2 - a x + 1)(x^2 - b x + 1)
a, b = sp.symbols('a b')
Q = sp.expand((x**2 - a*x + 1) * (x**2 - b*x + 1))
# x^3 coeff -(a+b), x^2 coeff ab + 2, x coeff -(a+b)
assert sp.Poly(Q, x).all_coeffs() == [1, -(a + b), a*b + 2, -(a + b), 1]
# a + b = 10, ab + 2 = 26 -> ab = 24 -> 4 and 6 (search over whole numbers too)
pairs = [(p, q) for p in range(0, 11) for q in range(p, 11) if p + q == 10 and p * q == 24]
assert pairs == [(4, 6)]
assert sp.expand((x**2 - 4*x + 1) * (x**2 - 6*x + 1) - P) == 0
# 2x2-box products used on screen: x^2 terms: 1 + 24 + 1 = 26; x^3: -6 - 4 = -10; x: -4 - 6 = -10
assert 1 + 4 * 6 + 1 == 26 and -6 - 4 == -10
# root of x^2 - 4x + 1: r^2 + 1 = 4r, so r/(r^2+1) = 1/4 (each of the two roots)
for r in [2 + sp.sqrt(3), 2 - sp.sqrt(3)]:
    assert sp.simplify(r**2 + 1 - 4*r) == 0
    assert sp.simplify(r / (r**2 + 1)) == sp.Rational(1, 4)
for r in [3 + 2*sp.sqrt(2), 3 - 2*sp.sqrt(2)]:
    assert sp.simplify(r**2 + 1 - 6*r) == 0
    assert sp.simplify(r / (r**2 + 1)) == sp.Rational(1, 6)
# both quadratics really have two real roots (discriminants 12 and 32 > 0)
assert 4**2 - 4 == 12 > 0 and 6**2 - 4 == 32 > 0
# pairs multiply to 1 (r and 1/r)
assert sp.simplify((2 + sp.sqrt(3)) * (2 - sp.sqrt(3))) == 1
assert sp.simplify((3 + 2*sp.sqrt(2)) * (3 - 2*sp.sqrt(2))) == 1
assert F(1, 4) * 2 + F(1, 6) * 2 == F(5, 6)
assert F(1, 2) + F(1, 3) == F(5, 6)

# Solution 2: divide by x^2, u = x + 1/x, x^2 + 1/x^2 = u^2 - 2
assert sp.simplify(sp.expand((x + 1/x)**2) - (x**2 + 2 + 1/x**2)) == 0
D = sp.expand(P / x**2)
assert sp.simplify(D - ((x**2 + 1/x**2) - 10*(x + 1/x) + 26)) == 0
Uq = sp.expand((u**2 - 2) - 10*u + 26)
assert Uq == u**2 - 10*u + 24
assert sp.factor(Uq) == (u - 6) * (u - 4)
# the target term: divide top and bottom by r -> 1/(r + 1/r) = 1/u
for r in want:
    assert sp.simplify(r / (r**2 + 1) - 1 / (r + 1 / r)) == 0
# u values of the actual roots: two roots give u=4, two give u=6
us = sorted(round(r + 1 / r, 9) for r in roots)
assert us == [4.0, 4.0, 6.0, 6.0], us
# x = 0 is not a root, so dividing by x^2 is safe
assert P.subs(x, 0) == 1

# ---- traps (choices) ------------------------------------------------------
choices = [F(1, 3), F(5, 12), F(1, 2), F(2, 3), F(5, 6)]
correct_index = 4
assert choices[correct_index] == F(5, 6)
assert 2 * F(1, 6) == F(1, 3)                  # A: only the u=6 pair
assert F(1, 4) + F(1, 6) == F(5, 12)           # B: each u once, forgot the pairs
assert 2 * F(1, 4) == F(1, 2)                  # C: only the u=4 pair
assert 4 * F(1, 6) == F(2, 3)                  # D: all four with u=6
# extra trap check (not a choice): Vieta sum of roots 10, sum of squares 48
assert sum(roots) - 10 < 1e-9 and abs(sum(r * r for r in roots) - 48) < 1e-9
assert 10 * 10 - 2 * 26 == 48

# ---- variant ---------------------------------------------------------------
V = x**4 - 8*x**3 + 17*x**2 - 8*x + 1
vc = [1, -8, 17, -8, 1]
assert vc == vc[::-1]
assert sp.expand((x**2 - 3*x + 1) * (x**2 - 5*x + 1) - V) == 0
assert 3 + 5 == 8 and 3 * 5 + 2 == 17
assert sp.factor(sp.expand((u**2 - 2) - 8*u + 17)) == (u - 3) * (u - 5)
vr = np.roots(vc)
assert all(abs(r.imag) < 1e-12 for r in vr)         # four real roots
assert 3**2 - 4 > 0 and 5**2 - 4 > 0
vt = sum(r.real / (r.real**2 + 1) for r in vr)
assert abs(vt - 16 / 15) < 1e-12, vt
assert 2 * F(1, 3) + 2 * F(1, 5) == F(16, 15)
assert F(2, 3) + F(2, 5) == F(16, 15)

print("all checks pass: answer 5/6 (E); variant 16/15")
