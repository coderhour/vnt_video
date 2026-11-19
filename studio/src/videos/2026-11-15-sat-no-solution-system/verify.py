"""Verify every number in the SAT no-solution-system video (run: python3 verify.py)."""
from fractions import Fraction as F
import sympy as sp

a, k, x, y = sp.symbols("a k x y")


def kind(eqs):
    """'none' / 'one' / 'infinite' for a 2x2 linear system (list of sympy Eq in x, y)."""
    A, b = sp.linear_eq_to_matrix(eqs, [x, y])
    rA, rAb = A.rank(), A.row_join(b).rank()
    if rA < rAb:
        return "none"
    return "one" if rA == 2 else "infinite"


def system(av):
    return [sp.Eq(av * x + 4 * y, 10), sp.Eq(3 * x + (av - 4) * y, 5)]


# --- Main question: ax + 4y = 10, 3x + (a-4)y = 5, no solution ---
choices = [-6, -2, 2, 6]
assert choices[1] == -2                                      # correct_index 1
assert [c for c in choices if kind(system(c)) == "none"] == [-2]
# brute force over a in steps of 1/4 from -20 to 20: only a = -2 gives no solution
grid = [F(n, 4) for n in range(-80, 81)]
assert [g for g in grid if kind(system(sp.Rational(g.numerator, g.denominator))) == "none"] == [-2]
assert [g for g in grid if kind(system(sp.Rational(g.numerator, g.denominator))) == "infinite"] == [6]
assert kind(system(4)) == "one"                              # a = 4 (vertical 2nd line) is harmless
assert kind(system(6)) == "infinite" and kind(system(-6)) == "one" and kind(system(2)) == "one"

# Solution 1: slope-intercept form (a != 4)
s1 = sp.solve(sp.Eq(a * x + 4 * y, 10), y)[0]
s2 = sp.solve(sp.Eq(3 * x + (a - 4) * y, 5), y)[0]
assert sp.simplify(s1 - (-a / 4 * x + F(5, 2))) == 0           # y = -a/4 x + 5/2
assert sp.simplify(s2 - (-3 / (a - 4) * x + 5 / (a - 4))) == 0  # y = -3/(a-4) x + 5/(a-4)
# slopes equal: a/4 = 3/(a-4) -> a(a-4) = 12 -> a^2 - 4a - 12 = 0 -> (a-6)(a+2)
assert sp.expand(a * (a - 4) - 12) == a**2 - 4 * a - 12
assert sp.factor(a**2 - 4 * a - 12) == (a - 6) * (a + 2)
assert (-6) * 2 == -12 and -6 + 2 == -4                      # "multiply to -12, add to -4"
assert sorted(sp.solve(sp.Eq(a / 4, 3 / (a - 4)), a)) == [-2, 6]
# intercepts: first is 5/2; second 5/(a-4)
assert F(5, 6 - 4) == F(5, 2)                                # a = 6: same intercept -> same line
assert F(5, -2 - 4) == F(-5, 6)                              # a = -2: -5/6, different
# a = -2 lines: y = x/2 + 5/2 and y = x/2 - 5/6, slope one half
assert sp.simplify(s1.subs(a, -2) - (x / 2 + F(5, 2))) == 0
assert sp.simplify(s2.subs(a, -2) - (x / 2 - F(5, 6))) == 0
# a = 6: both are y = -3/2 x + 5/2
assert sp.simplify(s1.subs(a, 6) - s2.subs(a, 6)) == 0

# Solution 2: coefficient ratios a/3, 4/(a-4), 10/5 = 2
assert F(10, 5) == 2
assert F(6, 3) == 2 and F(4, 6 - 4) == 2                     # a = 6: all three ratios are 2
assert all(sp.expand(2 * l) == r for l, r in [(3 * x + 2 * y, 6 * x + 4 * y), (5, 10)])  # 1st = 2nd doubled
assert F(-2, 3) == F(4, -2 - 4) == F(-2, 3) and F(-2, 3) != 2  # a = -2: -2/3, -2/3 vs 2
assert sp.simplify((a / 3 - 4 / (a - 4)) * 3 * (a - 4) - (a**2 - 4 * a - 12)) == 0  # same quadratic

# Solution 3 (Desmos slider): -6 and 2 cross once, 6 overlaps, -2 parallel
assert sp.solve(system(-6), [x, y]) == {x: F(-5, 2), y: F(-5, 4)}
assert sp.solve(system(2), [x, y]) == {x: F(5, 2), y: F(5, 4)}

# --- Traps ---
# -6 and 2: sign-switched factoring (a+6)(a-2) = a^2 + 4a - 12 (middle sign wrong)
assert sp.expand((a + 6) * (a - 2)) == a**2 + 4 * a - 12
assert sp.solve((a + 6) * (a - 2), a) == [-6, 2]
# at -6 and 2 the slopes differ (lines cross once)
for c in (-6, 2):
    assert F(-c, 4) != F(-3, c - 4)
assert (F(6, 4), F(-3, -10)) == (F(3, 2), F(3, 10))          # a = -6: slopes 3/2 vs 3/10
assert (F(-2, 4), F(-3, -2)) == (F(-1, 2), F(3, 2))          # a = 2: slopes -1/2 vs 3/2
# 6: slopes match but same line -> infinitely many solutions (checked above)

# Pre-reveal picture: a = 1 crosses once (no a value in [0.5, 3] ever hits -2 or 6)
assert kind(system(1)) == "one"
assert sp.solve(system(1), [x, y]) == {x: F(10, 3), y: F(5, 3)}
assert all(kind(system(sp.Rational(n, 10))) == "one" for n in range(5, 31))

# --- Variant: kx + 2y = 5, 8x + ky = -10, no solution. k? ---
def vsys(kv):
    return [sp.Eq(kv * x + 2 * y, 5), sp.Eq(8 * x + kv * y, -10)]

assert [g for g in grid if kind(vsys(sp.Rational(g.numerator, g.denominator))) == "none"] == [4]
assert [g for g in grid if kind(vsys(sp.Rational(g.numerator, g.denominator))) == "infinite"] == [-4]
assert sorted(sp.solve(sp.Eq(k / 8, 2 / k), k)) == [-4, 4]   # k^2 = 16
assert F(5, -10) == F(-1, 2)                                 # constant ratio
assert F(-4, 8) == F(2, -4) == F(-1, 2)                      # k = -4: all -1/2 -> same line (trap)
assert F(4, 8) == F(2, 4) == F(1, 2) != F(-1, 2)             # k = 4: 1/2, 1/2 vs -1/2 -> none
assert kind(vsys(-4)) == "infinite" and kind(vsys(4)) == "none"
print("all checks pass")
