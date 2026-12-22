"""Checks for 2026-12-22-circle-between-arcs (amc_practice_amc10_geometry_template:c1-099).

Quarter circle: centre O(0,0), radius 20, A(20,0), B(0,20).
Semicircle on OA: centre M(10,0), radius 10 (upper half).
Little circle: touches OB (x = 0), the big arc (from inside) and the semicircle (from outside).
"""
from fractions import Fraction as F
from math import sqrt, isclose, hypot
import re

R, M, S = 20, 10, 10          # big radius, semicircle centre x, semicircle radius
CHOICES = [4, 5, 6, 8, 10]
CORRECT_INDEX = 1

# ---------- 1. brute force: scan circles that touch OB and the big arc, find the one touching the semicircle
def gap(r, R=R, M=M, S=S):
    """circle of radius r touching x=0 and the big arc from inside; return dist(P,M) - (S + r)."""
    h2 = (R - r) ** 2 - r ** 2
    if h2 < 0:
        return None
    h = sqrt(h2)
    return hypot(r - M, h) - (S + r)

best = min((abs(gap(i / 10000)), i / 10000) for i in range(1, 100000) if gap(i / 10000) is not None)
assert abs(best[1] - 5) < 1e-3, best
# gap is positive (circle floats above the semicircle) for r < 5, negative (cuts in) for r > 5
assert all(gap(r) > 0 for r in [1, 2, 3, 4, 4.9])
assert all(gap(r) < 0 for r in [5.1, 6, 7, 8, 9.9])

# ---------- 2. exact algebra (solution 1)
r = F(5)
h2_left = (R - r) ** 2 - r ** 2            # 400 - 40r
h2_right = (S + r) ** 2 - (M - r) ** 2     # 40r
assert h2_left == 400 - 40 * r == 200
assert h2_right == 40 * r == 200
for t in range(0, 21):                     # identities: r^2 cancels in both
    assert (R - t) ** 2 - t ** 2 == 400 - 40 * t
    assert (S + t) ** 2 - (M - t) ** 2 == 40 * t
assert F(400, 80) == 5
assert CHOICES[CORRECT_INDEX] == 5
h = sqrt(200)
P = (5, h)
assert isclose(hypot(*P), 15) and isclose(hypot(P[0] - 10, P[1]), 15)
assert h > 5                               # little circle stays above OA
# hook payoff: a quarter of OA is 5 = the little radius
assert F(20, 4) == 5

# ---------- 3. solution 2 (tug of war): halfway line x = 5 between O and M
for rr in [F(1), F(3), F(9, 2), F(49, 10)]:            # r < 5: P left of the line -> closer to O by position
    assert rr < 5 and (R - rr) > 15 > (S + rr)          # ...but distances say closer to M: clash
for rr in [F(51, 10), F(6), F(8)]:
    assert rr > 5 and (R - rr) < 15 < (S + rr)          # flipped clash
assert R - 5 == S + 5 == 15

# ---------- 4. wrong choices (traps): circle hugging OB and the big arc
table = {c: (400 - 40 * c, 40 * c) for c in CHOICES}
assert table == {4: (240, 160), 5: (200, 200), 6: (160, 240), 8: (80, 320), 10: (0, 400)}
assert gap(4) > 0          # A: gap above the semicircle
assert gap(6) < 0          # C: cuts into the semicircle
assert gap(8) < gap(6)     # D: cuts in deeper
assert gap(10) is not None and isclose(sqrt((R - 10) ** 2 - 100), 0)   # E: r = 10 puts P at M (it's the semicircle's own circle)
# D story: forgetting "minus r" (O to P = 20): r^2 + h^2 = 400, h^2 = 40r -> r^2 + 40r - 400 = 0
r_forgot = -20 + 20 * sqrt(2)
assert isclose(r_forgot ** 2 + 40 * r_forgot - 400, 0, abs_tol=1e-9)
assert 8 < r_forgot < 8.5    # "a little over eight"

# ---------- 5. variant: radius 24, semicircle on OC with C the midpoint of OA (diameter 12, centre (6,0), radius 6)
VR, VM, VS = 24, 6, 6
vbest = min((abs(gap(i / 10000, VR, VM, VS)), i / 10000) for i in range(1, 120000) if gap(i / 10000, VR, VM, VS) is not None)
assert abs(vbest[1] - 8) < 1e-3, vbest
vr = F(8)
assert (VR - vr) ** 2 - vr ** 2 == 576 - 48 * vr == 192
assert (VS + vr) ** 2 - (vr - VM) ** 2 == 24 * vr == 192
for t in range(0, 25):
    assert (VR - t) ** 2 - t ** 2 == 576 - 48 * t
    assert (VS + t) ** 2 - (t - VM) ** 2 == 24 * t == (VS + t) ** 2 - (VM - t) ** 2
assert F(576, 72) == 8
assert VR - 8 == 16 and VS + 8 == 14
vh = sqrt(192)
assert vh > 8                               # above OA
assert isclose(hypot(8, vh), 16) and isclose(hypot(8 - 6, vh), 14)
# general formula check: r = (R^2 - S^2 + M^2) / (2 (R + S + M))
gen = lambda R_, S_, M_: F(R_ * R_ - S_ * S_ + M_ * M_, 2 * (R_ + S_ + M_))
assert gen(20, 10, 10) == 5 and gen(24, 6, 6) == 8

# ---------- 6. bank figure is to scale (10 px per unit, O at (39, 239))
svg_circle = (89.0, 97.6, 50)
assert isclose((svg_circle[0] - 39) / 10, 5) and isclose((239 - svg_circle[1]) / 10, h, abs_tol=0.01) and svg_circle[2] / 10 == 5

# ---------- 7. builder figure: 32 px per unit, O at (180, 800), y down
SC, OX, OY = 32, 180, 800
px = lambda x, y: (OX + SC * x, OY - SC * y)
Ppx = px(5, h)
assert isclose(Ppx[0], 340) and isclose(Ppx[1], 800 - 32 * sqrt(200))   # (340, 347.45)
t_arc = (20 * 5 / 15, 20 * h / 15)           # touch point on big arc
t_semi = (10 + 10 * (5 - 10) / 15, 10 * h / 15)  # touch point on semicircle
assert isclose(t_arc[0], 20 / 3) and isclose(t_semi[0], 20 / 3)
assert isclose(hypot(*t_arc), 20) and isclose(hypot(t_semi[0] - 10, t_semi[1]), 10)
for name, pt in [("P", (5, h)), ("arc touch", t_arc), ("semi touch", t_semi), ("OB touch", (0, h)), ("foot", (5, 0))]:
    print(f"{name:10s} units=({pt[0]:.3f},{pt[1]:.3f}) px=({px(*pt)[0]:.1f},{px(*pt)[1]:.1f})")
for c in [4, 6, 8]:
    hc = sqrt(400 - 40 * c)
    print(f"trap r={c}: centre units=({c},{hc:.3f}) px=({px(c, hc)[0]:.1f},{px(c, hc)[1]:.1f}) radius px={SC*c} gap={gap(c):+.3f}")
print("variant h =", vh, " r_forgot =", r_forgot)
print("all checks passed")
