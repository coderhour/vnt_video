"""Verify 2026-12-14-fold-a-onto-m (amc_practice_amc8_geometry_template:c1-968).

Square ABCD side 18, A=(0,0) B=(18,0) C=(18,18) D=(0,18) (y up). M on CD with DM = 6 -> M=(6,18).
Fold so A lands on M. Area of the folded shape (union seen from above)?
Choices 180, 192, 198, 204, 216; correct_index 3 -> 204.
"""
from fractions import Fraction as F
import math

CHOICES = [180, 192, 198, 204, 216]
CORRECT_INDEX = 3


def solve(s, d):
    """Exact data for square side s, M=(d, s), fold A onto M."""
    s, d = F(s), F(d)
    # crease = perpendicular bisector of AM: d*x + s*y = (d^2+s^2)/2
    c = (d * d + s * s) / 2
    AP = c / s                     # crease at x=0
    BQ = (c - d * s) / s           # crease at x=s
    k = (d * s - c) / (d * d + s * s)
    K = (s - 2 * k * d, -2 * k * s)  # image of B
    moved = (AP + BQ) / 2 * s
    stayed = s * s - moved
    # R: edge M->K meets x = s
    t = (s - d) / (K[0] - d)
    R = (s, s + t * (K[1] - s))
    over = F(1, 2) * (R[1] - BQ) * (K[0] - s) if K[0] > s else F(0)
    return dict(s=s, d=d, AP=AP, BQ=BQ, K=K, R=R, moved=moved, stayed=stayed, over=over,
                total=stayed + over)


def shoelace(pts):
    a = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
        a += x1 * y2 - x2 * y1
    return abs(F(a)) / 2


def brute_area(s, d, step=0.02):
    """Grid-sample the union of the part that stayed and the folded flap."""
    s, d = float(s), float(d)
    c = (d * d + s * s) / 2
    n2 = d * d + s * s
    cnt = 0
    x = -2 + step / 2
    while x < s + 4:
        y = -2 + step / 2
        while y < s + 2:
            inside = 0 <= x <= s and 0 <= y <= s
            hit = inside and d * x + s * y >= c          # stayed side
            if not hit:
                # reflect (x,y) over crease; if the preimage is on A's side inside the square, flap covers it
                k = (d * x + s * y - c) / n2
                px, py = x - 2 * k * d, y - 2 * k * s
                if 0 <= px <= s and 0 <= py <= s and d * px + s * py <= c:
                    hit = True
            cnt += hit
            y += step
        x += step
    return cnt * step * step


# ---------- main problem ----------
r = solve(18, 6)
assert r["AP"] == 10 and r["BQ"] == 4
assert r["K"] == (F(102, 5), F(36, 5))           # K = (20.4, 7.2): outside, past BC
assert r["K"][0] > 18                            # hook: a corner pokes out past the edge
assert r["moved"] == 126 and r["stayed"] == 198
assert r["R"] == (18, 9)
assert r["over"] == 6
assert r["total"] == 204
assert CHOICES[CORRECT_INDEX] == r["total"]
# union polygon P D C R K Q
P, D, C, Q = (0, 10), (0, 18), (18, 18), (18, 4)
assert shoelace([P, D, C, r["R"], r["K"], Q]) == 204
ba = brute_area(18, 6)
assert abs(ba - 204) < 0.5, ba
# answer is unique among choices
assert [x for x in CHOICES if x == 204] == [204]

