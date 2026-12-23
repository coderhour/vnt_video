"""Verify amc_practice_amc8_geometry_template:c1-775 (circle over two corner quarter circles in a 12 square).

Square (0,0)-(12,12). Quarter circles radius 6 centred at the bottom corners (0,0) and (12,0).
A circle touches both quarter circles (from outside) and the top side. Shaded = square minus the three white pieces.
Every number the narration says is asserted below.
"""
import math
from fractions import Fraction as F

S, A = 12, 6  # square side, quarter-circle radius

# --- Solution 1: Pythagoras, solved exactly, plus a brute-force scan over r ---------------------------
# centre (6, 12 - r); distance to (0,0) must equal 6 + r
def gap(r, side=S, a=A):
    return math.hypot(a, side - r) - (a + r)

# brute force: scan r on a fine grid, find the sign change
roots = [k / 1000 for k in range(1, 12000) if gap(k / 1000) > 0 >= gap((k + 1) / 1000)]
assert len(roots) == 1 and abs(roots[0] - 4) <= 1e-3, roots
# exact: 36 + (12-r)^2 = (6+r)^2  ->  36 + 144 - 24r + r^2 = 36 + 12r + r^2
r = F(144, 36)
assert r == 4
assert 6**2 + (12 - r) ** 2 == (6 + r) ** 2 == 100
# spoken expansion: left = 36 + 144 - 24r + r^2, right = 36 + 12r + r^2; cancel 36 and r^2 -> 144 - 24r = 12r -> 36r = 144
for t in range(-20, 21):
    assert (12 - t) ** 2 == 144 - 24 * t + t * t
    assert (6 + t) ** 2 == 36 + 12 * t + t * t
assert 144 - 24 * r == 12 * r and 36 * r == 144
cx, cy = 6, 12 - r  # centre (6, 8): six across, height 12 - r
assert (cx, cy) == (6, 8)
# circle inside the square, touches top, does not cross the quarter circles
assert cy + r == 12 and cx - r >= 0 and cx + r <= 12 and cy - r >= 0
assert math.isclose(math.hypot(cx, cy), A + r) and math.isclose(math.hypot(12 - cx, cy), A + r)
# quarter circles touch each other only at (6,0): 6 + 6 = 12
assert A + A == S

# --- area ---------------------------------------------------------------------------------------------
quarter = F(A * A, 4)  # in units of pi: 36pi / 4 = 9pi
assert quarter == 9
two_quarters = 2 * quarter
assert two_quarters == 18
top = r * r
assert top == 16
white = two_quarters + top
assert white == 34  # 18pi + 16pi = 34pi ; also 9 + 9 + 16
assert 9 + 9 + 16 == 34
assert S * S == 144
choices = [36, 34, 27, 25, 16]  # 144 - k*pi
correct_index = 1
assert choices[correct_index] == white

# Monte Carlo cross-check of the shaded area (independent of the formulas)
import random
random.seed(1)
N, hit = 400_000, 0
for _ in range(N):
    x, y = random.uniform(0, 12), random.uniform(0, 12)
    if x * x + y * y < 36 or (x - 12) ** 2 + y * y < 36 or (x - cx) ** 2 + (y - cy) ** 2 < float(r) ** 2:
        continue
    hit += 1
mc = 144 * hit / N
assert abs(mc - (144 - 34 * math.pi)) < 0.4, mc
# the three white pieces never overlap (sum of areas = area of union)
assert math.hypot(cx, cy) >= A + r - 1e-12

# --- Solution 2: the sides that change add to 18 -> 6-8-10 ----------------------------------------------
for t in [F(k, 10) for k in range(0, 61)]:
    assert (12 - t) + (6 + t) == 18
assert (6, 8, 10) == (2 * 3, 2 * 4, 2 * 5) and 8 + 10 == 18 and 6**2 + 8**2 == 10**2
assert 12 - r == 8 and 6 + r == 10
# only one r: hyp^2 - leg^2 strictly increasing in r on 0 < r < 6
vals = [(6 + t) ** 2 - (12 - t) ** 2 for t in [k / 100 for k in range(1, 600)]]
assert all(b > a for a, b in zip(vals, vals[1:]))
# brute force over whole-number triangles: leg 6, other leg + hyp = 18
assert [(b, c) for b in range(1, 18) for c in range(1, 18) if b + c == 18 and 36 + b * b == c * c] == [(8, 10)]

