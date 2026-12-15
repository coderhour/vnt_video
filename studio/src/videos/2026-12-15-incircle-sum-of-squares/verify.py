"""Checks for 2026-12-15-incircle-sum-of-squares
(amc_practice_amc10_mixed_template:c2-038).

Right angle at C, CA = 8, CB = 6, P on the incircle. Largest PA^2 + PB^2 + PC^2?
Choices 72, 80, 84, 88, 100; bank correct_index 3 = 88.
"""
import math
from fractions import Fraction as F
import sympy as sp

CHOICES = [72, 80, 84, 88, 100]
CORRECT_INDEX = 3

# ---- setup: C origin, A on x axis, B on y axis (maths plane, y up)
C, A, B = (0, 0), (8, 0), (0, 6)
AB = math.hypot(8, 6)
assert AB == 10                      # 6-8-10
r = F(6 + 8 - 10, 2)                 # tangent lengths: (8 - r) + (6 - r) = 10
assert r == 2 and (8 - r) + (6 - r) == 10
I = (r, r)                           # centre (2, 2)
# incircle really is tangent to all three sides: distance from I to line 3x + 4y = 24 equals r
assert F(abs(3 * 2 + 4 * 2 - 24), 5) == r
# touch points: on CA (2,0), on CB (0,2), on AB at 6 from A -> (3.2, 3.6)
TAB = (F(8) + F(6, 10) * (0 - 8), F(0) + F(6, 10) * 6)
assert TAB == (F(16, 5), F(18, 5))
assert (TAB[0] - 2) ** 2 + (TAB[1] - 2) ** 2 == 4
assert math.isclose(math.dist((8, 0), TAB), 6) and math.isclose(math.dist((0, 6), TAB), 4)


def total(x, y):
    return (x - 8) ** 2 + y ** 2 + x ** 2 + (y - 6) ** 2 + x ** 2 + y ** 2


# ---- brute force: sample the circle finely
N = 360000
vals = [total(2 + 2 * math.cos(2 * math.pi * k / N), 2 + 2 * math.sin(2 * math.pi * k / N)) for k in range(N)]
assert math.isclose(max(vals), 88, abs_tol=1e-6) and math.isclose(min(vals), 72, abs_tol=1e-6)
best = max(CHOICES, key=lambda c: -abs(c - max(vals)))
assert CHOICES.index(best) == CORRECT_INDEX

# ---- Solution 1: symbolic expansion, substitution
x, y = sp.symbols('x y', real=True)
S = sp.expand(total(x, y))
assert S == 3 * x**2 + 3 * y**2 - 16 * x - 12 * y + 100
circle = sp.expand((x - 2) ** 2 + (y - 2) ** 2 - 4)       # = 0 on the circle
assert sp.expand(x**2 + y**2 - (4 * x + 4 * y - 4)) == circle
S1 = sp.expand(S.subs(x**2, 4 * x + 4 * y - 4 - y**2))
assert sp.expand(3 * (4 * x + 4 * y - 4)) == 12 * x + 12 * y - 12
assert S1 == 88 - 4 * x                                  # y drops out
# x ranges over [0, 4] on the circle
assert total(0, 2) == 88 and total(4, 2) == 72
assert (0 - 8) ** 2 + 2 ** 2 == 68 and 0 ** 2 + (2 - 6) ** 2 == 16 and 0 + 2 ** 2 == 4 and 68 + 16 + 4 == 88
# hook claim: two points at the same x (any height) give the same total
for xv in [0.5, 1, 2, 3, 3.7]:
    h = math.sqrt(4 - (xv - 2) ** 2)
    assert math.isclose(total(xv, 2 + h), total(xv, 2 - h))
    assert math.isclose(total(xv, 2 + h), 88 - 4 * xv)

