"""Checks for 2026-12-15-two-roots-straight-down (amc_practice_amc10_algebra_template:c2-059).
min over real s of sqrt((2s-3)^2+(s^2-5)^2) + sqrt(4s^2+(s^2-1)^2)  -> 6 at s = 3/2 (choice C)."""
from fractions import Fraction as Fr
from math import sqrt, isclose
import sympy as sp

def f(s):
    return sqrt((2*s-3)**2 + (s*s-5)**2) + sqrt(4*s*s + (s*s-1)**2)

# --- brute force: fine grid, then refine
best = min((f(i/10000), i/10000) for i in range(-100000, 100001))
lo = best[1]
best = min((f(lo + j/1e6), lo + j/1e6) for j in range(-2000, 2001))
print("numeric min", best)
assert isclose(best[0], 6, abs_tol=1e-9) and isclose(best[1], 1.5, abs_tol=1e-3)
CHOICES = [4, 5, 6, 7, 8]; CORRECT = 2
assert CHOICES[CORRECT] == 6

S = sp.symbols('s', real=True)
# --- Solution 1: second root is a perfect square
assert sp.expand((S**2-1)**2) == S**4 - 2*S**2 + 1
assert sp.expand(4*S**2 + (S**2-1)**2) == S**4 + 2*S**2 + 1 == sp.expand((S**2+1)**2)
# first root >= |s^2-5| >= 5 - s^2, so total >= 6 for every s
for i in range(-5000, 5001):
    s = i/500
    assert sqrt((2*s-3)**2 + (s*s-5)**2) >= abs(s*s-5) - 1e-12 >= 5 - s*s - 1e-12
    assert f(s) >= 6 - 1e-12
# equality at s = 3/2
s = Fr(3, 2)
assert 2*s - 3 == 0 and s*s == Fr(9, 4) and 5 - s*s == Fr(11, 4) and s*s + 1 == Fr(13, 4)
assert Fr(11, 4) + Fr(13, 4) == Fr(24, 4) == 6
assert f(1.5) == 6.0

# --- Solution 2: P = (2s, s^2) on y = x^2/4; A = (3,5); floor y = -1
x = 2*S
assert sp.simplify((S**2) - x**2/4) == 0
# second root = height of P above y = -1 = s^2 + 1 (>0)
# straight down from A: 5 - (-1) = 6 ; vertical x=3 meets curve at y = 9/4 (below A, so the drop passes through the curve)
assert Fr(3)**2/4 == Fr(9, 4) < 5 and 5 - (-1) == 6
# path A->P->floor >= vertical drop for any P (|PA| >= 5 - y_P, height = y_P + 1)

# --- Trap A (4): reading the second root as s^2 - 1: (5 - s^2) + (s^2 - 1) = 4
assert sp.expand((5 - S**2) + (S**2 - 1)) == 4
# --- Trap B (5): second root = distance P to F(0,1); |AF| = 5 but segment AF never meets the curve
assert sp.expand((x-0)**2 + (S**2-1)**2) == sp.expand(4*S**2 + (S**2-1)**2)
assert (3-0)**2 + (5-1)**2 == 25
for i in range(0, 1001):
    t = i/1000
    px, py = 3*t, 1 + 4*t           # point on segment F->A
    assert py - px*px/4 > 0.99       # strictly above the curve y = x^2/4 (min gap 1 at F)
assert best[0] > 5 + 0.9
# --- Traps D, E (7, 8): s = 0 gives sqrt(34) + 1 < 7
assert isclose(f(0), sqrt(34) + 1) and 25 < 34 < 36 and f(0) < 7
print("f(0) =", round(f(0), 3), " f(1) =", round(f(1), 3))

# --- Variant: sqrt((4s-8)^2+(s^2-5)^2) + sqrt(16s^2+(s^2-4)^2) -> 9 at s = 2
def g(s):
    return sqrt((4*s-8)**2 + (s*s-5)**2) + sqrt(16*s*s + (s*s-4)**2)
assert sp.expand(16*S**2 + (S**2-4)**2) == S**4 + 8*S**2 + 16 == sp.expand((S**2+4)**2)
assert sp.expand((S**2-4)**2) == S**4 - 8*S**2 + 16
vb = min((g(i/10000), i/10000) for i in range(-100000, 100001))
print("variant numeric min", vb)
assert isclose(vb[0], 9, abs_tol=1e-6) and isclose(vb[1], 2, abs_tol=1e-3)
assert g(2) == 9.0 and sqrt((4*2-8)**2 + (4-5)**2) == 1 and 2*2 + 4 == 8
# variant geometry: P=(4s, s^2) on y = x^2/16, A=(8,5), floor y=-4: 5+4 = 9; curve at x=8 is y=4 < 5
assert Fr(64, 16) == 4 < 5
print("all checks pass: answer 6 (C), variant 9")
