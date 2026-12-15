"""Checks for 2026-12-15-inverse-meets-twice (amc_practice_amc10_algebra_template:c6-060).

f(x) = x^2 - 2x + k on x >= 1, f^{-1} its inverse. The graphs meet in exactly two points exactly when a <= k < b.
Answer: a = 2, b = 9/4, a + b = 17/4 (choice C, correct_index 2).
Variant: f(x) = x^2 - 4x + k on x >= 2 -> 6 <= k < 25/4, a + b = 49/4.
"""
from fractions import Fraction as F
import numpy as np
import sympy as sp

x, y, K = sp.symbols('x y k', real=True)


def meet_points(k, p, d):
    """Brute force: every point (x, y) on BOTH graphs, f(x) = x^2 - p x + k on x >= d.
    On y = f(x): x >= d. On y = f^{-1}(x): f(y) = x with y >= d. No y = x shortcut is used."""
    k = sp.Rational(F(k).numerator, F(k).denominator)
    f = lambda t: t**2 - p*t + k
    out = []
    # y = f(x) and x = f(y)  ->  x = f(f(x)); exact real roots (CRootOf), duplicates collapsed
    for r in sorted(set(sp.real_roots(sp.Poly(f(f(x)) - x, x)))):
        if r >= d and f(r) >= d:  # x in f's domain, y = f(x) in f's domain (= range of f^{-1})
            out.append((sp.N(r, 40), sp.N(f(r), 40)))
    return out


def count(k, p=2, d=1):
    """Exact count (sympy CRootOf), used at the key k values."""
    return len(meet_points(k, p, d))


def count_num(k, p=2, d=1):
    """Fast numeric version of the same brute force, for the fine sweep.
    Grid points are kept 1/400 apart from tangency, so a 1e-7 tolerance is safe."""
    k = float(k)
    # f(f(x)) - x with f(t) = t^2 - p t + k, expanded by numpy polynomial algebra
    fpoly = np.poly1d([1, -p, k])
    q = np.polyval(fpoly, fpoly) - np.poly1d([1, 0])
    pts = []
    for r in q.r:
        if abs(r.imag) > 1e-7:
            continue
        r = r.real
        if r >= d - 1e-9 and fpoly(r) >= d - 1e-9:
            if not any(abs(r - t) < 1e-6 for t in pts):
                pts.append(r)
    return len(pts)


# --- main question -----------------------------------------------------------
# sweep k on a fine grid: count is 2 exactly on [2, 9/4)
grid = [F(i, 400) for i in range(-400, 1601)]  # -1 .. 4 in steps of 1/400
twos = [k for k in grid if count_num(k) == 2]
assert min(twos) == 2 and max(twos) < F(9, 4) and max(twos) == F(9, 4) - F(1, 400), (min(twos), max(twos))
assert all(F(2) <= k < F(9, 4) for k in twos)
assert len(twos) == 100  # every grid point of [2, 9/4)
# exact endpoints
assert count(2) == 2 and count(F(9, 4)) == 1 and count(F(9, 4) - F(1, 10**6)) == 2 and count(2 - F(1, 10**6)) == 1
# every meeting point lies on y = x (increasing f), for many k
for k in grid[::50]:
    for (px, py) in meet_points(k, 2, 1):
        assert abs(px - py) < 1e-20, (k, px, py)
a, b = F(2), F(9, 4)
assert a + b == F(17, 4)
choices = [F(13, 4), F(15, 4), F(17, 4), F(9, 2), F(19, 4)]
assert choices.index(a + b) == 2  # correct_index

# k = 2: meeting points (1, 1) and (2, 2); (1, 1) is the START of both curves
assert [(round(float(px), 9), round(float(py), 9)) for px, py in meet_points(2, 2, 1)] == [(1.0, 1.0), (2.0, 2.0)]
# k = 9/4: touching, one point (3/2, 3/2)
assert [round(float(px), 9) for px, _ in meet_points(F(9, 4), 2, 1)] == [1.5]
# k = 2.1 (example inside): two points
assert count(F(21, 10)) == 2

