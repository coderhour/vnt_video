"""Verify 2026-12-15-spheres-stacked-in-cone (amc_practice_amc10_mock_test_template:c2-058).

Cone: base radius 3, height 4. Sphere 1 touches base + slanted surface; each next sphere touches the previous one
and the slanted surface, all centered on the axis, forever. Total volume?
Choices: 9pi/2, 32pi/7, 36pi/7, 6pi, 9pi; correct_index 1 (32pi/7).
Every number spoken in narration.json is checked below (pi factored out: values are "multiples of pi").
"""
from fractions import Fraction as F
import math

CHOICES = [F(9, 2), F(32, 7), F(36, 7), F(6), F(9)]   # times pi
CORRECT_INDEX = 1

# ---------------- brute-force-ish: numeric chain in coordinates -------------------------------------------------
# Axial cross-section: apex at (0, 4), base on y = 0 from x = -3 to 3.  Right side line: 4x + 3y = 12.
def dist_to_side(y):          # distance from (0, y) to line 4x + 3y - 12 = 0
    return abs(3 * y - 12) / 5

def solve(f, lo, hi):
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(lo) * f(mid) <= 0: hi = mid
        else: lo = mid
    return (lo + hi) / 2

# sphere 1: center (0, r), r = dist to side
r1 = solve(lambda r: dist_to_side(r) - r, 0.01, 3.9)
radii, ys = [r1], [r1]
for _ in range(40):
    top = ys[-1] + radii[-1]
    # next sphere: center (0, top + r), radius r = dist to side
    r = solve(lambda r: dist_to_side(top + r) - r, 1e-15, 4 - top)
    radii.append(r); ys.append(top + r)
num_total = sum(4 / 3 * r ** 3 for r in radii)   # times pi
assert abs(r1 - 1.5) < 1e-12 and abs(radii[1] - 0.375) < 1e-12
assert abs(num_total - 32 / 7) < 1e-9, num_total
assert CHOICES[CORRECT_INDEX] == F(32, 7)
print("numeric chain: radii", [round(r, 6) for r in radii[:4]], "total volume = %.9f pi (32/7 = %.9f)" % (num_total, 32 / 7))

# ---------------- Solution 1 (exact) -------------------------------------------------------------------------------
assert 3 ** 2 + 4 ** 2 == 5 ** 2                      # slanted side 5; base 6
# tip distance = 5/3 r  (little right triangle ~ 3-4-5: radius <-> 3, tip distance <-> 5)
k = F(5, 3)
# first circle: 4 - r = 5/3 r ; times three: 12 - 3r = 5r -> 12 = 8r -> r = 3/2
r = F(12, 8)
assert 4 - r == k * r and 12 - 3 * r == 5 * r and r == F(3, 2)
d1 = k * r
assert d1 == F(5, 2)
# second: 5/2 - 5/3 x = 3/2 + x  -> 1 = 8/3 x -> x = 3/8
x = F(3, 8)
assert d1 - k * x == r + x and F(8, 3) * x == 1
assert x / r == F(1, 4)
ratio = F(1, 4)
vol_ratio = ratio ** 3
assert vol_ratio == F(1, 64)
V1 = F(4, 3) * r ** 3
assert V1 == F(9, 2)
# T = 9/2 + T/64  -> 63/64 T = 9/2 -> T = 32/7
T = V1 / (1 - vol_ratio)
assert T == V1 + T / 64 and F(63, 64) * T == V1 and T == F(32, 7)
print("Solution 1: r1 = 3/2, tip distance 5/2, x = 3/8 (ratio 1/4), V1 = 9/2 pi, T = %s pi" % T)

# ---------------- Solution 2 -------------------------------------------------------------------------------------
area, half_perim = F(6 * 4, 2), F(5 + 5 + 6, 2)
assert (area, half_perim) == (12, 8) and area / half_perim == F(3, 2)
top = 2 * F(3, 2)
assert top == 3 and 4 - top == 1 and F(1, 4) == (4 - top) / 4
assert V1 / F(63, 64) == F(32, 7)
print("Solution 2: inradius 12/8, top at 3, tiny cone height 1 = 1/4 of 4, 9/2 / (63/64) =", V1 / F(63, 64))

