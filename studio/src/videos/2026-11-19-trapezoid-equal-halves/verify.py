"""Verify 2026-11-19-trapezoid-equal-halves (amc_practice_amc8_geometry_template:c1-361).

Trapezoid ABCD, AB = 17 parallel to DC = 7. A segment of length x, parallel to AB,
cuts it into two parts of equal area. Find x.
Choices 10, 12, 13, 14, 15; correct_index = 2 (13).
"""
from fractions import Fraction as F
from math import isqrt, sqrt, isclose

CHOICES = [10, 12, 13, 14, 15]
CORRECT_INDEX = 2


def trap_area(a, b, h):
    return (a + b) * h / 2


def cut_areas(top, bottom, x, H=1.0):
    """Areas above / below a parallel cut of length x in a trapezoid of height H.
    Width grows linearly from top to bottom."""
    t = (x - top) / (bottom - top)          # fraction of the height down to the cut
    return trap_area(top, x, t * H), trap_area(x, bottom, (1 - t) * H)


# --- brute force: scan cut lengths, for several heights and leans (height must not matter)
def equal_cut(top, bottom, H, frac=F(1, 2)):
    lo, hi = float(top), float(bottom)
    total = trap_area(top, bottom, H)
    for _ in range(200):
        mid = (lo + hi) / 2
        up, _ = cut_areas(top, bottom, mid, H)
        if up < frac * total:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


for H in (0.5, 3, 10, 40):
    x = equal_cut(7, 17, H)
    assert isclose(x, 13, abs_tol=1e-9), (H, x)
print("brute force: x = 13 for heights 0.5, 3, 10, 40 (height never matters)")
assert CHOICES[CORRECT_INDEX] == 13

# --- independent coordinate check: shoelace on the actual polygons (true-scale figure, apex E at origin, y down)
def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2

D, C, P, Q, A, B = (-3.5, 7), (3.5, 7), (-6.5, 13), (6.5, 13), (-8.5, 17), (8.5, 17)
top_piece, bottom_piece = shoelace([D, C, Q, P]), shoelace([P, Q, B, A])
assert isclose(top_piece, bottom_piece) and isclose(top_piece, 60), (top_piece, bottom_piece)
assert isclose(Q[0] - P[0], 13) and isclose(C[0] - D[0], 7) and isclose(B[0] - A[0], 17)
print(f"shoelace on true-scale coords: top piece {top_piece}, bottom piece {bottom_piece}")

# --- Solution 1: triangle tiles (base n triangle = n*n tiles of base 1; row k from apex has 2k-1 tiles)
def tiles(n):
    return sum(2 * k - 1 for k in range(1, n + 1))

assert tiles(2) == 4 and tiles(3) == 9          # demo: base two -> 4, base three -> 9
big, small = tiles(17), tiles(7)
assert (big, small) == (289, 49)
trap = big - small
assert trap == 240 and trap // 2 == 120
above = small + 120
assert above == 169 and isqrt(above) ** 2 == above and isqrt(above) == 13
assert big - tiles(13) == 120                    # check the bottom part
assert sum(2 * k - 1 for k in range(8, 14)) == 120 and sum(2 * k - 1 for k in range(14, 18)) == 120
print("sol1: 289 - 49 = 240, half 120, 49 + 120 = 169 = 13 x 13, bottom 289 - 169 = 120")

# --- Solution 2: heights g(x-7), g(17-x); (x+7)(x-7) = (17+x)(17-x) -> x^2 - 49 = 289 - x^2
for g in (0.3, 1, 2.5):
    x = 13
    up = trap_area(7, x, g * (x - 7))
    down = trap_area(x, 17, g * (17 - x))
    assert isclose(up, down)
assert (13 + 7) * (13 - 7) == (17 + 13) * (17 - 13) == 120
assert 289 + 49 == 338 and 338 // 2 == 169
assert (49 + 289) // 2 == 169                    # average of the two squares
print("sol2: x^2 - 49 = 289 - x^2, 2x^2 = 338, x^2 = 169, average of 49 and 289")