# ---- Solution 2: balance point G (average of corners)
G = (F(8 + 0 + 0, 3), F(0 + 6 + 0, 3))
assert G == (F(8, 3), 2)
# x parts: x^2 + (x-8)^2 + x^2 = 3x^2 - 16x + 64 = 3(x - 8/3)^2 + 128/3
assert sp.expand(x**2 + (x - 8) ** 2 + x**2) == 3 * x**2 - 16 * x + 64
assert sp.expand(3 * (x - sp.Rational(8, 3)) ** 2 + sp.Rational(128, 3)) == 3 * x**2 - 16 * x + 64
# y parts: y^2 + y^2 + (y-6)^2 = 3(y-2)^2 + 24
assert sp.expand(3 * (y - 2) ** 2 + 24) == sp.expand(y**2 + y**2 + (y - 6) ** 2)
assert F(128, 3) + 24 == F(200, 3)
assert sp.expand(3 * ((x - sp.Rational(8, 3)) ** 2 + (y - 2) ** 2) + sp.Rational(200, 3)) == S
# G sits 2/3 to the right of the centre on the same height -> far edge (0,2), near edge (4,2)
IG = G[0] - I[0]
assert G[1] == I[1] and IG == F(2, 3)
far, near = r + IG, r - IG
assert far == F(8, 3) and near == F(4, 3)
assert 3 * far**2 == F(64, 3) and F(64, 3) + F(200, 3) == F(264, 3) == 88
assert 3 * near**2 + F(200, 3) == 72

# ---- traps
assert 88 - 4 * 4 == 72 == total(4, 2)                               # A: the minimum, at (4,2)
assert total(2, 4) == 80 == total(2, 0) == 88 - 4 * 2                 # B: P straight above/below the centre
assert (0 - 8) ** 2 + 2 ** 2 + (2 - 6) ** 2 == 84 == 68 + 16          # C: dropped PC^2 at (0,2)
assert total(0, 0) == 100 == 64 + 36                                  # E: P at corner C
assert (0 - 2) ** 2 + (0 - 2) ** 2 != 4                               #    C is not on the circle
assert sp.expand(S.subs(x**2, 4 * x + 4 * y - y**2)) == 100 - 4 * x   # E again: forget the "- 4" -> 100 at x = 0
assert sp.expand(S.subs(x**2, 4 * x + 4 * y - y**2)).subs(x, 0) == 100
# no other choice is reachable as a maximum
assert [c for c in CHOICES if c == 88] == [88]

# ---- variant: CA = 12, CB = 9, smallest value
a2, b2 = 12, 9
c2 = math.hypot(a2, b2)
assert c2 == 15
r2 = F(a2 + b2 - 15, 2)
assert r2 == 3


def total2(x, y):
    return (x - 12) ** 2 + y ** 2 + x ** 2 + (y - 9) ** 2 + x ** 2 + y ** 2


assert sp.expand(x**2 + y**2 - (6 * x + 6 * y - 9)) == sp.expand((x - 3) ** 2 + (y - 3) ** 2 - 9)
S2 = sp.expand(total2(x, y))
assert S2 == 3 * x**2 + 3 * y**2 - 24 * x - 18 * y + 225
assert sp.expand(S2.subs(x**2, 6 * x + 6 * y - 9 - y**2)) == 198 - 6 * x
assert sp.expand(3 * (6 * x + 6 * y - 9)) == 18 * x + 18 * y - 27
vals2 = [total2(3 + 3 * math.cos(2 * math.pi * k / N), 3 + 3 * math.sin(2 * math.pi * k / N)) for k in range(N)]
assert math.isclose(min(vals2), 162, abs_tol=1e-6) and math.isclose(max(vals2), 198, abs_tol=1e-6)
assert total2(6, 3) == 162 == 198 - 36
# balance-point check of the variant: G = (4, 3), 1 right of the centre, nearest edge 2 away
assert 3 * (3 - 1) ** 2 + F(81 + 144 + 225, 3) == 162

# ---- figure coordinates for the builder (unit 80 px, origin C at (260, 800), y up)
U, OX, OY = 80, 260, 800
px = lambda p: (OX + U * p[0], OY - U * p[1])
assert px(A) == (900, 800) and px(B) == (260, 320) and px(I) == (420, 640)
assert px((0, 2)) == (260, 640) and px((4, 2)) == (580, 640)
assert max(px(A)[0], px(I)[0] + 2 * U) < 980                     # figure stays left of the equation panel
print("all checks pass: max 88 (choice D), min 72, variant min 162")
