"""Checks for amc_practice_amc10_mock_test_template:c2-145.
f(x) = x(x-3)^2.  How many real x satisfy f(f(f(x))) = f(x)?  Answer 25 (choice D, index 3)."""
import sympy as sp

x, y = sp.symbols('x y', real=True)
f = lambda t: t * (t - 3) ** 2

# --- facts about the track on [0, 4]
assert [f(v) for v in (0, 1, 3, 4)] == [0, 4, 0, 4]
assert sp.solve(sp.diff(f(x), x), x) == [1, 3]           # turning points x=1 (top), x=3 (bottom)
assert sp.factor(f(x) - 4) == (x - 4) * (x - 1) ** 2        # height 4: x = 1 (touch), x = 4
assert sp.factor(f(x)) == x * (x - 3) ** 2                  # height 0: x = 0, x = 3 (touch)

# outside [0,4]: f(t) - t = t((t-3)^2 - 1) = t(t-2)(t-4)
assert sp.expand(f(x) - x - x * (x - 2) * (x - 4)) == 0
# so for t<0: f(t)<t<0 and for t>4: f(t)>t>4 -> no y outside [0,4] with f(f(y)) = y

# --- Brute: the full equation, degree 27
P = sp.Poly(sp.expand(f(f(f(x))) - f(x)), x)
assert P.degree() == 27
roots = sp.real_roots(P)                  # with multiplicity
distinct = sorted(set(roots), key=lambda r: float(r))
assert len(roots) == 27, len(roots)       # all 27 roots real (with multiplicity)
assert len(distinct) == 25, len(distinct)
assert all(0 <= float(r) <= 4 for r in distinct)
# the two repeated ones are x = 3 (y=0) and x = 1 (y=4)
mult = {r: roots.count(r) for r in distinct}
assert sorted(float(r) for r, m in mult.items() if m > 1) == [1.0, 3.0]
assert all(m <= 2 for m in mult.values())

# --- Step 1: y = f(x), need f(f(y)) = y.  Nine values of y, all in [0,4]
Q = sp.expand(f(f(y)) - y)
assert sp.factor(Q) == sp.factor(y * (y - 2) * (y - 4) * (y**2 - 3*y + 1) * (y**2 - 4*y + 2) * (y**2 - 5*y + 5))
ys = sorted(sp.real_roots(sp.Poly(Q, y)), key=float)
assert len(set(ys)) == 9 and all(0 <= float(v) <= 4 for v in ys)
print("nine y:", [round(float(v), 3) for v in ys])

# stay-put values f(y) = y: 0, 2, 4
assert sorted(sp.solve(sp.Eq(f(y), y), y)) == [0, 2, 4]
# swap pairs: y -> z -> y, z != y  (three pairs)
pairs = set()
for v in ys:
    w = sp.nsimplify(sp.N(f(v), 50), [sp.sqrt(5), sp.sqrt(2)])
    if abs(float(w) - float(v)) > 1e-9:
        pairs.add(tuple(sorted((round(float(v), 4), round(float(w), 4)))))
        assert abs(float(f(f(v))) - float(v)) < 1e-12
assert len(pairs) == 3
print("swap pairs:", sorted(pairs))

# lap count: f(f(y)) on [0,4] has 9 monotone laps, each from 0 to 4 or 4 to 0
crit = sorted(set([0, 4] + [float(c) for c in sp.real_roots(sp.Poly(sp.diff(f(f(y)), y), y)) if 0 <= c <= 4]))
assert len(crit) == 10, crit             # 8 turning points + 2 ends -> 9 laps
vals = [round(float(f(f(sp.Float(c)))), 9) for c in crit]
assert all(v in (0.0, 4.0) for v in vals), vals
print("lap ends:", [round(c, 3) for c in crit], vals)

# --- Step 2: count x back. middle heights: 3 each, 0 and 4: 2 each
import numpy as np
def count_x(v):
    # distinct real roots of x^3 - 6x^2 + 9x - v (double roots merged)
    r = sorted(c.real for c in np.roots([1, -6, 9, -float(v)]) if abs(c.imag) < 1e-6)
    out = []
    for c in r:
        if not out or abs(c - out[-1]) > 1e-5:
            out.append(c)
    return len(out)
counts = [count_x(v) for v in ys]
assert counts == [2] + [3] * 7 + [2], counts
assert sum(counts) == 7 * 3 + 2 + 2 == 25

# middle heights: all three solutions strictly inside (0,4)
for v in [sp.Rational(1, 2), 2, sp.Rational(7, 2)]:
    rr = sp.real_roots(sp.Poly(f(x) - v, x))
    assert len(set(rr)) == 3 and all(0 < float(r) < 4 for r in rr)

# mirror picture (solution 2): graph z=f(y) meets its mirror y=f(z) in 9 points on [0,4]^2
z = sp.symbols('z', real=True)
sols = sp.solve([sp.Eq(z, f(y)), sp.Eq(y, f(z))], [y, z], dict=True)
real_pts = {(round(complex(s[y]).real, 6), round(complex(s[z]).real, 6)) for s in sols
            if abs(complex(s[y]).imag) < 1e-9 and abs(complex(s[z]).imag) < 1e-9}
assert len(real_pts) == 9
assert sum(1 for a, b in real_pts if abs(a - b) < 1e-9) == 3

# --- choices
choices = [9, 21, 23, 25, 27]
assert choices.index(25) == 3                # correct_index 3
assert 7 * 3 == 21 and 7 * 3 + 1 + 1 == 23 and 9 * 3 == 27 and len(ys) == 9

# --- Variant: same f, how many real x satisfy f(f(x)) = f(x)?  -> 7
V = sp.Poly(sp.expand(f(f(x)) - f(x)), x)
vd = set(sp.real_roots(V))
assert len(vd) == 7, len(vd)
assert count_x(0) + count_x(2) + count_x(4) == 2 + 3 + 2 == 7
print("variant:", sorted(round(float(r), 3) for r in vd))

# height-2 crossings used on screen: x = 2, 2 +- sqrt(3)
for r in (2, 2 + sp.sqrt(3), 2 - sp.sqrt(3)):
    assert sp.simplify(f(r) - 2) == 0
print("ALL CHECKS PASSED: 25")
