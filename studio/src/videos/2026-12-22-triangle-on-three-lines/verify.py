"""Checks for 2026-12-22-triangle-on-three-lines (amc_practice_amc10_geometry_template:c5-074).

Lines: middle y=0 (corner A at the origin), top y=3, bottom y=-2.
B = (b, 3) on the top line, C = (c, -2) on the bottom line.
"""
import math
from fractions import Fraction as F
import sympy as sp

r3 = math.sqrt(3)
TOP, BOT = 3, -2

# ---- brute force: scan B along the top line, turn it 60 degrees both ways about A, see where it hits y = BOT
def rot(p, deg):
    t = math.radians(deg)
    return (p[0]*math.cos(t) - p[1]*math.sin(t), p[0]*math.sin(t) + p[1]*math.cos(t))

areas = set()
N = 200000
for d in (60, -60):
    prev = None
    for i in range(-N, N + 1):
        b = i / 10000  # b in [-20, 20]
        C = rot((b, TOP), d)
        f = C[1] - BOT
        if prev is not None and (prev[1] == 0 or prev[1] * f < 0):
            # refine root by bisection
            lo, hi = prev[0], b
            for _ in range(80):
                mid = (lo + hi) / 2
                if (rot((mid, TOP), d)[1] - BOT) * (rot((lo, TOP), d)[1] - BOT) <= 0: hi = mid
                else: lo = mid
            s2 = lo*lo + TOP*TOP
            areas.add(round(r3/4*s2, 9))
        prev = (b, f)
print("brute-force areas:", areas)
assert len(areas) == 1
area = areas.pop()
assert abs(area - 19*r3/3) < 1e-8

# ---- choices, correct_index = 2
choices = [19*r3/4, 25*r3/4, 19*r3/3, 25*r3/3, 19*r3/2]
assert min(range(5), key=lambda i: abs(choices[i] - area)) == 2
assert abs(choices[2] - area) < 1e-9

# ---- solution 1: Pythagoras three times (exact, sympy)
b, c, u = sp.symbols('b c u', real=True)
AB2 = b**2 + 9
AC2 = c**2 + 4
BC2 = (c - b)**2 + 25
assert sp.expand(AB2 - BC2) == sp.expand(-(c**2 - 2*b*c + 16))      # 2bc = c^2 + 16
# AB=AC  ->  c^2 = b^2 + 5 ;  2bc = b^2 + 21
lhs = sp.expand(4*b**2*(b**2 + 5) - (b**2 + 21)**2)
assert lhs == sp.expand(3*b**4 - 22*b**2 - 441)
assert sp.expand((3*u - 49)*(u + 9)) == 3*u**2 - 22*u - 441
bb = sp.sqrt(sp.Rational(49, 3))
cc = (bb**2 + 21) / (2*bb)
assert sp.simplify(cc**2 - (bb**2 + 5)) == 0
assert sp.simplify(AB2.subs(b, bb) - BC2.subs({b: bb, c: cc})) == 0
assert sp.simplify(cc - 8/sp.sqrt(3)) == 0
s2 = bb**2 + 9
assert s2 == sp.Rational(76, 3)
assert sp.simplify(sp.sqrt(3)/4*s2 - 19*sp.sqrt(3)/3) == 0

# ---- solution 2: midpoint + height. B=(a,3); C = M + (sqrt3/2)*(3, -a)
a = sp.symbols('a', positive=True)
Cy = sp.Rational(3, 2) - sp.sqrt(3)/2*a
asol = sp.solve(sp.Eq(Cy, -2), a)[0]
assert sp.simplify(asol - 7/sp.sqrt(3)) == 0
Cx = asol/2 + sp.sqrt(3)/2*3
assert sp.simplify(Cx - 8/sp.sqrt(3)) == 0
assert sp.simplify(asol**2 + 9 - sp.Rational(76, 3)) == 0
# the turned step (3,-a) is perpendicular to (a,3) and the same length
assert 3*a + 3*(-a) == 0
# side lengths really equal
P = [(0, 0), (float(asol), 3), (float(Cx), -2)]
d = lambda p, q: math.dist(p, q)
assert abs(d(P[0], P[1]) - d(P[1], P[2])) < 1e-12 and abs(d(P[0], P[2]) - d(P[1], P[2])) < 1e-12
print("B =", P[1], "C =", P[2], "side^2 =", d(P[0], P[1])**2)

# ---- traps
h2 = sp.Rational(3, 4) * s2
assert h2 == 19                       # true height = sqrt(19) < 5
assert math.sqrt(19) < 5
assert abs(25*r3/3 - r3/4*(10/r3)**2) < 1e-12      # D: height 5 -> side 10/sqrt3
assert abs(25*r3/4 - r3/4*25) < 1e-12              # B: side 5
assert abs(19*r3/4 - r3/4*19) < 1e-12 and 19 < 25  # A: side^2 19 -> side < 5
assert abs(19*r3/2 - r3/4*38) < 1e-12 and 38 > F(76, 3)  # E: side^2 38
# B: a vertical side of 5 -> third corner at mid-height, 2.5 from each outer line, not 2
assert F(5, 2) != 2
# side from top corner to bottom corner climbs 5, so side >= 5 (side^2 >= 25); ours 76/3 > 25
assert F(76, 3) > 25
# horizontal cut check: P on BC at y=0, area = 5/2 * AP
t = F(3, 5)
Px = P[1][0] + 0.6*(P[2][0] - P[1][0])
assert abs(2.5*Px - 19*r3/3) < 1e-9
# ordering of the choices numerically
print("choices:", [round(x, 3) for x in choices], "area:", round(area, 3))

# ---- variant: middle line 2 from the top, 1 from the bottom
TOPv, BOTv = 2, -1
areas_v = set()
for dgr in (60, -60):
    # solve rot((b,TOPv)).y = BOTv exactly: b sin + TOPv cos = BOTv
    tt = math.radians(dgr)
    bv = (BOTv - TOPv*math.cos(tt)) / math.sin(tt)
    Cv = rot((bv, TOPv), dgr)
    assert abs(Cv[1] - BOTv) < 1e-12
    areas_v.add(round(r3/4*(bv*bv + TOPv*TOPv), 9))
assert len(areas_v) == 1
av = areas_v.pop()
assert abs(av - 7*r3/3) < 1e-9
asv = sp.solve(sp.Eq(1 - sp.sqrt(3)/2*a, -1), a)[0]
assert sp.simplify(asv - 4/sp.sqrt(3)) == 0
assert sp.simplify(asv**2 + 4 - sp.Rational(28, 3)) == 0
assert sp.simplify(sp.sqrt(3)/4*sp.Rational(28, 3) - 7*sp.sqrt(3)/3) == 0
# general shortcut check: s^2 = 4/3 (p^2 + pq + q^2)
assert F(4, 3)*(9 + 6 + 4) == F(76, 3) and F(4, 3)*(4 + 2 + 1) == F(28, 3)
print("variant area = 7*sqrt(3)/3 =", round(av, 4))

# figure coordinates for the builder (math units, y up)
print("figure: A=(0,0)  B=(%.4f,3)  C=(%.4f,-2)" % (7/r3, 8/r3))
print("ALL CHECKS PASSED")
