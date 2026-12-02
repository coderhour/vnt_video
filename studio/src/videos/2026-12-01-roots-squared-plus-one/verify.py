"""Checks for 2026-12-01-roots-squared-plus-one (amc_practice_amc10_mixed_template:c2-003).

x^3 - 2x^2 + 3x - 1 has roots a, b, c. Find 1/(a^2+1) + 1/(b^2+1) + 1/(c^2+1).
Answer 4/5 (choice C, correct_index 2). Variant: x^3 - 2x^2 + x - 1 -> 4.
Run: python3 verify.py
"""
from fractions import Fraction as F
import sympy as sp

x, z = sp.symbols("x z")
CHOICES = [F(1, 5), F(3, 5), F(4, 5), F(6, 5), F(9, 5)]
CORRECT_INDEX = 2


def C(expr):
    return complex(sp.N(expr, 50))


def numeric_sum(poly):
    roots = sp.Poly(poly, x).nroots(n=40)
    return sp.N(sum(1 / (r**2 + 1) for r in roots), 40), roots


def exact_sum(poly):
    """Exact value via RootSum (independent of the Vieta work)."""
    return sp.nsimplify(sp.simplify(sp.RootSum(sp.Poly(poly, x), sp.Lambda(x, 1 / (x**2 + 1)))))


def vieta_way(e1, e2, e3):
    """Solution 1: symmetric sums of the squares, then a common denominator."""
    s1 = e1 * e1 - 2 * e2          # a^2 + b^2 + c^2
    s2 = e2 * e2 - 2 * e1 * e3     # a^2b^2 + b^2c^2 + c^2a^2
    s3 = e3 * e3                   # a^2b^2c^2
    bottom = s3 + s2 + s1 + 1      # (a^2+1)(b^2+1)(c^2+1)
    top = s2 + 2 * s1 + 3          # sum of the three bracket pairs
    return s1, s2, s3, top, bottom, F(top, bottom)


def shifted_poly(odd_coef, even_lhs, even_rhs_const):
    """Solution 2 for x^3 + k x = m x^2 + n: with a^2 = z - 1,
    a (z - 1 + k) = m (z - 1) + n, square: (z-1)(z-1+k)^2 = (m(z-1)+n)^2."""
    lhs = (z - 1) * (z - 1 + odd_coef) ** 2
    rhs = (even_lhs * (z - 1) + even_rhs_const) ** 2
    return sp.expand(lhs - rhs)


# ---------- main question ----------
P = x**3 - 2 * x**2 + 3 * x - 1
val, roots = numeric_sum(P)
assert abs(C(val) - 0.8) < 1e-25, val
assert exact_sum(P) == sp.Rational(4, 5)
# exactly one real root, two complex ones; no root is +-i (bottoms are never 0)
assert sum(1 for r in roots if abs(sp.im(r)) < 1e-25) == 1
assert P.subs(x, sp.I) != 0 and P.subs(x, -sp.I) != 0
assert sp.expand(P.subs(x, sp.I)) == 1 + 2 * sp.I and sp.expand(P.subs(x, -sp.I)) == 1 - 2 * sp.I

# Vieta
e1, e2, e3 = 2, 3, 1
assert abs(C(sum(roots)) - e1) < 1e-25
assert abs(C(roots[0] * roots[1] + roots[1] * roots[2] + roots[2] * roots[0]) - e2) < 1e-25
assert abs(C(roots[0] * roots[1] * roots[2]) - e3) < 1e-25

s1, s2, s3, top, bottom, ans = vieta_way(e1, e2, e3)
assert (s1, s2, s3) == (-2, 5, 1), (s1, s2, s3)
assert abs(C(sum(r**2 for r in roots)) - s1) < 1e-25
a2 = [r**2 for r in roots]
assert abs(C(a2[0] * a2[1] + a2[1] * a2[2] + a2[2] * a2[0]) - s2) < 1e-25
assert (bottom, top) == (5, 4) and ans == F(4, 5)
# bottom = product of the brackets (also |P(i)|^2 = 1^2 + 2^2)
assert abs(C(sp.prod([r**2 + 1 for r in roots])) - 5) < 1e-25
assert ans == CHOICES[CORRECT_INDEX]

