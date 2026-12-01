"""Verify amc_practice_amc10_geometry_template:c2-018 (obtuse lens) and its variant.

Rectangle ABCD, A=(0,0), B=(8,0), C=(8,h), D=(0,h).  P inside; angle APB and angle CPD both obtuse.
Main: h = 4*sqrt(3) -> 16pi/3 - 8sqrt3 (choice B, index 1).  Variant: h = 4*sqrt(2) -> 8pi - 16.
"""
import math
import numpy as np

S3, S2, PI = math.sqrt(3), math.sqrt(2), math.pi


def brute_area(w, h, n=4000):
    """Midpoint grid over the rectangle; count points where both angles are obtuse (dot product < 0)."""
    xs = (np.arange(n) + 0.5) * w / n
    ys = (np.arange(n) + 0.5) * h / n
    X, Y = np.meshgrid(xs, ys)
    # angle APB obtuse  <=>  (A-P).(B-P) < 0
    apb = (0 - X) * (w - X) + (0 - Y) * (0 - Y) < 0
    # angle CPD obtuse  <=>  (C-P).(D-P) < 0
    cpd = (w - X) * (0 - X) + (h - Y) * (h - Y) < 0
    return (apb & cpd).mean() * w * h


def lens_by_segments(r, d):
    """Two equal circles radius r, centers d apart: 2 * (sector - triangle)."""
    half = math.acos((d / 2) / r)          # half the central angle
    theta = 2 * half
    sector = 0.5 * r * r * theta
    tri = 0.5 * r * r * math.sin(theta)
    return 2 * (sector - tri), math.degrees(theta), sector, tri


# ---------- Thales check: on the circle angle is 90, inside > 90, outside < 90 ----------
def angle_APB(px, py, w=8):
    v1 = (-px, -py); v2 = (w - px, -py)
    c = (v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))
    return math.degrees(math.acos(c))

for t in [0.3, 1.0, 1.7, 2.5]:            # points on the circle centre (4,0) r 4
    assert abs(angle_APB(4 + 4 * math.cos(t), 4 * math.sin(t)) - 90) < 1e-9
assert angle_APB(4, 2) > 90                # inside
assert angle_APB(4, 6) < 90                # outside
assert abs(angle_APB(4, 4) - 90) < 1e-9    # top of the circle: right angle

# ---------- main question ----------
w, h = 8, 4 * S3
r, d = w / 2, h
assert abs(d - 6.928203) < 1e-6 and d < 2 * r           # circles overlap (6.93 < 8)
# chord sits at height h/2 = 2 root 3; distance centre->chord 2 root 3; half chord 2
assert abs(math.sqrt(r * r - (d / 2) ** 2) - 2) < 1e-12  # half-chord 2 -> chord 4 = radius -> equilateral
lens, theta, sector, tri = lens_by_segments(r, d)
assert abs(theta - 60) < 1e-9
assert abs(sector - 8 * PI / 3) < 1e-12                  # 60/360 * 16 pi
assert abs(tri - 4 * S3) < 1e-12                         # equilateral side 4: (root3/4)*16
ans = 16 * PI / 3 - 8 * S3
assert abs(lens - ans) < 1e-12
# Solution 2: two sectors minus rhombus O1 X O2 Y (diagonals 4 root 3 and 4)
rhombus = 0.5 * (4 * S3) * 4
assert abs(rhombus - 8 * S3) < 1e-12
assert abs((2 * sector - rhombus) - ans) < 1e-12
# lens lies inside the rectangle: y from h-4 to 4, x from 2 to 6
assert 0 < h - 4 and 4 < h
bf = brute_area(w, h)
print(f"main: formula {ans:.5f}, brute force {bf:.5f}")
assert abs(bf - ans) < 2e-3

choices = [8 * PI / 3 - 4 * S3, 16 * PI / 3 - 8 * S3, 8 * PI / 3, 16 * PI / 3 - 4 * S3, 16 * PI / 3]
correct_index = 1
best = min(range(5), key=lambda i: abs(choices[i] - bf))
assert best == correct_index
for i, c in enumerate(choices):
    print(f"  choice {'ABCDE'[i]}: {c:.4f}")
# trap stories
assert abs(choices[0] - (sector - tri)) < 1e-12          # A: one segment
assert abs(choices[2] - sector) < 1e-12                  # C: one sector, no triangle
assert abs(choices[3] - (2 * sector - tri)) < 1e-12      # D: two sectors minus one triangle
assert abs(choices[4] - 2 * sector) < 1e-12              # E: two sectors, no triangles
# E is bigger than the region could be? sanity: E (16.76) vs rectangle 55.4 -- fine, it's the overlap count
print(f"  rectangle area {w*h:.3f}")

# ---------- variant: AB = 8, BC = 4 root 2 ----------
w2, h2 = 8, 4 * S2
assert abs(math.sqrt(16 - (h2 / 2) ** 2) - 2 * S2) < 1e-12   # half chord 2 root 2
lens2, theta2, sector2, tri2 = lens_by_segments(4, h2)
assert abs(theta2 - 90) < 1e-9
assert abs(sector2 - 4 * PI) < 1e-12        # quarter of 16 pi
assert abs(tri2 - 8) < 1e-12                # right isosceles legs 4
ans2 = 8 * PI - 16
assert abs(lens2 - ans2) < 1e-12
assert abs(2 * sector2 - 0.5 * (4 * S2) * (4 * S2) - ans2) < 1e-12   # rhombus = square side 4, area 16
bf2 = brute_area(w2, h2)
print(f"variant: formula {ans2:.5f}, brute force {bf2:.5f}")
assert abs(bf2 - ans2) < 2e-3
print("all checks passed")
