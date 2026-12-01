"""Verify 2026-11-30-pivot-line-three-hits.

Question (amc_practice_amc10_algebra_template:c2-016): S = all real m for which
|x^2 - 4x| = m x + 1 has exactly three different real solutions. Sum of S?
Choices: -1/4, 7/4, 2, 31/4, 8 ; correct_index 1 (7/4).

Variant: |x^2 - 6x| = m x + 1, same question. Answer 23/6.
"""
from fractions import Fraction as F
import sympy as sp

x = sp.symbols("x", real=True)


def solutions(a, m):
    """Exact distinct real solutions of |x^2 - a x| = m x + 1."""
    m = sp.Rational(m)
    sols = set()
    # outside piece (x <= 0 or x >= a): x^2 - a x = m x + 1
    for r in sp.solve(sp.Eq(x**2 - a * x, m * x + 1), x):
        if r.is_real and (r <= 0 or r >= a):
            sols.add(sp.nsimplify(r))
    # arch piece (0 <= x <= a): -(x^2 - a x) = m x + 1
    for r in sp.solve(sp.Eq(-(x**2 - a * x), m * x + 1), x):
        if r.is_real and 0 <= r <= a:
            sols.add(sp.nsimplify(r))
    # sanity: every solution satisfies the original equation
    for r in sols:
        assert sp.simplify(sp.Abs(r**2 - a * r) - (m * r + 1)) == 0
    return sols


def count(a, m):
    return len(solutions(a, m))


def three_set(a, specials):
    """Scan a fine grid of rational m plus the special values; return the m giving 3."""
    grid = [F(k, 24) for k in range(-24 * 12, 24 * 12 + 1)] + [F(s) for s in specials]
    grid += [F(s) + d for s in specials for d in (F(1, 1000), F(-1, 1000))]
    found = sorted({m for m in grid if count(a, m) == 3})
    return found, {m: count(a, m) for m in grid}


# ---------- main question ----------
found, counts = three_set(4, [F(-1, 4), F(2), F(6)])
print("main: m with exactly 3 solutions:", found)
assert found == [F(-1, 4), F(2)]
assert sum(found) == F(7, 4)
choices = [F(-1, 4), F(7, 4), F(2), F(31, 4), F(8)]
assert choices.index(sum(found)) == 1  # correct_index

# region counts used in the sweep (solution 1)
assert counts[F(-1)] == 2           # steep downhill: 2 hits
assert count(4, F(-1, 4)) == 3      # through corner (4, 0)
assert counts[F(0)] == 4            # flat line y = 1: 4 hits
assert counts[F(1)] == 4
assert count(4, F(2)) == 3          # tangent to arch at (1, 3)
assert counts[F(3)] == 2
assert count(4, F(6)) == 2          # the ghost tangent: only 2 real hits
assert counts[F(10)] == 2
# every scanned m between -1/4 and 2 (exclusive) gives 4; outside gives 2
for m, c in counts.items():
    if F(-1, 4) < m < 2:
        assert c == 4, m
    elif m < F(-1, 4) or m > 2:
        assert c == 2, m

# the solutions at the two special slopes
s_corner = solutions(4, F(-1, 4))
assert sp.Rational(1, 4) in s_corner and 4 in s_corner
assert any(r < 0 for r in s_corner)
neg = [r for r in s_corner if r < 0][0]
assert neg == sp.Rational(-1, 4)
s_tan = solutions(4, 2)
assert s_tan == {1, 3 - sp.sqrt(10), 3 + sp.sqrt(10)}
print("m = -1/4 solutions:", sorted(s_corner, key=float))
print("m = 2 solutions:", sorted(s_tan, key=float))

# solution 2 facts (algebra on the pieces)
m = sp.symbols("m")
arch = sp.expand(x**2 + (m - 4) * x + 1)       # -x^2+4x = mx+1  <=>  x^2+(m-4)x+1 = 0
outer = sp.expand(x**2 - (m + 4) * x - 1)      # x^2-4x = mx+1   <=>  x^2-(m+4)x-1 = 0
assert sp.expand(-(-x**2 + 4 * x - m * x - 1) - arch) == 0
assert sp.expand((x**2 - 4 * x - m * x - 1) - outer) == 0
# arch: product of roots 1, so a double root is x = 1 or x = -1
assert sp.solve(sp.discriminant(arch, x), m) == [2, 6]
assert sp.solve(arch.subs(m, 2), x) == [1]
assert sp.solve(arch.subs(m, 6), x) == [-1]      # -1 is not in 0..4: ghost
# graph at x = 1 is 3, so the tangent line through (0,1),(1,3) has slope 2
assert abs(1**2 - 4 * 1) == 3 and (3 - 1) / 1 == 2
# outer: product of roots -1 -> one negative root always (always valid)
# the positive root reaches 4 exactly when the line passes through (4, 0)
assert sp.solve(sp.Eq(m * 4 + 1, 0), m) == [sp.Rational(-1, 4)]
# ghost check at m = 6: graph at x=-1 is |1+4| = 5, line is 6(-1)+1 = -5
assert abs((-1) ** 2 - 4 * (-1)) == 5 and 6 * (-1) + 1 == -5

# trap sums
assert F(2) + F(6) - F(1, 4) == F(31, 4)
assert F(2) + F(6) == 8

# ---------- variant ----------
vfound, vcounts = three_set(6, [F(-1, 6), F(4), F(8)])
print("variant: m with exactly 3 solutions:", vfound)
assert vfound == [F(-1, 6), F(4)]
assert sum(vfound) == F(23, 6)
assert abs(1 - 6) == 5 and (5 - 1) / 1 == 4      # tangent point (1, 5), slope 4
assert 6 * F(-1, 6) + 1 == 0                     # corner (6, 0)
assert count(6, F(8)) == 2                       # ghost tangent at x=-1 again

print("all checks pass: main answer 7/4, variant answer 23/6")