# ---------- Solution 1 lines ----------
x = 10
assert x * x == (18 - x) ** 2 + 6 ** 2           # x^2 = (18-x)^2 + 6^2
assert 36 * x == 360                             # after cancelling x^2: 324 - 36x + 36 = 0 -> 36x = 360
assert 18 ** 2 + 6 ** 2 == 360
y = 4
assert 18 ** 2 + y ** 2 == 12 ** 2 + (18 - y) ** 2   # QA^2 = QM^2, MC = 12
assert 18 - 6 == 12
assert 36 * y == 144
assert F(10 + 4, 2) * 18 == 126
assert 18 * 18 == 324 and 324 - 126 == 198
# triangle PDM: PD 8, DM 6, PM 10
assert 18 - 10 == 8 and 8 ** 2 + 6 ** 2 == 10 ** 2
# angle at M of flap is 90: vectors M->P and M->K perpendicular
M = (F(6), F(18)); K = r["K"]
assert (P[0] - M[0]) * (K[0] - M[0]) + (P[1] - M[1]) * (K[1] - M[1]) == 0
# MCR ~ PDM: MC 12 <-> PD 8 (x 3/2), CR 9 <-> DM 6, MR 15 <-> PM 10
assert F(12, 8) == F(3, 2) and 6 * F(3, 2) == 9 and 10 * F(3, 2) == 15
assert 18 - r["R"][1] == 9                       # CR = 9
assert math.isclose(math.dist((6, 18), (18, 9)), 15)  # MR = 15
assert math.isclose(math.dist((6, 18), (float(K[0]), float(K[1]))), 18)  # MK = old AB = 18
assert 18 - 15 == 3                              # RK = 3
assert math.isclose(math.dist((18, 9), (float(K[0]), float(K[1]))), 3)
assert math.isclose(math.dist((18, 4), (float(K[0]), float(K[1]))), 4)   # KQ = old BQ = 4
assert F(3 * 4, 2) == 6
assert 198 + 6 == 204
# (QR = 5, and CR + RQ = 9 + 5 = 14 = CQ, kept for the builder's check only)
assert 9 + 5 == 18 - 4

# ---------- Solution 2 (grid steps) ----------
assert (6, 18) == (6 - 0, 18 - 0)                # A to M: 6 right, 18 up
assert (3, 9) == (6 // 2, 18 // 2)               # middle of AM
# quarter turn of (1, 3) -> (3, -1): perpendicular
assert 1 * 3 + 3 * (-1) == 0
assert 9 + 1 == 10                               # 3 left climbs 1 -> P at 10
assert 9 - 5 == 4 and 15 == 18 - 3 and 15 // 3 == 5   # 15 right drops 5 -> Q at 4
assert 18 - 10 == 8 and 18 - 4 == 14             # stayed trapezoid sides 8 and 14
assert F(8 + 14, 2) * 18 == 198

# ---------- Traps ----------
assert 198 == r["stayed"]                        # 198: only the part that stayed (bank note)
assert 198 - 6 == 192                            # 192: subtracts the overhang (bank note)
assert 180 < 198                                 # 180: smaller than the part that never moved
assert 216 - 198 == 18 and 18 != 6               # 216: would need 18 hanging over; overhang is 6

# ---------- Figure off-scale check (pre-pause) ----------
# A to-scale drawing measures 204 by construction. Draw M at DM_draw = 4 (of side 18) before the pause.
v = solve(18, 4)
meas = float(v["total"])                         # measured with side 18 as the ruler
assert v["K"][0] > 18                            # overhang still visible
nearest = min(CHOICES, key=lambda c: abs(c - meas))
assert nearest != 204, (meas, nearest)           # 196.9 -> 198
meas6 = meas * (6 / 4) ** 2                      # DM label 6 used as the ruler
assert min(CHOICES, key=lambda c: abs(c - meas6)) != 204
print("pre-pause figure (DM drawn 4): measured", round(meas, 1), "nearest", nearest, "; with DM ruler", round(meas6))

# ---------- Variant: side 24, M midpoint of CD ----------
w = solve(24, 12)
assert w["AP"] == 15 and w["BQ"] == 3
assert 15 ** 2 == (24 - 15) ** 2 + 12 ** 2
assert 24 ** 2 + 3 ** 2 == 12 ** 2 + (24 - 3) ** 2
assert w["moved"] == 216 and F(15 + 3, 2) * 24 == 216
assert 24 * 24 == 576 and 576 - 216 == 360 and w["stayed"] == 360
# PDM: PD 9, DM 12, PM 15; MCR: MC 12 <-> PD 9 (x 4/3): CR 16, MR 20
assert 24 - 15 == 9 and 9 ** 2 + 12 ** 2 == 15 ** 2
assert 12 * F(4, 3) == 16 and 15 * F(4, 3) == 20
assert w["R"] == (24, 8) and 24 - 8 == 16
assert 24 - 20 == 4                              # RK = 4, KQ = 3
assert w["over"] == 6 and F(4 * 3, 2) == 6
assert w["total"] == 366 and 360 + 6 == 366
assert abs(brute_area(24, 12, 0.03) - 366) < 0.8
print("main:", r["total"], "variant:", w["total"], "brute:", round(ba, 2))
print("ALL OK")
