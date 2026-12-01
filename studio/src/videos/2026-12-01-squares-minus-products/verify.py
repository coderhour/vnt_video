"""Verify 2026-12-01-squares-minus-products (amc_practice_amc10_algebra_template:c2-056).

x^2 - yz = 3, y^2 - zx = 4, z^2 - xy = 5.  Find x^2 + y^2 + z^2.
Choices: 1/4, 47/12, 97/12, 25/3, 49/4  (correct index 2 -> 97/12).
"""
from fractions import Fraction as F
import sympy as sp

x, y, z = sp.symbols("x y z", real=True)

def solve_system(a, b, c):
    sols = sp.solve([x**2 - y*z - a, y**2 - z*x - b, z**2 - x*y - c], [x, y, z], dict=True)
    real = [s for s in sols if all(sp.im(sp.nsimplify(v)) == 0 for v in s.values())]
    return real

# ---- brute force: solve the system symbolically, every real solution ----
sols = solve_system(3, 4, 5)
assert len(sols) == 2, sols
for s in sols:
    P = sp.nsimplify(s[x]**2 + s[y]**2 + s[z]**2)
    assert P == sp.Rational(97, 12), P
vals = sorted([tuple(s[v] for v in (x, y, z)) for s in sols])
assert set(vals) == {(sp.Rational(-11, 6), sp.Rational(1, 6), sp.Rational(13, 6)),
                     (sp.Rational(11, 6), sp.Rational(-1, 6), sp.Rational(-13, 6))}, vals

choices = [F(1, 4), F(47, 12), F(97, 12), F(25, 3), F(49, 4)]
assert choices.index(F(97, 12)) == 2

# ---- Solution 1: subtract pairs, find S, then the numbers ----
xv, yv, zv = F(-11, 6), F(1, 6), F(13, 6)
S = xv + yv + zv
assert S == F(1, 2)
# subtracting: (x-y)S = 3-4 = -1, (y-z)S = 4-5 = -1, (z-x)S = 5-3 = 2
assert (xv - yv) * S == -1 and (yv - zv) * S == -1 and (zv - xv) * S == 2
# factoring step is an identity
assert sp.expand((x**2 - y*z) - (y**2 - z*x) - (x - y)*(x + y + z)) == 0
# adding all three: P - Q = 12, and P - Q = 1/2 * sum of squared differences
assert sp.expand((x**2+y**2+z**2 - x*y - y*z - z*x) - sp.Rational(1, 2)*((x-y)**2 + (y-z)**2 + (z-x)**2)) == 0
# differences are -1/S, -1/S, 2/S  ->  1/2 (1 + 1 + 4)/S^2 = 3/S^2 = 12
assert F(1, 2) * (1 + 1 + 4) / S**2 == 12
assert F(3, 12) == F(1, 4)  # S^2 = 1/4
# S = 1/2: x - y = -2, y - z = -2, so x = y - 2, z = y + 2, 3y = 1/2
y1 = F(1, 2) / 3
assert y1 == F(1, 6) and y1 - 2 == F(-11, 6) and y1 + 2 == F(13, 6)
assert xv**2 - yv*zv == 3 and yv**2 - zv*xv == 4 and zv**2 - xv*yv == 5
assert (xv**2, yv**2, zv**2) == (F(121, 36), F(1, 36), F(169, 36))
assert F(121 + 1 + 169, 36) == F(291, 36) == F(97, 12)
# S = -1/2 flips every sign, same squares
assert (-xv)**2 + (-yv)**2 + (-zv)**2 == F(97, 12)

# ---- Solution 2: two facts, no need for the numbers ----
P, Q = F(97, 12), xv*yv + yv*zv + zv*xv
assert P - Q == 12                    # adding the three equations
assert P + 2*Q == S**2 == F(1, 4)     # (x+y+z)^2 = P + 2Q
assert 2 * 12 + F(1, 4) == F(97, 4)   # 2(P - Q) + (P + 2Q) = 3P
assert F(97, 4) / 3 == F(97, 12)
assert Q == F(-47, 12)

# ---- traps ----
assert choices[0] == S**2                       # A: stopping at (x+y+z)^2
assert choices[1] == -Q                         # B: xy+yz+zx with its sign dropped
assert choices[4] == 12 + S**2                  # E: P = 12 + Q, with Q swapped for S^2 = 1/4
assert choices[3] == 12 + (1 - 12) / F(3)       # D: same steps, if S^2 came out as 1 (not 1/4)
assert choices[3] == F(97, 12) + F(1, 4)        # (also: answer plus an extra quarter)
# naive guess 3+4+5 = 12 is not a choice
assert F(12) not in choices

# ---- variant: x^2 - yz = 1, y^2 - zx = 2, z^2 - xy = 4 ----
vs = solve_system(1, 2, 4)
assert len(vs) == 2
for s in vs:
    assert sp.nsimplify(s[x]**2 + s[y]**2 + s[z]**2) == 5
# by the method: differences (x-y)S = -1, (y-z)S = -2, (z-x)S = 3; P - Q = 7
Sv2 = F(1, 2) * (1 + 4 + 9) / 7
assert Sv2 == 1
Pv = (2 * 7 + Sv2) / 3
assert Pv == 5
# S = 1: x - y = -1, y - z = -2 -> x = y - 1, z = y + 2, 3y + 1 = 1 -> y = 0
a, b, c = -1, 0, 2
assert a + b + c == 1 and a*a - b*c == 1 and b*b - c*a == 2 and c*c - a*b == 4
assert a*a + b*b + c*c == 5
print("all checks pass: answer 97/12 (choice C); variant answer 5")
