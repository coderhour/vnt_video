"""Checks for 2026-12-01-roots-squared-minus-three.

Question (amc_practice_amc10_algebra_template:c6-084): r1..r4 are the four real roots of
x^4 - 3x^3 - 8x^2 + 2x + 1 = 0. Find (r1^2-3)(r2^2-3)(r3^2-3)(r4^2-3).
Choices: -49, 49, 147, 196, 343; correct_index 1 (49).
Variant: x^4 - 2x^3 - 6x^2 + x + 1 = 0, find (r1^2-2)...(r4^2-2) = 31.
Run: python3 verify.py  (asserts; prints OK)
"""
import numpy as np
import sympy as sp

x, y = sp.symbols("x y")
CHOICES = [-49, 49, 147, 196, 343]
CORRECT_INDEX = 1

P = x**4 - 3 * x**3 - 8 * x**2 + 2 * x + 1

# --- 1. Numeric brute force: actual roots, all real -------------------------------------------
roots = np.roots([1, -3, -8, 2, 1])
assert np.max(np.abs(roots.imag)) < 1e-12, "all four roots must be real"
roots = roots.real
num = np.prod(roots**2 - 3)
assert abs(num - 49) < 1e-9, num
assert CHOICES[CORRECT_INDEX] == 49
# none of the roots is +-sqrt3 (so no factor is zero), and the roots are "ugly" (irrational)
assert all(abs(abs(r) - 3**0.5) > 0.05 for r in roots)
print("roots:", sorted(roots))

# exact: resultant-style product over roots
exact = sp.prod([r**2 - 3 for r in sp.Poly(P, x).all_roots()])
assert sp.nsimplify(sp.N(exact, 50)) == 49

# --- 2. Solution 1: r^2-3 = (r-sqrt3)(r+sqrt3); prod(r-a) = P(a) (degree 4 -> sign +) --------
s3 = sp.sqrt(3)
Pp = sp.expand(P.subs(x, s3))
Pm = sp.expand(P.subs(x, -s3))
assert Pp == -14 - 7 * s3, Pp
assert Pm == -14 + 7 * s3, Pm
# step pieces as shown on screen: x^4 = 9, -3x^3 = -9sqrt3 (+9sqrt3), -8x^2 = -24, 2x = 2sqrt3 (-2sqrt3), +1
assert P.subs(x, s3).args  # sanity
assert sp.expand(s3**4) == 9 and sp.expand(-3 * s3**3) == -9 * s3 and sp.expand(-8 * s3**2) == -24
assert 9 - 24 + 1 == -14 and -9 + 2 == -7
assert sp.expand(Pp * Pm) == 49
assert 14**2 == 196 and (7 * s3) ** 2 == 147 and 196 - 147 == 49
# prod(r - a) = P(a) for monic degree 4: check numerically at a few a
for a in [0.5, -2, 3**0.5, -(3**0.5)]:
    assert abs(np.prod([r - a for r in roots]) - float(P.subs(x, a))) < 1e-9
# product of (r+sqrt3) = product of (-(-sqrt3 - r)) = (+1)*P(-sqrt3) since 4 minus signs
assert abs(np.prod(roots + 3**0.5) - float(Pm)) < 1e-9

# --- 3. Solution 2: split even / odd powers, build the polynomial whose roots are r^2 ---------
E = y**2 - 8 * y + 1      # x^4 - 8x^2 + 1 with y = x^2
O = 3 * y - 2             # P(x) = E(x^2) - x * (3x^2 - 2)
assert sp.expand(E.subs(y, x**2) - x * O.subs(y, x**2) - P) == 0
# root r: r^4 - 8r^2 + 1 = r(3r^2 - 2); square both sides: E(y)^2 = y O(y)^2 with y = r^2
Q = sp.expand(E**2 - y * O**2)
assert sp.Poly(Q, y).LC() == 1 and sp.degree(Q, y) == 4
qroots = sorted(np.roots([float(c) for c in sp.Poly(Q, y).all_coeffs()]).real)
assert np.allclose(qroots, sorted(roots**2)), (qroots, sorted(roots**2))
E3, O3 = E.subs(y, 3), O.subs(y, 3)
assert E3 == -14 and O3 == 7
assert Q.subs(y, 3) == 196 - 147 == 49
print("Q(y) =", Q)

# --- 4. Traps -------------------------------------------------------------------------------
assert sp.expand(-Pp * Pm) == -49         # (A) a wrong minus sign on one factor
assert 147 == 3 * 7**2              # (C) only the root-three part, (7 root3)^2
assert 196 == 14**2                 # (D) only 14^2
assert 196 + 147 == 343             # (E) adding instead of subtracting
# naive Vieta-style shortcut people might try: (product of r)^2 - 3 = 1 - 3 = -2, not a choice
assert sp.Poly(P, x).all_coeffs()[-1] == 1 and 1 - 3 not in CHOICES

# --- 5. Variant: x^4 - 2x^3 - 6x^2 + x + 1, product of (r^2 - 2) = 31 -----------------------
V = x**4 - 2 * x**3 - 6 * x**2 + x + 1
vr = np.roots([1, -2, -6, 1, 1])
assert np.max(np.abs(vr.imag)) < 1e-12
vr = vr.real
assert abs(np.prod(vr**2 - 2) - 31) < 1e-9
s2 = sp.sqrt(2)
Vp, Vm = sp.expand(V.subs(x, s2)), sp.expand(V.subs(x, -s2))
assert Vp == -7 - 3 * s2 and Vm == -7 + 3 * s2
assert 4 - 12 + 1 == -7 and -4 * s2 + s2 == -3 * s2
assert sp.expand(Vp * Vm) == 49 - 18 == 31
print("variant roots:", sorted(vr))
print("OK")