# Solution 1: f(x) = x  ->  x^2 - 3x + k = 0, roots (3 +- sqrt(9 - 4k)) / 2
g = x**2 - 3*x + K
assert sp.expand((x**2 - 2*x + K) - x - g) == 0
assert sp.expand(sp.discriminant(g, x) - (9 - 4*K)) == 0
# smaller root >= 1  <=>  sqrt(9-4k) <= 1  <=>  9 - 4k <= 1  <=>  k >= 2
for k in grid:
    disc = 9 - 4*k
    if disc > 0:
        small = (3 - sp.sqrt(disc)) / 2
        assert (small >= 1) == (k >= 2)
# Solution 2: k = 3x - x^2 (the hill). h(1) = 2, peak h(3/2) = 9/4, h(2) = 2, h(3) = 0
h = lambda t: 3*t - t**2
assert h(1) == 2 and h(F(3, 2)) == F(9, 4) and h(2) == 2 and h(3) == 0
# horizontal line y = k crosses the hill on x >= 1 exactly twice  <=>  2 <= k < 9/4  (same as brute force)
for k in grid:
    xs = np.roots([1, -3, float(k)])  # 3x - x^2 = k
    on = {round(r.real, 9) for r in xs if abs(r.imag) < 1e-12 and r.real >= 1 - 1e-12}
    assert (len(on) == 2) == (count_num(k) == 2) == (F(2) <= k < F(9, 4)), k

# Inverse formula: f^{-1}(x) = 1 + sqrt(x - k + 1) for x >= k - 1
for k in [F(2), F(21, 10)]:
    for t in [F(1), F(3, 2), F(2), F(5)]:
        ft = t*t - 2*t + k
        assert sp.simplify(1 + sp.sqrt(ft - k + 1) - t) == 0

# --- traps ---------------------------------------------------------------------
# 13/4 = 1 + 9/4: the "product >= 1, sum >= 2" shortcut gives k >= 1. At k = 1 only ONE meeting point.
assert F(1) + F(9, 4) == F(13, 4)
r1, r2 = sp.solve(x**2 - 3*x + 1, x)
assert {sp.simplify(r1*r2), sp.simplify(r1 + r2)} == {1, 3}
assert count(1) == 1
assert sorted(round(float(sp.N(r)), 2) for r in (r1, r2)) == [0.38, 2.62]
# the shortcut is not enough: product >= 1 and sum >= 2 can hold with a root below 1
# 15/4 = 3/2 + 9/4: lower end 3/2 (the vertex's x). At k = 3/2 only ONE meeting point.
assert F(3, 2) + F(9, 4) == F(15, 4)
assert count(F(3, 2)) == 1
assert sorted(round(float(sp.N(r)), 2) for r in sp.solve(x**2 - 3*x + F(3, 2), x)) == [0.63, 2.37]
# 9/2 = 2 * 9/4: multiplying a and b instead of adding
assert F(2) * F(9, 4) == F(9, 2)
# 19/4 = 5/2 + 9/4: a lower end of 5/2 is above b = 9/4, and k = 5/2 gives NO meeting point
assert F(5, 2) + F(9, 4) == F(19, 4) and F(5, 2) > F(9, 4)
assert count(F(5, 2)) == 0
# Forgetting the domain x >= 1 entirely: a = -infinity (no lower end): k = 0 has two roots 0 and 3 but only one counts
assert count(0) == 1

# --- variant ------------------------------------------------------------------
# f(x) = x^2 - 4x + k on x >= 2 (increasing). f(x) = x -> x^2 - 5x + k = 0, both roots >= 2.
# hill k = 5x - x^2: h(2) = 6, peak h(5/2) = 25/4.  6 <= k < 25/4, a + b = 49/4.
grid2 = [F(i, 400) for i in range(1600, 3201)]  # 4 .. 8
twos2 = [k for k in grid2 if count_num(k, 4, 2) == 2]
assert min(twos2) == 6 and max(twos2) == F(25, 4) - F(1, 400) and len(twos2) == 100
assert count(6, 4, 2) == 2 and count(F(25, 4), 4, 2) == 1 and count(6 - F(1, 10**6), 4, 2) == 1
h2 = lambda t: 5*t - t**2
assert h2(2) == 6 and h2(F(5, 2)) == F(25, 4) and h2(3) == 6
assert [(round(float(px), 9), round(float(py), 9)) for px, py in meet_points(6, 4, 2)] == [(2.0, 2.0), (3.0, 3.0)]
assert F(6) + F(25, 4) == F(49, 4)
print("all checks pass: a + b = 17/4 (choice C); variant a + b = 49/4")