# identity used on screen: (ab+bc+ca)^2 = sum a^2b^2 + 2abc(a+b+c)
a, b, c = sp.symbols("a b c")
assert sp.expand((a * b + b * c + c * a) ** 2 - (a**2 * b**2 + b**2 * c**2 + c**2 * a**2 + 2 * a * b * c * (a + b + c))) == 0
assert sp.expand((a**2 + 1) * (b**2 + 1) * (c**2 + 1) - (a**2 * b**2 * c**2 + (a**2 * b**2 + b**2 * c**2 + c**2 * a**2) + (a**2 + b**2 + c**2) + 1)) == 0
top_sym = (b**2 + 1) * (c**2 + 1) + (a**2 + 1) * (c**2 + 1) + (a**2 + 1) * (b**2 + 1)
assert sp.expand(top_sym - ((a**2 * b**2 + b**2 * c**2 + c**2 * a**2) + 2 * (a**2 + b**2 + c**2) + 3)) == 0

# Solution 2: a^3 + 3a = 2a^2 + 1 ; z = a^2 + 1 ; a(z+2) = 2z - 1 ; (z-1)(z+2)^2 = (2z-1)^2
assert sp.expand(sp.expand((z - 1) * (z + 2) ** 2)) == z**3 + 3 * z**2 - 4
assert sp.expand((2 * z - 1) ** 2) == 4 * z**2 - 4 * z + 1
Q = shifted_poly(3, 2, 1)
assert Q == z**3 - z**2 + 4 * z - 5, Q
# its roots are exactly a^2+1, b^2+1, c^2+1 (three different values)
zs = [r**2 + 1 for r in roots]
for zz in zs:
    assert abs(C(Q.subs(z, zz))) < 1e-25
assert min(abs(C(zs[i] - zs[j])) for i in range(3) for j in range(i + 1, 3)) > 0.1
assert abs(C(sp.expand(sp.prod([z - zz for zz in zs]))
                   .subs(z, 7) - Q.subs(z, 7))) < 1e-25
# Vieta on Q: pair sum 4, product 5 -> 4/5
assert sp.Poly(Q, z).all_coeffs() == [1, -1, 4, -5]
assert F(4, 5) == ans

# ---------- traps ----------
assert F(1, bottom) == CHOICES[0]                     # A: 1 / product of bottoms
assert F(3, bottom) == CHOICES[1]                     # B: only the three ones on top
assert F(s2 + s1 + 3, bottom) == CHOICES[3]           # D: each square once, not twice
assert F(2 * s2 + 2 * s1 + 3, bottom) == CHOICES[4]   # E: each pair product twice too
assert (5 - 2 + 3, 10 - 4 + 3) == (6, 9)

# ---------- variant: x^3 - 2x^2 + x - 1 ----------
V = x**3 - 2 * x**2 + x - 1
vval, vroots = numeric_sum(V)
assert abs(C(vval) - 4) < 1e-25
assert exact_sum(V) == 4
vs = vieta_way(2, 1, 1)
assert vs[:5] == (2, -3, 1, 4, 1) and vs[5] == 4, vs
# Solution 2 on the variant: a^3 + a = 2a^2 + 1 -> a z = 2z - 1 -> (z-1) z^2 = (2z-1)^2
VQ = shifted_poly(1, 2, 1)
assert VQ == z**3 - 5 * z**2 + 4 * z - 1, VQ
for r in vroots:
    assert abs(C(VQ.subs(z, r**2 + 1))) < 1e-25
assert V.subs(x, sp.I) != 0

print("all checks pass: answer 4/5 (choice C); variant answer 4")
