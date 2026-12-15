"""Verify amc_practice_amc8_geometry_template:c1-764 (12x6 rectangle, half circle on bottom, quarter circles at top corners, r=6).
Coordinates: rectangle [0,12]x[0,6], y UP. Half circle centre H=(6,0); quarter circles centred TL=(0,6), TR=(12,6)."""
from math import pi, hypot, isclose
from fractions import Fraction as F

R = 6
H, TL, TR = (6, 0), (0, 6), (12, 6)
inside = lambda p, c, r=R: hypot(p[0]-c[0], p[1]-c[1]) <= r

# --- brute force: midpoint grid integration of the shaded region (in half disk AND in a top-corner disk, inside rect)
N = 2400  # cells across 12
h = 12 / N
cnt = 0
for i in range(N):
    x = (i + .5) * h
    for j in range(N // 2):
        y = (j + .5) * h
        p = (x, y)
        if inside(p, H) and (inside(p, TL) or inside(p, TR)):
            cnt += 1
area_bf = cnt * h * h
ans = 36*pi - 72
print("brute force", area_bf, "exact 36pi-72 =", ans)
assert abs(area_bf - ans) < 0.05

# choices (bank order), correct_index 3
choices = [9*pi-18, 72-18*pi, 18*pi-36, 36*pi-72, 36*pi-36]
best = min(range(5), key=lambda k: abs(choices[k]-area_bf))
assert best == 3, best

# --- leaf tips: bottom-left corner (0,0) and top middle (6,6) are 6 from both centres (left leaf)
for tip in [(0, 0), (6, 6)]:
    assert isclose(hypot(tip[0]-TL[0], tip[1]-TL[1]), 6) and isclose(hypot(tip[0]-H[0], tip[1]-H[1]), 6)
# radii TL->(0,0) is straight down, TL->(6,6) straight across: 90 deg; H->(0,0) straight left, H->(6,6) straight up
dot = lambda a, b: a[0]*b[0] + a[1]*b[1]
assert dot((0-0, 0-6), (6-0, 6-6)) == 0 and dot((0-6, 0-0), (6-6, 6-0)) == 0

# --- Solution 1 numbers as spoken
assert 36*pi/4 == 9*pi                      # quarter of 36 pi is 9 pi
assert F(6*6, 2) == 18                      # triangle legs 6,6 -> 18
piece = 9*pi - 18
leaf = 2*piece
assert isclose(leaf, 18*pi - 36)            # one leaf
assert isclose(2*leaf, 36*pi - 72)          # both leaves
assert round(36*pi-72) == 41                # "about forty-one"
assert 36*pi-72 > 72/2                      # "a bit more than half the rectangle's seventy-two"
# each piece really is slice minus triangle (brute force on the left leaf, split by the chord y = x)
lo = up = 0
for i in range(N // 2):
    x = (i + .5) * h
    for j in range(N // 2):
        y = (j + .5) * h
        if inside((x, y), H) and inside((x, y), TL):
            if y < x: lo += 1
            else: up += 1
assert abs(lo*h*h - piece) < 0.03 and abs(up*h*h - piece) < 0.03, (lo*h*h, up*h*h, piece)

# --- Solution 2: left 6x6 square = union of the two quarter disks (centres TL and H), leaf counted twice
gaps = 0
M = 600
for i in range(M + 1):
    for j in range(M + 1):
        p = (6*i/M, 6*j/M)
        if not (hypot(p[0]-0, p[1]-6) <= 6 + 1e-9 or hypot(p[0]-6, p[1]-0) <= 6 + 1e-9):
            gaps += 1
assert gaps == 0                            # "together they cover the whole square"
assert isclose(9*pi + 9*pi - 36, leaf)      # 18 pi = 36 + leaf

# --- traps as spoken
assert isclose(choices[0], piece)           # A: one of the four small pieces
assert isclose(choices[2], leaf)            # C: one leaf
assert isclose(choices[1], 6*12 - pi*36/2)  # B: rectangle 72 minus half circle 18 pi
outside_half = 0
for i in range(N):
    x = (i + .5) * h
    for j in range(N // 2):
        if not inside((x, (j + .5) * h), H): outside_half += 1
assert abs(outside_half*h*h - choices[1]) < 0.05   # "the area outside the half circle"
assert isclose(choices[4], 4*9*pi - 36)     # E: four quarter circles minus only one square
assert round(choices[4]) == 77 and choices[4] > 72  # "about seventy-seven, bigger than the rectangle"
assert isclose(4*9*pi - 2*36, ans)          # four quarter circles minus two squares = answer

# --- variant: square side 8, quarter circles radius 8 at top-left and bottom-right corners; leaf area
S = 8
vb = 0
K = 1600
hh = S / K
for i in range(K):
    x = (i + .5) * hh
    for j in range(K):
        y = (j + .5) * hh
        if hypot(x-0, y-S) <= S and hypot(x-S, y-0) <= S: vb += 1
var = 32*pi - 64
print("variant brute", vb*hh*hh, "exact 32pi-64 =", var)
assert abs(vb*hh*hh - var) < 0.05
assert 64*pi/4 == 16*pi and isclose(16*pi + 16*pi - 64, var)
assert isclose(2*(16*pi - 32), var)         # slice minus triangle: 16 pi - (8*8/2 = 32), two pieces

# --- figure honesty: leaves' share of the rectangle (figure is forced to scale by the geometry)
# OFF-SCALE CHECK: the figure cannot be drawn off-scale (circles must pass through the corners and the top middle,
# and any stretch keeps area ratios), so an eyeball estimate of the shaded share times the rectangle's 72 lands on D.
share = ans / 72
print("shaded / rectangle =", share)
eyeball = round(share, 2) * 72
assert min(range(5), key=lambda k: abs(choices[k] - eyeball)) == 3   # known, accepted: mitigate (no grid, no ticks, no 72 before the pause)
# the bank labels 12 and 6 as rulers: nothing in the choices sits near 12 or 6 except A (10.3), a wrong choice
assert min(range(5), key=lambda k: abs(choices[k] - 12)) == 0 and min(range(5), key=lambda k: abs(choices[k] - 6)) == 0
print("ALL CHECKS PASS")
