"""Verify every number in the equilateral triangle formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
import math
import sympy as sp

r3 = sp.sqrt(3)


def eq(a, b):
    return sp.simplify(sp.nsimplify(a) - sp.nsimplify(b)) == 0


def shoelace(pts):
    n = len(pts)
    return sp.Abs(sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))) / 2


def dist(p, q):
    return sp.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2)


# ---------------------------------------------------------------- What it says / Why it's true
# Equilateral: 3 equal angles add to 180 -> 60 each. Height (90 at the foot) -> top of each half is 180-60-90 = 30.
assert 180 // 3 == 60 and 180 - 60 - 90 == 30
# 30-60-90 ratio 1 : sqrt3 : 2 (assumed from the special-right-triangles video); check it's a right triangle:
assert eq(1 + r3**2, 2**2)
for s in [F(n, d) for n in range(1, 25) for d in (1, 2, 3)]:
    short_leg = s / 2                      # hypotenuse s matches the "2", so one part = s/2
    h = r3 * short_leg                     # long leg matches root three
    assert eq(h, r3 / 2 * s)
    assert eq(h**2 + short_leg**2, s**2)   # Pythagoras agrees
    # area: triangle = half the s-by-h box (each half-box cut by its diagonal into two matching triangles)
    A = sp.Rational(1, 2) * s * h
    assert eq(A, r3 / 4 * s**2)
    # box check by coordinates: B(0,0) C(s,0) top (s/2, h)
    assert eq(shoelace([(0, 0), (s, 0), (s / 2, h)]), s * h / 2)
    assert eq(dist((0, 0), (s / 2, h)), s)  # the slanted sides really are s
assert eq(sp.Rational(1, 2) * r3 / 2, r3 / 4)

# Tiny check, side 2: short leg 1, height root three (1 + 3 = 4 = 2^2), area root three, 1/2*2*root3 = root3
assert eq(r3 / 2 * 2, r3) and 1 + 3 == 4 == 2**2
assert eq(r3 / 4 * 2**2, r3) and eq(sp.Rational(1, 2) * 2 * r3, r3)

# ---------------------------------------------------------------- Example 1 (hook): regular hexagon side 4
# Source: bank amc_practice_amc10_geometry_template:c1-776 (perimeter 24 -> side 4), stated with side 4 directly.
assert 24 // 6 == 4
# centre to corners: 6 angles of 360/6 = 60; two radii equal -> other two angles share 180-60 = 120 -> 60 each
assert 360 // 6 == 60 and 180 - 60 == 120 and 120 // 2 == 60
tri = r3 / 4 * 4**2
assert eq(tri, 4 * r3) and 4**2 == 16
assert eq(6 * tri, 24 * r3)
hexpts = [(4 * sp.cos(sp.pi * k / 3), 4 * sp.sin(sp.pi * k / 3)) for k in range(6)]
assert all(eq(dist(hexpts[k], hexpts[(k + 1) % 6]), 4) for k in range(6))
assert eq(shoelace(hexpts), 24 * r3)

# ---------------------------------------------------------------- Example 2: tips in a square
# Source: bank amc_practice_amc10_geometry_template:c1-147 (bank answer 32 - 16*sqrt3 agrees); choices rewritten (original set).
# Square (0,0)-(4,4). Inward equilateral triangles: tips
h4 = r3 / 2 * 4
assert eq(h4, 2 * r3)
T_bottom = (2, 2 * r3)        # from side y=0 -> top corner of the small square
T_top = (2, 4 - 2 * r3)       # from side y=4 -> bottom corner
T_left = (2 * r3, 2)          # from side x=0 -> right corner
T_right = (4 - 2 * r3, 2)     # from side x=4 -> left corner
for tip, a, b in [(T_bottom, (0, 0), (4, 0)), (T_top, (0, 4), (4, 4)), (T_left, (0, 0), (0, 4)), (T_right, (4, 0), (4, 4))]:
    assert eq(dist(tip, a), 4) and eq(dist(tip, b), 4)
# the bottom triangle's tip is ABOVE the top triangle's tip (2*sqrt3 ~ 3.46 > 0.54)
assert float(T_bottom[1]) > float(T_top[1])
d = T_bottom[1] - T_top[1]
assert eq(d, 2 * r3 - 4 + 2 * r3) and eq(d, 4 * r3 - 4)
assert eq(T_left[0] - T_right[0], d)  # other diagonal same length, perpendicular (vertical vs horizontal)
small = [T_bottom, T_left, T_top, T_right]
sides = [dist(small[k], small[(k + 1) % 4]) for k in range(4)]
assert all(eq(x, sides[0]) for x in sides)
area2 = shoelace(small)
# square area = half its diagonal squared: the diamond fills half of its d-by-d box
assert eq(area2, d**2 / 2)
assert eq((4 * r3) ** 2, 48) and eq(2 * 4 * r3 * 4, 32 * r3) and 4**2 == 16
assert eq(d**2, 48 - 32 * r3 + 16) and eq(d**2, 64 - 32 * r3)
assert eq(area2, 32 - 16 * r3)
ans2 = 32 - 16 * r3
# Wrong choices (A 14-8r3, B 4r3-4, C 32-16r3 correct, D 64-32r3, E 16):
#  B: stop at the diagonal
assert eq(d, 4 * r3 - 4)
#  D: forget the half (diagonal squared)
assert eq(d**2, 64 - 32 * r3)
#  A: use root3/4 for the height: tips at sqrt3 and 4 - sqrt3, distance 4 - 2*sqrt3, half its square
hw = r3 / 4 * 4
assert eq(hw, r3)
dw = (4 - hw) - hw
assert eq(dw, 4 - 2 * r3) and eq(dw**2 / 2, 14 - 8 * r3)
#  E: square each part separately: 48 - 16 = 32, half is 16
assert 48 - 16 == 32 and 32 // 2 == 16
choices2 = [14 - 8 * r3, 4 * r3 - 4, 32 - 16 * r3, 64 - 32 * r3, sp.Integer(16)]
assert [float(c) for c in choices2] == sorted(float(c) for c in choices2[:4]) + [16.0]
assert len({float(c) for c in choices2}) == 5 and eq(choices2[2], ans2)

# ---------------------------------------------------------------- Example 3: hexagon on a circle, sides 3,5,3,5,3,5
# Source: bank amc_practice_amc10_geometry_template:c5-056 (bank answer 47*sqrt3/2 agrees);
# solved here by extending sides (no law of cosines); choices rewritten (original set).
P1, P2, P3 = (0, 0), (11, 0), (sp.Rational(11, 2), 11 * r3 / 2)   # big triangle, side 11


def along(p, q, t):
    L = dist(p, q)
    return (p[0] + (q[0] - p[0]) * t / L, p[1] + (q[1] - p[1]) * t / L)


H = [along(P1, P3, 3), along(P1, P2, 3), along(P2, P1, 3), along(P2, P3, 3), along(P3, P2, 3), along(P3, P1, 3)]
# H in order: (3/2, 3r3/2), (3,0), (8,0), (19/2, 3r3/2), (7, 4r3), (4, 4r3)
expect = [(sp.Rational(3, 2), 3 * r3 / 2), (3, 0), (8, 0), (sp.Rational(19, 2), 3 * r3 / 2), (7, 4 * r3), (4, 4 * r3)]
assert all(eq(H[i][0], expect[i][0]) and eq(H[i][1], expect[i][1]) for i in range(6))
hs = [dist(H[k], H[(k + 1) % 6]) for k in range(6)]
assert [int(sp.nsimplify(x)) for x in hs] == [3, 5, 3, 5, 3, 5]
O = (sp.Rational(11, 2), 11 * r3 / 6)
R = dist(O, H[0])
assert all(eq(dist(O, p), R) for p in H) and eq(R**2, sp.Rational(49, 3))   # all six corners on one circle
# angle argument: centre angles alpha (3-chords) and beta (5-chords): 3a + 3b = 360 -> a + b = 120
Rf = math.sqrt(49 / 3)
a = 2 * math.degrees(math.asin(3 / (2 * Rf)))
b = 2 * math.degrees(math.asin(5 / (2 * Rf)))
assert abs(3 * a + 3 * b - 360) < 1e-9 and abs(a + b - 120) < 1e-9
# a 3-piece and a 5-piece: 360 in all, minus 120 at the centre = 240 = four base angles (two equal pairs)
assert 180 + 180 == 360 and 360 - 120 == 240 and 240 // 2 == 120
assert abs((180 - a) / 2 + (180 - b) / 2 - 120) < 1e-9
# every hexagon corner is 120 (coordinates)
for k in range(6):
    p, q, r_ = H[k - 1], H[k], H[(k + 1) % 6]
    v1 = (float(p[0] - q[0]), float(p[1] - q[1]))
    v2 = (float(r_[0] - q[0]), float(r_[1] - q[1]))
    ang = math.degrees(math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)))
    assert abs(ang - 120) < 1e-9
# extending the three 5-sides: corner cut-offs have base angles 180 - 120 = 60 -> equilateral, side 3; big side 3+5+3
assert 180 - 120 == 60 and 3 + 5 + 3 == 11
assert eq(dist(P1, H[0]), 3) and eq(dist(P1, H[1]), 3)
A_big = r3 / 4 * 121
A_small = r3 / 4 * 9
assert 11**2 == 121 and 3**2 == 9 and 3 * 9 == 27 and 121 - 27 == 94
area3 = A_big - 3 * A_small
assert eq(area3, r3 / 4 * 94) and eq(area3, 47 * r3 / 2) and eq(shoelace(H), area3)
# same answer extending the 3-sides instead: side 5+3+5 = 13, cut three side-5 triangles: 169 - 75 = 94
assert 13**2 - 3 * 25 == 94
# Wrong choices (A 23r3/2, B 47r3/2 correct, C 24r3, D 121r3/4, E 47r3):
assert eq(r3 / 4 * (121 - 3 * 25), 23 * r3 / 2)   # A: cut off side-5 triangles from the side-11 triangle
assert eq(6 * r3 / 4 * 4**2, 24 * r3)             # C: regular hexagon with side 4 (Example 1's answer)
assert eq(A_big, 121 * r3 / 4)                    # D: forgot to cut off the corners
assert eq(r3 / 2 * 94, 47 * r3)                   # E: root3/2 in place of root3/4
choices3 = [23 * r3 / 2, 47 * r3 / 2, 24 * r3, 121 * r3 / 4, 47 * r3]
assert [float(c) for c in choices3] == sorted(float(c) for c in choices3)
assert float(47 * r3 / 2) < float(24 * r3)  # 23.5 root3 vs 24 root3: close but not equal

# ---------------------------------------------------------------- Common traps (side 4: h = 2r3, A = 4r3)
assert eq(r3 / 4 * 16, 4 * r3)
assert eq(r3 / 2 * 16, 8 * r3) and eq(8 * r3, 2 * 4 * r3)     # trap 1: root3/2 with s^2 -> double
assert sp.Rational(1, 2) * 4 * 4 == 8 and 8 > float(4 * r3)   # trap 2: side as height -> 8, too big
assert float(2 * r3) < 4                                       # the height is shorter than the side
assert eq(r3 / 4 * 4, r3)                                      # (forgetting to square: root three; not narrated)
# trap 3: isosceles 5, 5, 6: half base 3, height 4 (3-4-5), area 12; formula with side 5 gives 25r3/4
assert 3**2 + 4**2 == 5**2 and sp.Rational(1, 2) * 6 * 4 == 12
assert not eq(r3 / 4 * 25, 12)

# ---------------------------------------------------------------- Pro tips
for s in range(1, 30):
    assert eq(6 * r3 / 4 * s**2, 3 * r3 / 2 * s**2)            # hexagon = 6 triangles = (3 r3 / 2) s^2
    h = r3 / 2 * s
    # centre (centroid) at (s/2, h/3): distance to each side = h/3, to each corner = 2h/3
    C0 = (sp.Rational(s, 2), h / 3)
    corners = [(0, 0), (s, 0), (sp.Rational(s, 2), h)]
    assert all(eq(dist(C0, c), 2 * h / 3) for c in corners)
    for p, q in [(corners[0], corners[1]), (corners[1], corners[2]), (corners[2], corners[0])]:
        # point-to-line distance
        num = sp.Abs((q[0] - p[0]) * (p[1] - C0[1]) - (p[0] - C0[0]) * (q[1] - p[1]))
        assert eq(num / dist(p, q), h / 3)
    # why: three triangles from the centre, each 1/2 * s * r, make the whole: 3 r = h
    r = h / 3
    assert eq(3 * sp.Rational(1, 2) * s * r, sp.Rational(1, 2) * s * h)
# side 6: height 3r3, radii r3 and 2r3
assert eq(r3 / 2 * 6, 3 * r3) and eq(3 * r3 / 3, r3) and eq(2 * 3 * r3 / 3, 2 * r3)

# ---------------------------------------------------------------- Short: only numbers from above
# proof scene: root3/2 s, 1/2 s h, root3/4 s^2 (checked); use scene: hexagon side 4 -> 4 r3 each, 24 r3 total (checked)
print("all checks pass")
