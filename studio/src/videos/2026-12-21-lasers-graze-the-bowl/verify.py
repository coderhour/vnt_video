"""Checks for 2026-12-21-lasers-graze-the-bowl (amc_practice_amc10_mixed_template:c1-657).
P = (-1, -2), parabola y = x^2 + 2x + 3. Tangent lines from P touch at A, B. Area of PAB = 16 (choice E)."""
from fractions import Fraction as F
import sympy as sp

x, m, u = sp.symbols('x m u', real=True)
choices = [4, 6, 8, 12, 16]
correct_index = 4

def parab(t):
    return t * t + 2 * t + 3

P = (-1, -2)

# --- brute force: scan slopes, count meeting points of y = m(x+1) - 2 with the parabola ---
def meetings(slope):
    # x^2 + (2 - slope) x + (5 - slope) = 0
    b, c = 2 - slope, 5 - slope
    return b * b - 4 * c  # >0 two, =0 one, <0 none

tangent_slopes = [s for s in range(-50, 51) if meetings(s) == 0]
assert tangent_slopes == [-4, 4], tangent_slopes
# fine scan: no non-integer tangent slope (disc = m^2 - 16 only zero at +-4)
for k in range(-5000, 5001):
    s = F(k, 100)
    if meetings(s) == 0:
        assert s in (-4, 4)

# --- Solution 1: discriminant ---
eq = sp.expand(x**2 + 2*x + 3 - (m*(x + 1) - 2))
assert eq == sp.expand(x**2 + (2 - m)*x + (5 - m))
disc = sp.expand((2 - m)**2 - 4*(5 - m))
assert disc == m**2 - 16
assert set(sp.solve(disc, m)) == {-4, 4}
# double root x = -b/(2a) = (m - 2)/2
touch = {}
for s in (4, -4):
    xr = F(s - 2, 2)
    assert sp.solve(eq.subs(m, s), x) == [xr]  # single (double) root
    touch[s] = (xr, parab(xr))
assert touch[4] == (1, 6) and touch[-4] == (-3, 6)
B, A = touch[4], touch[-4]

def area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (r[0]-p[0])*(q[1]-p[1])) / F(2)

ans = area(P, A, B)
assert ans == 16
base = B[0] - A[0]; height = A[1] - P[1]
assert (base, height) == (4, 8) and F(1, 2) * base * height == 16
assert choices.index(ans) == correct_index

# tangency sanity: lines y = +-4(x+1) - 2 never go above the parabola (touch only once)
for k in range(-800, 801):
    t = F(k, 100)
    for s in (4, -4):
        assert parab(t) - (s * (t + 1) - 2) >= 0

# --- Solution 2: complete the square, u = x + 1 ---
assert sp.expand((x + 1)**2 + 2) == x**2 + 2*x + 3      # vertex (-1, 2), P straight below
eq2 = sp.expand(u**2 + 2 - (m*u - 2))
assert eq2 == sp.expand(u**2 - m*u + 4)
assert sp.expand((u - 2)**2) == u**2 - 4*u + 4 and sp.expand((u + 2)**2) == u**2 + 4*u + 4
assert 2**2 + 2 == 6
# mirror rule: P is 4 below the vertex, touch points 4 above it
assert 2 - P[1] == 4 and A[1] - 2 == 4
# general mirror rule: y = a u^2 + c, P = (0, c - k): touch height c + k (a > 0, k > 0)
a_, c_, k_ = sp.symbols('a c k', positive=True)
mm = sp.symbols('mm', real=True)
q = a_*u**2 + c_ - (mm*u + c_ - k_)          # a u^2 - mm u + k
sols = sp.solve(sp.Eq(mm**2 - 4*a_*k_, 0), mm)
for s in sols:
    ur = s / (2*a_)
    assert sp.simplify(q.subs(mm, s).subs(u, ur)) == 0
    assert sp.simplify(a_*ur**2 + c_ - (c_ + k_)) == 0

# --- traps ---
assert F(1, 2) * 4 * 2 == 4     # A: height 2 (only the part below the x-axis)
assert F(1, 2) * 4 * 3 == 6     # B: height 3 (vertex read as y = 3, the "+3")
assert F(1, 2) * 4 * 4 == 8     # C: height from the vertex (6 - 2 = 4)
assert F(1, 2) * 4 * 6 == 12    # D: height 6 (only the part above the x-axis)
assert 6 + 2 == 8

# --- variant: P = (2, -6), y = x^2 - 4x + 7 = (x - 2)^2 + 3 ---
assert sp.expand((x - 2)**2 + 3) == x**2 - 4*x + 7
Pv = (2, -6)
eqv = sp.expand(x**2 - 4*x + 7 - (m*(x - 2) - 6))
discv = sp.expand(sp.Poly(eqv, x).all_coeffs()[1]**2 - 4*sp.Poly(eqv, x).all_coeffs()[2])
assert discv == m**2 - 36
assert sp.expand((u - 2)**0 * (u**2 + 3 - (m*u - 6))) == u**2 - m*u + 9
assert sp.expand((u - 3)**2) == u**2 - 6*u + 9
assert sp.expand((u + 3)**2) == u**2 + 6*u + 9  # m = -6
assert sorted(2 + k for k in (-3, 3)) == [-1, 5]  # u = +-3 -> x = 2 -+ 3
pts = sorted((F(s + 4, 2), F(s + 4, 2)**2 - 4*F(s + 4, 2) + 7) for s in (6, -6))
assert pts == [(-1, 12), (5, 12)], pts
assert 3 - Pv[1] == 9 and pts[0][1] - 3 == 9
av = area(Pv, pts[0], pts[1])
assert av == 54 and (pts[1][0] - pts[0][0], pts[0][1] - Pv[1]) == (6, 18)
# brute force the variant slopes too
assert [s for s in range(-50, 51) if (s + 4)**2 - 4*(13 + 2*s) == 0] == [-6, 6]

# trap B: choice C's slip (height from the vertex) with the vertex misread at 3: 6 - 3 = 3, area 6
assert F(1, 2) * 4 * (6 - 3) == 6

# --- figure check: tangent lines not perpendicular (angle APB not 90) ---
vA = (A[0]-P[0], A[1]-P[1]); vB = (B[0]-P[0], B[1]-P[1])
assert vA[0]*vB[0] + vA[1]*vB[1] != 0
print("all checks pass: area 16 (E); variant 54")