# --- traps (as spoken) ----------------------------------------------------------------------------------
# E: only the top circle (bank note)
assert top == 16 and choices[4] == 16
# D: one quarter circle + top circle (bank note): 9 + 16 = 25
assert quarter + top == 25 == choices[3]
# C: "what you'd get if you said the radius is three": fits between height 6 (quarter circles' top) and 12
assert (12 - 6) / 2 == 3 and two_quarters + 3 * 3 == 27 == choices[2]
assert cy - r == 4 and cy - r < 6  # real circle dips below height six
# A: a whole circle of radius six = 36pi; the white pieces make 34pi, not 36pi
assert 6 * 6 == 36 == choices[0] and white != 36

# --- off-scale figure before the pause ------------------------------------------------------------------
# Drawn: width 12 units (labels "12" across the top, "6" "6" on the bottom; NO label on a vertical side),
# drawn height H = 13.4 units, quarter circles radius 6, circle tangent to top and both arcs.
def drawn_r(H, a=6):
    return H * H / (2 * (a + H))  # from a^2 + (H - r)^2 = (a + r)^2
assert drawn_r(12) == 4
H = 13.4
rd = drawn_r(H)
assert math.isclose(math.hypot(6, H - rd), 6 + rd)
# rulers: the 12 (top width) and the 6 (bottom halves) are both horizontal, 1 unit = 1 drawn unit
for ruler_units, ruler_label in [(12, 12), (6, 6)]:
    est = rd * ruler_label / ruler_units
    est_white = 18 + est * est
    nearest = min(choices, key=lambda k: abs(k - est_white))
    assert nearest != 34, (est, est_white, nearest)
# eyeballed radius ~4.6: rounds to 5, never 4; area reads nearest choice A (36), never B
assert round(rd) != 4 and 4.55 < rd < 4.7 and min(choices, key=lambda k: abs(k - (18 + rd * rd))) == 36

# --- variant: 24 wide, 12 tall rectangle, quarter circles radius 12 at the bottom corners ----------------
VW, VH, VA = 24, 12, 12
vr = F(VH * VH, 2 * (VA + VH))  # from 144 + (12-r)^2 = (12+r)^2 -> 144 = 48r
assert vr == 3
assert 144 + 144 - 24 * vr == 144 + 24 * vr  # spoken: 144 - 24r = 24r -> 48r = 144
assert VA**2 + (VH - vr) ** 2 == (VA + vr) ** 2 == 225
assert (VH - vr) + (VA + vr) == 24 and (VH - vr, VA, VA + vr) == (9, 12, 15) == (3 * 3, 3 * 4, 3 * 5)
assert [(b, c) for b in range(1, 24) for c in range(1, 24) if b + c == 24 and 144 + b * b == c * c] == [(9, 15)]
vroots = [k / 1000 for k in range(1, 12000) if gap(k / 1000, 12, 12) > 0 >= gap((k + 1) / 1000, 12, 12)]
assert len(vroots) == 1 and abs(vroots[0] - 3) <= 1e-3
vcx, vcy = 12, VH - vr
assert vcx - vr >= 0 and vcx + vr <= VW and vcy - vr >= 0 and vcy + vr == VH
assert VA + VA == VW
v_quarter = F(VA * VA, 4)
assert v_quarter == 36
v_white = 2 * v_quarter + vr * vr
assert vr * vr == 9 and v_white == 81 and VW * VH == 288  # answer 288 - 81pi
assert 288 - 81 * math.pi > 0
# variant figure off-scale: drawn height 13.6 (width 24), labels horizontal only (24 top, 12 12 bottom)
vrd = drawn_r(13.6, 12)
assert math.isclose(math.hypot(12, 13.6 - vrd), 12 + vrd) and round(vrd) != 3 and 3.55 < vrd < 3.7

print("r =", r, "| shaded = 144 - 34pi ~", round(144 - 34 * math.pi, 3), "(choice B) | MC", round(mc, 3))
print("drawn r (H=13.4) =", round(rd, 3), "| variant r =", vr, "shaded = 288 - 81pi | variant drawn r =", round(vrd, 3))
print("all checks passed")
