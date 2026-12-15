"""Verify amc_practice_amc10_mixed_template:c4-102 and its variant.

Question: how many real x with 1/10 < x < 10 satisfy {x} + {1/x} = 1?  Bank answer: D = 16 (correct_index 3).
Variant:  how many real x with 1/2 < x < 5 satisfy {x} + {1/x} = 1?    Answer: 3.
"""
import math
from fractions import Fraction as F

import sympy as sp

X = sp.symbols("x", positive=True)


def solutions(lo, hi):
    """Exhaustive: fix a = floor(x), b = floor(1/x). Then the equation is linear in the sum:
    x + 1/x = a + b + 1. Solve exactly and keep roots whose floors really are a and b."""
    out = set()
    a_max = math.floor(hi)
    b_max = math.floor(1 / lo)
    for a in range(0, a_max + 1):
        for b in range(0, b_max + 1):
            k = a + b + 1
            for r in sp.solve(sp.Eq(X + 1 / X, k), X):
                r = sp.nsimplify(r)
                if not (sp.Gt(r, lo) and sp.Lt(r, hi)):
                    continue
                if sp.floor(r) != a or sp.floor(1 / r) != b:
                    continue
                fx = r - sp.floor(r)
                fy = 1 / r - sp.floor(1 / r)
                assert sp.simplify(fx + fy - 1) == 0
                out.add(sp.simplify(r))
    return sorted(out, key=lambda v: float(v))


def frac(t):
    return t - math.floor(t)


# ---------- main question ----------
sols = solutions(F(1, 10), 10)
assert len(sols) == 16, len(sols)
choices = [7, 8, 14, 16, 17]
assert choices[3] == len(sols)  # correct_index 3

# condition = x + 1/x is a whole number k and x is not whole; k runs 3..10
ks = sorted({int(sp.nsimplify(s + 1 / s)) for s in sols})
assert ks == list(range(3, 11)), ks
for s in sols:
    assert not sp.Integer(sp.floor(s)) == s  # no whole-number solution
# each k gives exactly a pair r, 1/r
for k in ks:
    pair = [s for s in sols if sp.simplify(s + 1 / s - k) == 0]
    assert len(pair) == 2 and sp.simplify(pair[0] * pair[1] - 1) == 0

# float sanity check of {x} + {1/x} = 1 at every solution
for s in sols:
    v = float(s)
    assert abs(frac(v) + frac(1 / v) - 1) < 1e-9

# x = 1 gives k = 2 but {1} + {1} = 0
assert frac(1) + frac(1) == 0

# larger root (k + sqrt(k^2 - 4)) / 2: k = 10 inside, k = 11 outside
big = lambda k: (k + math.sqrt(k * k - 4)) / 2
assert big(10) < 10 and abs(big(10) - (5 + math.sqrt(24))) < 1e-12  # 9.899
assert big(11) > 10  # 10.908
assert math.sqrt(24) < 5 and math.sqrt(117) > 9
# window edge: x + 1/x at x = 10 is 10.1 (> 10, so k = 10 fits; < 11)
assert F(10) + F(1, 10) == F(101, 10)

# the curve climbs for x > 1: (b + 1/b) - (a + 1/a) = (b - a)(1 - 1/(ab)) > 0
for a in [1.0001, 1.5, 2, 3, 5, 9.9]:
    b = a + 0.01
    assert (b + 1 / b) > (a + 1 / a)

# table values said in sol1: 1 -> 2, 2 -> 5/2, 3 -> 10/3, 5 -> 26/5, 10 -> 101/10
for x, v in [(1, F(2)), (2, F(5, 2)), (3, F(10, 3)), (5, F(26, 5)), (10, F(101, 10))]:
    assert F(x) + F(1, x) == v

# a whole x never works: {x} = 0 and {1/x} < 1
for n in range(1, 10):
    assert frac(n) + frac(1 / n) < 1

# a dense float scan finds no extra solutions (within tolerance windows around each root)
roots_f = [float(s) for s in sols]
N = 400000
hits = 0
prev = None
for i in range(1, N):
    x = 0.1 + (10 - 0.1) * i / N
    g = x + 1 / x
    gi = math.floor(g)
    if prev is not None and gi != prev:
        hits += 1  # crossed a whole-number level of x + 1/x
    prev = gi
assert hits == 16, hits

# trap sums (choice_notes)
assert len([s for s in sols if s > 1]) == 8  # B: only above one
assert len([s for s in sols if s > 1 and float(s + 1 / s) <= 9]) == 7  # A: above one, stop at 9
assert len([s for s in sols if float(s + 1 / s) <= 9]) == 14  # C: stop at 9
assert len(sols) + 1 == 17  # E: also x = 1

# printed values for the brief / figure
print("main: 16 solutions")
for k in ks:
    r = big(k)
    print(f"  k={k:2d}  r={r:.4f}  1/r={1 / r:.4f}")
print(f"  k=11 r={big(11):.4f}")

# ---------- variant: 1/2 < x < 5 ----------
vs = solutions(F(1, 2), 5)
assert len(vs) == 3, vs
assert all(s > 1 for s in vs)
assert sorted(int(sp.nsimplify(s + 1 / s)) for s in vs) == [3, 4, 5]
assert big(5) < 5 and big(6) > 5
assert F(5) + F(1, 5) == F(26, 5)
# below one: x in (1/2, 1) gives x + 1/x in (2, 5/2): no whole number
assert F(1, 2) + 2 == F(5, 2)
for s in vs:
    assert 1 / float(s) < 0.5  # twins fall outside the window
assert big(3) > 2  # 2.618: smallest root above one, so every twin is below 1/2
print("variant: 3 solutions", [round(float(s), 4) for s in vs], "twins", [round(1 / float(s), 4) for s in vs])
print("ALL CHECKS PASSED")
