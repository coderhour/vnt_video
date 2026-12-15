"""Checks for 2026-12-15-parabola-in-a-parabola
(amc_practice_amc10_algebra_template:c1-616).

f(x) = x^2 + 4x + c. f(f(x)) = 0 has exactly two different real solutions
exactly when a < c < b. Find b - a. Bank: choice index 2 = 3.
"""
from fractions import Fraction as F
import sympy as sp

x, c, t = sp.symbols('x c t', real=True)


def count_ffx(cv, b=4):
    """Exact count of distinct real roots of f(f(x)) = 0 for f = x^2 + b x + cv (brute force)."""
    cv = sp.nsimplify(cv)
    f = lambda z: z**2 + b * z + cv
    p = sp.Poly(sp.expand(f(f(x))), x)
    return len(set(sp.real_roots(p)))


def count_by_lines(cv, b=4):
    """Outside-in count: roots r of f, then f(x) = r has 2/1/0 solutions vs the bottom."""
    cv = sp.nsimplify(cv)
    bottom = cv - sp.Rational(b * b, 4)
    roots = set(sp.solve(sp.Eq(x**2 + b * x + cv, 0), x))
    n = 0
    for r in roots:
        if not r.is_real:
            continue
        d = sp.simplify(r - bottom)
        n += 2 if d > 0 else (1 if d == 0 else 0)
    return n


# --- main question: sweep c, exact counts -----------------------------------
for cv in [F(k, 8) for k in range(-80, 60)]:  # c from -10 to 7.375
    n = count_ffx(cv)
    assert n == count_by_lines(cv), cv
    want = 4 if cv < 0 else 3 if cv == 0 else 2 if cv < 3 else 1 if cv == 3 else 0
    assert n == want, (cv, n, want)
# just inside / outside the ends
for cv, want in ((F(1, 1000), 2), (3 - F(1, 1000), 2), (F(-1, 1000), 4), (3 + F(1, 1000), 0)):
    assert count_ffx(cv) == want, cv
# the staircase used in Solution 2 and the hook (4, 3, 2, 1, 0)
assert [count_ffx(v) for v in (-5, 0, 2, 3, 4, 5)] == [4, 3, 2, 1, 0, 0]

answer = 3 - 0
choices = [1, 2, 3, 4, 5]
assert choices[2] == answer == 3

# --- Solution 1 algebra -----------------------------------------------------
assert sp.expand((x + 2) ** 2 + c - 4 - (x**2 + 4 * x + c)) == 0
# t = sqrt(4 - c): roots -2 +- t, bottom c - 4 = -t^2
assert sp.expand((-2 + t) ** 2 + 4 * (-2 + t) + (4 - t**2)) == 0
assert sp.expand((-2 - t) ** 2 + 4 * (-2 - t) + (4 - t**2)) == 0
# high line above bottom: -2 + t > -t^2  <=>  t^2 + t - 2 > 0, = (t - 1)(t + 2)
assert sp.expand((t - 1) * (t + 2) - (t**2 + t - 2)) == 0
# low line below bottom: -2 - t < -t^2  <=>  t^2 - t - 2 < 0, = (t - 2)(t + 1)
assert sp.expand((t - 2) * (t + 1) - (t**2 - t - 2)) == 0
# 1 < t < 2 -> 1 < 4 - c < 4 -> 0 < c < 3
assert (4 - 1**2, 4 - 2**2) == (3, 0)

# --- Solution 2: boundaries where the bottom value is itself a root ------------
bnd = sp.expand((c - 4) ** 2 + 4 * (c - 4) + c)
assert bnd == c**2 - 3 * c and sp.factor(bnd) == c * (c - 3)
assert set(sp.solve(bnd, c)) == {0, 3}
# expansion shown on screen: c^2 - 8c + 16 + 4c - 16 + c
assert sp.expand((c - 4) ** 2) == c**2 - 8 * c + 16
# test values
assert set(sp.solve(x**2 + 4 * x - 5, x)) == {1, -5}           # c = -5, bottom -9
ff0 = sp.expand((x**2 + 4 * x) ** 2 + 4 * (x**2 + 4 * x))
assert set(sp.solve(ff0, x)) == {0, -4, -2}                     # c = 0: three solutions
assert set(sp.solve(x**2 + 4 * x + 2, x)) == {-2 + sp.sqrt(2), -2 - sp.sqrt(2)}  # c = 2, bottom -2
assert set(sp.solve(x**2 + 4 * x + 3, x)) == {-1, -3}           # c = 3, bottom -1
ff3 = sp.expand((x**2 + 4 * x + 3) ** 2 + 4 * (x**2 + 4 * x + 3) + 3)
assert {r for r in sp.solve(ff3, x) if r.is_real} == {-2}
assert count_ffx(4) == 0 and count_ffx(F(15, 4)) == 0           # c >= 4: none
# c = 4: only root of f is -2, but f >= 0 never reaches it
assert sp.solve(x**2 + 4 * x + 4, x) == [-2]

# --- wrong choices (worded as "what you'd get if") -----------------------------
# A = 1: length of the t-range 1 < t < 2
assert 2 - 1 == 1
# B = 2: the number of solutions asked for, not a length
# D = 4: only "low line misses" (t < 2 -> c > 0) plus "f has roots" (c < 4): 0 < c < 4
assert 4 - 0 == 4
for cv in (F(13, 4), F(7, 2), F(15, 4)):
    assert count_ffx(cv) == 0  # between 3 and 4 both lines miss
# E = 5: using c (the y-intercept) as the lowest value instead of c - 4
#   high: -2 + t > 4 - t^2 <=> (t - 2)(t + 3) > 0 <=> t > 2 <=> c < 0
#   low:  -2 - t < 4 - t^2 <=> (t - 3)(t + 2) < 0 <=> t < 3 <=> c > -5
assert sp.factor(t**2 + t - 6) == (t - 2) * (t + 3)
assert sp.factor(t**2 - t - 6) == (t - 3) * (t + 2)
assert (4 - 3**2, 4 - 2**2) == (-5, 0) and 0 - (-5) == 5
assert (x**2 + 4 * x + c).subs(x, 0) == c

# --- variant: f(x) = x^2 + c -> b - a = 1 (c between -1 and 0) ------------------
for cv in [F(k, 16) for k in range(-48, 24)]:
    n = count_ffx(cv, b=0)
    assert n == count_by_lines(cv, b=0), cv
    want = 4 if cv < -1 else 3 if cv == -1 else 2 if cv < 0 else 1 if cv == 0 else 0
    assert n == want, (cv, n, want)
assert set(sp.solve(c**2 + c, c)) == {-1, 0}
# t = sqrt(-c): roots t and -t, bottom -t^2; t > -t^2 always; -t < -t^2 <=> t < 1
assert sp.factor(t**2 - t) == t * (t - 1)
assert count_ffx(F(-1, 4), b=0) == 2  # roots 1/2, -1/2, bottom -1/4

# --- figure: c = 2 plot used on screen ----------------------------------------
# f(x) = (x+2)^2 - 2 ; roots ~ -0.586, -3.414 ; bottom (-2, -2)
r_hi, r_lo = -2 + 2**0.5, -2 - 2**0.5
assert abs(r_hi + 0.586) < 1e-3 and abs(r_lo + 3.414) < 1e-3
# high line y = r_hi meets the parabola at x = -2 +- sqrt(r_hi + 2) ~ -0.81, -3.19
assert abs((-2 + (r_hi + 2) ** 0.5) + 0.811) < 1e-3

print('all checks pass: b - a =', answer, '(choice C); variant answer = 1')
