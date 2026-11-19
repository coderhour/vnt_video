"""Verify every number in the SAT difference-quotient video (run: python3 verify.py)."""
from fractions import Fraction as F
import random
import sympy as sp

x, h = sp.symbols("x h", positive=True)
f = lambda t: 1 / t
q = sp.simplify((f(x + h) - f(x)) / h)

# --- Main question: f(x) = 1/x, (f(x+h) - f(x))/h, x > 0, h > 0 ---
choices = [-1 / x**2, -h / (x * (x + h)), -1 / (x * (x + h)), 1 / (x * (x + h))]
matches = [i for i, c in enumerate(choices) if sp.simplify(q - c) == 0]
assert matches == [2]                                                     # correct_index 2 = C
# numeric brute force over many positive x, h (exact fractions)
fq = lambda a, b: (F(1) / (a + b) - F(1) / a) / b
rng = random.Random(1)
for _ in range(2000):
    a, b = F(rng.randint(1, 500), rng.randint(1, 50)), F(rng.randint(1, 500), rng.randint(1, 50))
    assert fq(a, b) == -1 / (a * (a + b))
    assert fq(a, b) < 0                                                   # slope of 1/x is always negative
# Solution 1 steps
common = x * (x + h)
assert sp.simplify(1 / (x + h) - x / common) == 0                        # 1/(x+h) = x / (x(x+h))
assert sp.simplify(1 / x - (x + h) / common) == 0                        # 1/x = (x+h) / (x(x+h))
assert sp.expand(x - (x + h)) == -h                                      # keep the parentheses
assert sp.simplify(1 / (x + h) - 1 / x - (-h / common)) == 0             # top = -h / (x(x+h))
assert sp.simplify((-h / common) * (1 / h) - choices[2]) == 0            # divide by h = times 1/h
assert choices[2].has(h)                                                 # an h survives the division (hook)

# Solution 2: pick x = 1, h = 2
X, H = F(1), F(2)
assert F(1) / 3 == F(1) / (X + H) and F(1) / X == 1                       # f(3) = 1/3, f(1) = 1
assert F(1, 3) - 1 == F(-2, 3) and F(-2, 3) / 2 == F(-1, 3)
val = lambda c: F(str(sp.nsimplify(c.subs({x: 1, h: 2}))))
assert [val(c) for c in choices] == [F(-1), F(-2, 3), F(-1, 3), F(1, 3)]  # A -1, B -2/3, C -1/3 (match), D 1/3
# h = 1 is a bad pick: B and C tie
assert choices[1].subs({h: 1}) == choices[2].subs({h: 1})

# Solution 3 (Desmos): C coincides with the quotient for every h; A does not depend on h,
# and the quotient only approaches A as h -> 0
for hh in [F(1, 10), F(1, 2), 1, 2, 5]:
    assert sp.simplify(q.subs(h, hh) - choices[2].subs(h, hh)) == 0
assert not choices[0].has(h)
assert sp.limit(q, h, 0) == choices[0]

# --- Traps ---
# A: let h = 0 at the end -> -1/x^2 (the derivative); at x=1, h=2 it is -1, not -1/3
assert choices[2].subs(h, 0) == choices[0]
assert sp.diff(1 / x, x) == choices[0]
# B: stopped before dividing by h (just the top); at x=1,h=2: -2/3 = twice the true value
assert sp.simplify((f(x + h) - f(x)) - choices[1]) == 0
# D: wrong order, 1/x - 1/(x+h); or dropped parentheses x - x + h = +h
assert sp.simplify((f(x) - f(x + h)) / h - choices[3]) == 0
assert sp.simplify(((x - x + h) / common) / h - choices[3]) == 0
assert val(choices[3]) > 0                                               # positive, but 1/x falls -> slope < 0

# --- Variant: g(x) = 1/(x + 3), x > 0, h > 0: (g(x+h) - g(x))/h = ? ---
g = lambda t: 1 / (t + 3)
vq = sp.simplify((g(x + h) - g(x)) / h)
vans = -1 / ((x + 3) * (x + h + 3))
assert sp.simplify(vq - vans) == 0
vcommon = (x + 3) * (x + h + 3)
assert sp.expand((x + 3) - (x + h + 3)) == -h                           # top = -h
assert sp.simplify(g(x + h) - g(x) - (-h / vcommon)) == 0
# check x = 1, h = 2: g(3) = 1/6, g(1) = 1/4, -1/12 / 2 = -1/24; formula -1/(4*6) = -1/24
assert F(1, 6) - F(1, 4) == F(-1, 12) and F(-1, 12) / 2 == F(-1, 24)
assert vans.subs({x: 1, h: 2}) == sp.Rational(-1, 24) == vq.subs({x: 1, h: 2})
# variant trap: forgetting the threes gives -1/(x(x+h)), which is -1/3 at x=1,h=2, not -1/24
assert choices[2].subs({x: 1, h: 2}) != vans.subs({x: 1, h: 2})
print("all checks pass")
