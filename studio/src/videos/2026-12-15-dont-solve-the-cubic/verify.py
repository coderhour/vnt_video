"""Checks for 2026-12-15-dont-solve-the-cubic (amc_practice_amc10_mock_test_template:c3-006).

r, s, t = the real roots of x^3 - 6x^2 + 8x - 2 = 0.
Find  sum 1/(r^2 - 5r + 3)^2.   Bank: correct_index 1 -> 11.
"""
from fractions import Fraction as F
import numpy as np
import sympy as sp

x, y = sp.symbols("x y")
P = x**3 - 6*x**2 + 8*x - 2
Q = x**2 - 5*x + 3
CHOICES = [8, 11, 19, 20, 35]

# --- the roots: three real, all irrational (no rational root among +-1, +-2) ---
roots = sorted(np.roots([1, -6, 8, -2]).real)
assert all(abs(np.roots([1, -6, 8, -2]).imag) < 1e-12)
assert len(roots) == 3
for c in (1, -1, 2, -2):
    assert P.subs(x, c) != 0
print("roots ~", [round(v, 4) for v in roots])          # 0.3249, 1.4608, 4.2143

# --- brute numeric answer ---
terms = [1 / (v*v - 5*v + 3)**2 for v in roots]
total = sum(terms)
print("terms ~", [round(v, 4) for v in terms], "total ~", total)
assert abs(total - 11) < 1e-9
assert CHOICES.index(11) == 1                            # matches correct_index 1
# hook: one fraction alone is over ten, the other two are less than one, total smaller than twenty
assert max(terms) > 10 and sorted(terms)[1] < 1 and total < 20

# --- exact: symmetric-function value with sympy (resultant-free check) ---
exact = sp.nsimplify(sum(sp.N(1 / Q.subs(x, rt)**2, 50) for rt in sp.Poly(P, x).nroots(n=50)))
assert exact == 11

# --- Solution 1: division ---
quo, rem = sp.div(P, Q, x)
assert sp.expand(quo - (x - 1)) == 0 and rem == 1         # P = (x-1)Q + 1
# division steps shown on screen
assert sp.expand(x*Q) == x**3 - 5*x**2 + 3*x
assert sp.expand((x - 1)*Q) == x**3 - 6*x**2 + 8*x - 3
# at a root: (r-1)Q(r) = -1  ->  1/Q(r) = 1 - r  ->  1/Q(r)^2 = (r-1)^2
for v in roots:
    assert abs((v - 1)*(v*v - 5*v + 3) + 1) < 1e-9
    assert abs(1/(v*v - 5*v + 3) - (1 - v)) < 1e-9
    assert abs(1/(v*v - 5*v + 3)**2 - (v - 1)**2) < 1e-9
# Vieta
e1, e2, e3 = 6, 8, 2
assert abs(sum(roots) - e1) < 1e-9
assert abs(roots[0]*roots[1] + roots[1]*roots[2] + roots[2]*roots[0] - e2) < 1e-9
sumsq = e1**2 - 2*e2
assert sumsq == 20 and abs(sum(v*v for v in roots) - 20) < 1e-9
assert e1**2 == 36 and 2*e2 == 16
ans1 = sumsq - 2*e1 + 3
assert ans1 == 11 and 2*e1 == 12

# --- Solution 2: shift y = x - 1 ---
Py = sp.expand(P.subs(x, y + 1))
Qy = sp.expand(Q.subs(x, y + 1))
assert Py == y**3 - 3*y**2 - y + 1
assert Qy == y**2 - 3*y - 1
# expansion rows shown on screen
assert sp.expand((y + 1)**3) == y**3 + 3*y**2 + 3*y + 1
assert sp.expand(-6*(y + 1)**2) == -6*y**2 - 12*y - 6
assert sp.expand(8*(y + 1)) == 8*y + 8
assert sp.expand((y+1)**2 - 5*(y+1) + 3) == y**2 - 3*y - 1
assert sp.expand(y*Qy + 1 - Py) == 0                     # Py = y*Qy + 1
# new roots y = r-1: sum 3, pair sum -1 -> squares 9 + 2 = 11
ys = [v - 1 for v in roots]
assert abs(sum(ys) - 3) < 1e-9
assert abs(ys[0]*ys[1] + ys[1]*ys[2] + ys[2]*ys[0] + 1) < 1e-9
assert 3**2 - 2*(-1) == 11

# --- traps (choice_notes) ---
assert sumsq - 2*e1 == 8                 # A: dropped the three ones
assert (e1**2 - e2) - 2*e1 + 3 == 19     # C: 36 - 8 = 28 (forgot the 2)
assert e1**2 - e2 == 28
assert sumsq == 20                       # D: stopped at the sum of squares
assert sumsq + 2*e1 + 3 == 35            # E: added the 12
# not the answer: forgot to square, sum of (1 - r)
assert 3 - e1 == -3 and -3 not in CHOICES

# --- Variant: same bottom, cubic x^3 - 7x^2 + 13x - 5 ---
PV = x**3 - 7*x**2 + 13*x - 5
qv, rv = sp.div(PV, Q, x)
assert sp.expand(qv - (x - 2)) == 0 and rv == 1           # PV = (x-2)Q + 1
assert sp.expand((x - 2)*Q) == x**3 - 7*x**2 + 13*x - 6
vroots = np.roots([1, -7, 13, -5])
assert all(abs(vroots.imag) < 1e-12)
vroots = sorted(vroots.real)
assert len(set(round(v, 6) for v in vroots)) == 3
for c in (1, -1, 5, -5):
    assert PV.subs(x, c) != 0
vtotal = sum(1/(v*v - 5*v + 3)**2 for v in vroots)
print("variant roots ~", [round(v, 4) for v in vroots], "total ~", vtotal)
assert abs(vtotal - 7) < 1e-9
vsumsq = 7**2 - 2*13
assert vsumsq == 23 and 4*7 == 28 and 3*4 == 12
assert vsumsq - 4*7 + 3*4 == 7
# variant by shift y = x - 2
assert sp.expand(PV.subs(x, y + 2)) == y**3 - y**2 - 3*y + 1
assert 1**2 - 2*(-3) == 7
assert vtotal != total

# --- thumb graph sample points ---
f = lambda v: v**3 - 6*v**2 + 8*v - 2
assert abs(f(-0.2) - (-3.848)) < 1e-9 and abs(f(4.6) - 5.176) < 1e-9
xmax = (12 - 48**0.5) / 6; xmin = (12 + 48**0.5) / 6
print("local max", round(xmax, 3), round(f(xmax), 3), "local min", round(xmin, 3), round(f(xmin), 3))
assert 1.0 < f(xmax) < 1.1 and -5.1 < f(xmin) < -5.0
print("all checks pass: answer 11 (B), variant 7")
