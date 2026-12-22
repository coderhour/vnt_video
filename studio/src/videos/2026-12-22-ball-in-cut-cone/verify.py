"""Checks for 2026-12-22-ball-in-cut-cone (amc_practice_amc10_geometry_template:c2-006).

Frustum (cone with its top cut off) with face radii r=4 (top) and R=9 (bottom); a ball touches
both faces and the slanted side all the way round. Volume = 532 pi (choice D, index 3).
"""
from fractions import Fraction as F
import math


def solve_numeric(r, R):
    """Brute force: in the cross-section (bottom face on y=0, axis x=0), the ball touches both
    faces, so its center is (0, h/2) with radius h/2. Find h by bisection so the distance from
    the center to the slanted line through (R, 0) and (r, h) equals h/2."""
    def gap(h):
        # line through (R,0),(r,h): h*x + (R-r)*y - h*R = 0
        cx, cy = 0.0, h / 2
        d = abs(h * cx + (R - r) * cy - h * R) / math.hypot(h, R - r)
        return d - h / 2
    lo, hi = 1e-9, 1000.0
    assert gap(lo) > 0 and gap(hi) < 0
    for _ in range(200):
        mid = (lo + hi) / 2
        if gap(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def volume_numeric(r, R, h, n=200000):
    """Volume by slicing into thin discs (midpoint rule)."""
    tot = 0.0
    for i in range(n):
        y = (i + 0.5) * h / n
        rad = R + (r - R) * y / h
        tot += math.pi * rad * rad * h / n
    return tot / math.pi  # in units of pi


def frustum(r, R, h):
    return F(h, 3) * (r * r + r * R + R * R)  # in units of pi


def check(r, R, expected_h, expected_ball, expected_vol):
    # brute-force height
    h_num = solve_numeric(r, R)
    assert abs(h_num - expected_h) < 1e-9, h_num
    # Solution 1: tangent lengths -> slant = r + R; Pythagoras with leg R - r
    slant = r + R
    assert slant ** 2 - (R - r) ** 2 == expected_h ** 2
    # ball radius = half the height = sqrt(r*R) (right angle at the center)
    assert F(expected_h, 2) == expected_ball and expected_ball ** 2 == r * R
    # tangent point splits the slanted side into r and R; check numerically
    # the touch point on the slant is at distance r from the top corner
    hx, hy = r, expected_h          # top corner
    bx, by = R, 0                   # bottom corner
    L = math.hypot(hx - bx, hy - by)
    tx, ty = hx + (bx - hx) * r / L, hy + (by - hy) * r / L
    assert abs(math.hypot(tx, ty - expected_h / 2) - expected_h / 2) < 1e-9
    # frustum formula
    V = frustum(r, R, expected_h)
    assert V == expected_vol, V
    # Solution 2: big cone minus small cone (similar triangles)
    small_h = F(r * expected_h, R - r)
    big_h = small_h + expected_h
    assert F(R, r) == big_h / small_h
    big = F(1, 3) * R * R * big_h
    small = F(1, 3) * r * r * small_h
    assert big - small == expected_vol, (big, small)
    # numeric slicing volume
    assert abs(volume_numeric(r, R, expected_h) - float(expected_vol)) < 1e-6
    return small_h, big_h, big, small


# ---- main question ----
small_h, big_h, big, small = check(4, 9, 12, 6, 532)
assert small_h == F(48, 5) and big_h == F(108, 5)
assert big == F(2916, 5) and small == F(256, 5) and big - small == F(2660, 5) == 532
assert 4 ** 2 + 4 * 9 + 9 ** 2 == 133 and 4 * 133 == 532

choices = [266, 388, 507, 532, 676]  # times pi
correct_index = 3
assert choices[correct_index] == 532

# hook: ball's width (12) vs slanted side (13): the slanted side is longer
assert 2 * 6 == 12 < 13 == 4 + 9

# traps
assert F(6, 3) * 133 == 266               # A: ball radius 6 used as the height
assert F(12, 3) * (16 + 81) == 388        # B: middle term 4*9 dropped
assert F(13, 2) ** 2 * 12 == 507          # C: cylinder, average radius 6.5, height 12
assert F(12, 3) * (4 + 9) ** 2 == 676     # E: (4+9)^2 instead of 16+36+81
# none of the traps equals the answer, and all five choices are distinct
assert len(set(choices)) == 5

# ---- variant: radii 2 and 8 ----
small_h, big_h, big, small = check(2, 8, 8, 4, 224)
assert 10 ** 2 - 6 ** 2 == 64 and 2 + 8 == 10
assert 2 ** 2 + 2 * 8 + 8 ** 2 == 84 and F(8, 3) * 84 == 224
assert small_h == F(8, 3) and big_h == F(32, 3)

print("all checks pass: answer 532 pi (D); variant 224 pi")