# --- Traps, as spoken
assert 17 - 7 == 10                              # A: subtract
assert (7 + 17) // 2 == 12                       # B: the middle line
assert 12 * 12 == 144 and 144 - 49 == 95 and 289 - 144 == 145   # B: unfair split
assert tiles(10) - 49 == 51 and tiles(10) - 49 < 95             # A: cut higher, top even smaller
assert 14 * 14 == 196 and 196 - 49 == 147 and 289 - 196 == 93   # D: too far down
assert 15 * 15 == 225 and 225 - 49 == 176 and 289 - 225 == 64   # E: too far down
for c in CHOICES:
    up, down = cut_areas(7, 17, c, 10)
    print(f"  choice {c}: top {up:.1f} vs bottom {down:.1f} (tiles {c*c-49} vs {289-c*c})")
    assert isclose(up, down) == (c == 13)
# midline (12) and 10 sit above the fair cut, 14 and 15 below it (cut length grows going down)
assert 10 < 12 < 13 < 14 < 15
print("traps: 10 = 17-7, 12 = middle (95 vs 145), 14 -> 147 vs 93, 15 -> 176 vs 64")

# --- Variant: bases 5 and 11, top part = one quarter of the area
vb, vs = tiles(11), tiles(5)
assert (vb, vs) == (121, 25) and vb - vs == 96 and 96 // 4 == 24
assert vs + 24 == 49 and isqrt(49) == 7
xv = equal_cut(5, 11, 6, F(1, 4))
assert isclose(xv, 7, abs_tol=1e-9)
assert (5 + 11) / 2 != 7                         # not the middle line (8)
print(f"variant: 121 - 25 = 96, quarter 24, 25 + 24 = 49 -> cut {xv:.6f} = 7 (middle line would be 8)")

# --- Off-scale figures (pixels). Measure the drawn cut with every ruler a kid could use.
def nearest(v, opts):
    return min(opts, key=lambda c: abs(c - v))

def rulers(top_px, bot_px, cut_px, top, bot):
    return {
        "top label": cut_px * top / top_px,
        "bottom label": cut_px * bot / bot_px,
        "sum of labels": cut_px * (top + bot) / (top_px + bot_px),
        "difference": top + (cut_px - top_px) * (bot - top) / (bot_px - top_px),
        "difference as ruler": cut_px * (bot - top) / (bot_px - top_px),
    }

# main pre-pause figure: bottom 260 px (17), top 140 px (7), dashed cut 175 px
H_px = 153
for name, v in rulers(140, 260, 175, 7, 17).items():
    n = nearest(v, CHOICES)
    print(f"  off-scale main, {name}: {v:.2f} -> nearest {n}")
    assert n != 13, name
y_cut = H_px * (175 - 140) / 120
print(f"  main off-scale coords: A(0,{H_px}) B(260,{H_px}) C(200,0) D(60,0); cut y={y_cut:.1f}, "
      f"x {60 - 60 * y_cut / H_px:.1f}..{200 + 60 * y_cut / H_px:.1f}")
# the drawn cut must not look fair either: its drawn top piece is the smaller one
up_px, down_px = cut_areas(140, 260, 175, H_px)
assert up_px < down_px
# true-scale ratio would be 7:17 -> drawn 140:260 is clearly off (true top would be 107 px)
assert abs(260 * 7 / 17 - 140) > 25

# variant pre-pause figure: bottom 260 px (11), top 150 px (5), cut 240 px; answer 7 must not be nearest
for name, v in rulers(150, 260, 240, 5, 11).items():
    print(f"  off-scale variant, {name}: {v:.2f}")
    assert abs(v - 7) > 0.9 and round(v) != 7, name
y_v = H_px * (240 - 150) / 110
print(f"  variant off-scale coords: A(0,{H_px}) B(260,{H_px}) C(205,0) D(55,0); cut y={y_v:.1f}, "
      f"x {55 - 55 * y_v / H_px:.1f}..{205 + 55 * y_v / H_px:.1f}")

print("ALL CHECKS PASS")