# ---------------- traps (as spoken) ------------------------------------------------------------------------------
assert CHOICES[0] == V1                                          # A: first sphere only
assert CHOICES[2] == V1 / (1 - F(1, 2) ** 3) == F(36, 7)         # C: radius ratio 1/2
assert CHOICES[3] == V1 / (1 - F(1, 4)) == F(6)                  # D: 1/4 used as the volume ratio (Zeno)
assert V1 / F(3, 4) == 6                                         # "nine pi over two, divided by three quarters"
assert CHOICES[4] == 2 * V1 == 9                                 # E: doubles the first sphere
print("traps: A", CHOICES[0], "C", CHOICES[2], "D", CHOICES[3], "E", CHOICES[4], "(times pi)")

# ---------------- variant: cone radius 4, height 3; total SURFACE area ------------------------------------------
# slice: base 8, sides 5 (3-4-5), area 12, half perimeter 9 -> r1 = 4/3
va, vs = F(8 * 3, 2), F(5 + 5 + 8, 2)
assert (va, vs) == (12, 9)
vr = va / vs
assert vr == F(4, 3) and 2 * vr == F(8, 3) and 3 - 2 * vr == F(1, 3)
vratio = (3 - 2 * vr) / 3
assert vratio == F(1, 9) and vratio ** 2 == F(1, 81)
S1 = 4 * vr ** 2
assert S1 == F(64, 9) and 4 * F(16, 9) == S1
VT = S1 / (1 - F(1, 81))
assert 1 - F(1, 81) == F(80, 81) and VT == F(36, 5)
# numeric check of the variant chain
def dside_v(y): return abs(3 * 4 * 0 + 4 * y - 12) / 5   # line through (4,0),(0,3): 3x + 4y = 12 -> dist from (0,y)
vr1 = solve(lambda r: dside_v(r) - r, 0.01, 2.9)
vrad, vy = [vr1], [vr1]
for _ in range(30):
    t = vy[-1] + vrad[-1]
    rr = solve(lambda r: dside_v(t + r) - r, 1e-15, 3 - t)
    vrad.append(rr); vy.append(t + rr)
assert abs(sum(4 * q * q for q in vrad) - 36 / 5) < 1e-9
print("variant: r1 = 4/3, ratio 1/9, S1 = 64/9 pi, total surface area = %s pi" % VT)

# ---------------- off-scale pre-pause figure ---------------------------------------------------------------------
# Drawn (pre-pause) cone: half-base 3, height 2*sqrt(10) (labels still say 3 and 4) -> slant 7, sin = 3/7.
H = 2 * math.sqrt(10)
s = 3 / 7
assert abs(math.hypot(3, H) - 7) < 1e-12
draw_ratio = (1 - s) / (1 + s)                       # 0.4
draw_r1 = 3 * H / (3 + 7)                           # inradius of drawn triangle
draw_total = 4 / 3 * draw_r1 ** 3 / (1 - draw_ratio ** 3)
vals = [float(c) for c in CHOICES]
nearest = min(range(5), key=lambda i: abs(vals[i] - draw_total))
assert nearest != CORRECT_INDEX, nearest
# the ratio a viewer might read off the drawing is nearer 1/2 (a trap) than 1/4
assert abs(draw_ratio - 0.5) < abs(draw_ratio - 0.25)
# true-scale reading would land exactly on the answer -> the bank-proportions figure must NOT be used pre-pause
assert abs(4 / 3 * 1.5 ** 3 / (1 - 1 / 64) - 32 / 7) < 1e-12
print("drawn figure: ratio %.3f, implied total %.2f pi -> nearest choice %s (not the answer)" % (draw_ratio, draw_total, "ABCDE"[nearest]))
# pixel layout of the drawn figure (apex (560,150), base y=790, 640 px tall)
sc = 640 / H
cy, rr, d = [], [], 7 / 3 * draw_r1
for i in range(5):
    rad = draw_r1 * draw_ratio ** i
    rr.append(round(rad * sc, 1)); cy.append(round(150 + 7 / 3 * rad * sc, 1))
print("drawn pre-pause px: half-base %.1f, radii %s, center y %s" % (3 * sc, rr, cy))
# true-scale (post-pause) px: apex (560,160), base y=800, 160 px/unit
print("true-scale px: half-base 480, radii", [240 / 4 ** i for i in range(4)],
      "center y", [160 + 5 / 3 * 240 / 4 ** i for i in range(4)], "touch pt of circle 1 (right):", (560 + 192, 160 + 256))
# variant drawn off-scale: half-base 4, drawn height 4.2 units (labels 4 and 3)
vs_ = 4 / math.hypot(4, 4.2)
vdr = (1 - vs_) / (1 + vs_)
assert abs(vdr - 1 / 9) > 0.05
print("variant drawn ratio %.3f (true 1/9)" % vdr)
print("ALL CHECKS PASSED")
