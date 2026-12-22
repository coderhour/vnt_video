"""Verify 2026-12-22-quadratic-inside-cubic (amc_practice_amc10_mock_test_template:c3-010).

P(x) = x^3 - 2x^2 - 26x + 45. Sum of squares of all real x with P(x^2 - 4x + 1) = 0.
Answer 42 (choice D, index 3). Variant: Q(x) = x^3 + x^2 - 28x + 12, inside x^2 - 6x + 5 -> 62.
"""
import numpy as np
import sympy as sp

x, y, d = sp.symbols("x y d")

def real_roots_sumsq(P, inner):
    """Brute force: all real roots of the degree-6 polynomial P(inner(x))."""
    comp = sp.Poly(sp.expand(P.subs(y, inner)), x)
    rr = [r for r in sp.real_roots(comp)]
    assert len(set(rr)) == len(rr), "repeated real root"
    return rr, sp.nsimplify(sp.simplify(sum(r**2 for r in rr)))

# ---------- main question ----------
P = y**3 - 2*y**2 - 26*y + 45
inner = x**2 - 4*x + 1
choices = [14, 22, 35, 42, 46]
correct_index = 3

# factor: y = -5 is a root; quotient y^2 - 7y + 9
assert (-5)**3 - 2*25 - 26*(-5) + 45 == 0
assert -125 - 50 + 130 + 45 == 0
assert sp.expand((y + 5)*(y**2 - 7*y + 9) - P) == 0
# no other integer root among divisors of 45
divs = [s*k for k in (1, 3, 5, 9, 15, 45) for s in (1, -1)]
assert [k for k in divs if P.subs(y, k) == 0] == [-5]
y1, y2 = (7 + sp.sqrt(13))/2, (7 - sp.sqrt(13))/2
assert sp.simplify(y1**2 - 7*y1 + 9) == 0 and sp.simplify(y2**2 - 7*y2 + 9) == 0
assert sp.simplify(y1 + y2) == 7
assert abs(float(y1) - 5.30) < 0.01 and abs(float(y2) - 1.70) < 0.01   # "a bit over five", "a bit under two"

# minimum of the inside: (x-2)^2 - 3 >= -3
assert sp.expand((x - 2)**2 - 3 - inner) == 0
assert -5 < -3 < float(y2) < float(y1)
# y = -5 branch: x^2 - 4x + 6 has negative discriminant
assert sp.expand(inner + 5) == x**2 - 4*x + 6
assert 16 - 4*6 < 0

# brute force: exactly 4 real x, sum of squares 42
rr, total = real_roots_sumsq(P, inner)
assert len(rr) == 4, rr
assert total == 42, total
assert choices[correct_index] == 42
# numeric cross-check with numpy on the degree-6 polynomial
coeffs = [float(c) for c in sp.Poly(sp.expand(P.subs(y, inner)), x).all_coeffs()]
roots = np.roots(coeffs)
real = [r.real for r in roots if abs(r.imag) < 1e-9]
assert len(real) == 4 and abs(sum(r*r for r in real) - 42) < 1e-9

# Solution 1: Vieta per branch: sum 4, product 1 - y -> 16 - 2(1 - y) = 14 + 2y
for yy in (y1, y2):
    xs = sp.solve(sp.Eq(inner, yy), x)
    assert len(xs) == 2 and all(sp.im(sp.nsimplify(v)) == 0 for v in xs)
    assert sp.simplify(sum(xs) - 4) == 0
    assert sp.simplify(xs[0]*xs[1] - (1 - yy)) == 0
    assert sp.simplify(sum(v**2 for v in xs) - (14 + 2*yy)) == 0
assert sp.expand(16 - 2*(1 - y) - (14 + 2*y)) == 0
assert 28 + 2*7 == 42

# Solution 2: mirror pairs 2 +- d, d^2 = y + 3
assert sp.expand((2 + d)**2 + (2 - d)**2) == 8 + 2*d**2
assert sp.expand(8 + 2*(y + 3) - (14 + 2*y)) == 0
dsq_sum = (y1 + 3) + (y2 + 3)
assert sp.simplify(dsq_sum) == 13
assert 8 + 8 + 2*13 == 42

# Traps (what you'd get if ...)
assert 2*7 == 14                                   # A: only the 2y parts
assert 36 - 2*7 == 22                              # B: sign slip, 18 - 2y per branch
assert sp.simplify((18 - 2*y1) + (18 - 2*y2)) == 22
assert 28 + 7 == 35                                # C: forgot to double
assert 14 + 2*(-5) == 4 and 42 + 4 == 46           # E: kept y = -5 branch (formula value 4, but x's not real)
xs5 = sp.solve(sp.Eq(inner, -5), x)
assert all(sp.im(v) != 0 for v in xs5)
assert sp.simplify(sum(v**2 for v in xs5)) == 4     # the "4" is the complex roots' sum of squares

# ---------- variant ----------
Q = y**3 + y**2 - 28*y + 12
inner2 = x**2 - 6*x + 5
assert -216 + 36 + 168 + 12 == 0
assert sp.expand((y + 6)*(y**2 - 5*y + 2) - Q) == 0
assert sp.expand((x - 3)**2 - 4 - inner2) == 0
v1, v2 = (5 + sp.sqrt(17))/2, (5 - sp.sqrt(17))/2
assert float(v2) > -4 and float(v1) > -4 and -6 < -4
assert sp.simplify(v1 + v2) == 5
assert sp.expand((3 + d)**2 + (3 - d)**2) == 18 + 2*d**2
assert sp.simplify((v1 + 4) + (v2 + 4)) == 13
assert 36 + 2*13 == 62
rr2, total2 = real_roots_sumsq(Q, inner2)
assert len(rr2) == 4 and total2 == 62, (rr2, total2)
# trap in the variant: keeping y = -6 would add 26 + 2(-6) = 14
assert 26 + 2*(-6) == 14
assert 36 - 4*11 < 0   # x^2 - 6x + 11 (y = -6) has no real roots

print("all checks pass: answer 42 (D), variant 62")
