"""verify.py for 2026-11-30-quadratic-mirror-rule (amc_practice_amc10_algebra_template:c6-057).
Every number and identity the narration states is checked here. Run: python3 verify.py"""
from fractions import Fraction as F
from itertools import product
import sympy as sp

x, a, b, c = sp.symbols('x a b c')


def works(P):
    return sp.expand(P * P.subs(x, -x) - P.subs(x, x**2)) == 0


# --- main question: exact solve over the reals -------------------------------
P = a*x**2 + b*x + c
diff = sp.expand(P * P.subs(x, -x) - P.subs(x, x**2))
coeffs = sp.Poly(diff, x).all_coeffs()
sols = sp.solve(coeffs, [a, b, c], dict=True)
sols = [s for s in sols if s[a] != 0]
quads = sorted({sp.expand(P.subs(s)) for s in sols}, key=str)
expected = sorted([x**2, x**2 - x, x**2 + x + 1, x**2 - 2*x + 1], key=str)
assert quads == expected, quads
assert len(quads) == 4                      # answer 4 = choice D (index 3)
assert all(s[a].is_real and s[b].is_real and s[c].is_real for s in sols)

# brute force: half-integer grid in [-4, 4] finds exactly the same four
grid = [F(k, 2) for k in range(-8, 9)]
hits = [(A, B, C) for A, B, C in product(grid, repeat=3)
        if A != 0 and works(sp.Rational(A)*x**2 + sp.Rational(B)*x + sp.Rational(C))]
assert sorted(hits) == sorted([(1, 0, 0), (1, -1, 0), (1, 1, 1), (1, -2, 1)]), hits

# --- Solution 1 steps ---------------------------------------------------------
Pm = P.subs(x, -x)
assert sp.expand(Pm - (a*x**2 - b*x + c)) == 0                       # only the middle sign flips
assert sp.expand(P*Pm - ((a*x**2 + c)**2 - (b*x)**2)) == 0           # sum times difference
assert sp.expand((a*x**2 + c)**2 - (a**2*x**4 + 2*a*c*x**2 + c**2)) == 0
left = a**2*x**4 + (2*a*c - b**2)*x**2 + c**2
right = sp.expand(P.subs(x, x**2))
assert right == sp.expand(a*x**4 + b*x**2 + c)
# no odd powers survive on the left
assert sp.Poly(sp.expand(P*Pm), x).coeff_monomial(x**3) == 0
assert sp.Poly(sp.expand(P*Pm), x).coeff_monomial(x) == 0
assert set(sp.solve(a**2 - a, a)) == {0, 1}                          # a != 0 -> a = 1
assert set(sp.solve(c**2 - c, c)) == {0, 1}
# x^2: 2ac - b^2 = b, with a = 1: b^2 + b = 2c
assert sp.expand((2*a*c - b**2 - b).subs(a, 1) + (b**2 + b - 2*c)) == 0
assert sp.expand(b*(b + 1) - (b**2 + b)) == 0
assert set(sp.solve(b**2 + b, b)) == {0, -1}                         # case c = 0
assert sp.expand((b + 2)*(b - 1) - (b**2 + b - 2)) == 0
assert set(sp.solve(b**2 + b - 2, b)) == {-2, 1}                     # case c = 1
assert 2 * 2 == 4

# --- Solution 2: smart numbers ------------------------------------------------
# x = 0: P(0)^2 = P(0) -> c^2 = c
assert sp.expand(diff.subs(x, 0) - (c**2 - c)) == 0
# x = 1: P(1)P(-1) = P(1) <=> P(1) * (P(-1) - 1) = 0
P1, Pm1 = 1 + b + c, 1 - b + c
assert sp.expand(diff.subs({x: 1, a: 1}) - P1*(Pm1 - 1)) == 0
assert sp.solve(P1, b) == [-1 - c]
assert sp.solve(Pm1 - 1, b) == [c]
cands = sorted({(cv, bv) for cv in (0, 1) for bv in (-1 - cv, cv)})
assert cands == [(0, -1), (0, 0), (1, -2), (1, 1)]
for cv, bv in cands:
    assert works(x**2 + bv*x + cv)                                   # each candidate passes
# the worked check: (x-1)^2 (x+1)^2 = (x^2-1)^2 = P(x^2)
assert sp.expand((x - 1)**2 - (x**2 - 2*x + 1)) == 0
assert sp.expand((x - 1)**2 * (x + 1)**2 - (x**2 - 1)**2) == 0
assert sp.expand((x**2 - 1)**2 - (x**2 - 2*x + 1).subs(x, x**2)) == 0

# --- traps ---------------------------------------------------------------------
# B (2): keep only one value of c -> 2 polynomials
assert len([s for s in sols if s[c] == 1]) == 2 and len([s for s in sols if s[c] == 0]) == 2
# C (3): divide b^2 + b = 0 by b -> b = -1 only, x^2 is lost -> 3
assert sp.solve(sp.cancel((b**2 + b) / b), b) == [-1]
assert len(expected) - 1 == 3
# A (1): assume b = 0 -> b^2 + b = 2c forces c = 0 -> only x^2
assert sp.solve((b**2 + b - 2*c).subs(b, 0), c) == [0]
assert works(x**2) and works(x**2 - x)                               # but x^2 - x works too
# E (6): each case's equation in b is a quadratic -> at most 2 roots; 2 cases -> at most 4
for cv in (0, 1):
    assert sp.degree(b**2 + b - 2*cv, b) == 2

# --- variant: linear P(x) = ax + b, a != 0 -> answer 2 ------------------------
L = a*x + b
Lm = L.subs(x, -x)
assert sp.expand(Lm - (-a*x + b)) == 0
assert sp.expand(L*Lm - (b**2 - a**2*x**2)) == 0
assert sp.expand(L.subs(x, x**2) - (a*x**2 + b)) == 0
vdiff = sp.expand(L*Lm - L.subs(x, x**2))
vs = [s for s in sp.solve(sp.Poly(vdiff, x).all_coeffs(), [a, b], dict=True) if s[a] != 0]
lines = sorted({sp.expand(L.subs(s)) for s in vs}, key=str)
assert lines == sorted([-x, 1 - x], key=str), lines
assert all(s[a] == -1 for s in vs)                                   # a comes out negative
assert set(sp.solve(-a**2 - a, a)) == {0, -1}
assert works(-x) and works(1 - x)
vhits = [(A, B) for A, B in product(grid, repeat=2)
         if A != 0 and works(sp.Rational(A)*x + sp.Rational(B))]
assert sorted(vhits) == [(-1, 0), (-1, 1)], vhits

print("all checks pass: main answer 4 (choice D), variant answer 2")
