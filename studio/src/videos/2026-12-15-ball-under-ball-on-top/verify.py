"""Verify amc_practice_amc10_geometry_template:c2-004 (two small balls, three big balls).

Brute force: place the balls in 3D, solve the tangency numerically (bisection, no algebra),
check every tangency, then compare with correct_index and the trap values."""
from fractions import Fraction as F
import math

R = 6
CHOICES = [4, 6, 8, 10, 12]
CORRECT_INDEX = 2


def big_centers(R):
    d = 2 * R / math.sqrt(3)                      # circumradius of the side-2R triangle
    return [(d * math.cos(a), d * math.sin(a), R)
            for a in (0, 2 * math.pi / 3, 4 * math.pi / 3)]


def dist(p, q):
    return math.dist(p, q)


def solve_table_ball(R):
    """Small ball on the table at the axis: find r with dist = R + r (bisection)."""
    bc = big_centers(R)
    f = lambda r: dist((0, 0, r), bc[0]) - (R + r)
    lo, hi = 1e-9, R
    assert f(lo) > 0 > f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def solve_top_height(R, r):
    """Ball of radius r resting on top of the three: find its center height h > R."""
    bc = big_centers(R)
    f = lambda h: dist((0, 0, h), bc[0]) - (R + r)
    lo, hi = R, 4 * R
    assert f(lo) < 0 < f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) < 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


# --- main question ---
bc = big_centers(R)
for i in range(3):                                # big balls touch each other
    for j in range(i + 1, 3):
        assert abs(dist(bc[i], bc[j]) - 2 * R) < 1e-9
r = solve_table_ball(R)
assert abs(r - 2) < 1e-9, r
h = solve_top_height(R, r)
assert abs(h - 10) < 1e-9, h
for c in bc:                                      # every tangency
    assert abs(dist((0, 0, r), c) - (R + r)) < 1e-9
    assert abs(dist((0, 0, h), c) - (R + r)) < 1e-9
# symmetry: by the side-to-side symmetry, the small balls are on the axis (check: any other spot
# on the table can't be equidistant from all three centers)
ans = h - r
assert abs(ans - 8) < 1e-9
assert CHOICES[CORRECT_INDEX] == 8
assert dist((0, 0, r), (0, 0, h)) > 2 * r         # small balls don't overlap each other
print("r =", r, " top center height =", h, " answer =", ans)

# --- exact steps as narrated ---
alt_sq = 12**2 - 6**2
assert alt_sq == 108
d_sq = F(4, 9) * alt_sq                            # (2/3 of the altitude)^2
assert d_sq == 48
assert abs(d_sq - (4 * math.sqrt(3))**2) < 1e-9
# (6+r)^2 = 48 + (6-r)^2  ->  12r = 48 - 12r -> 24r = 48
rr = F(48, 24)
assert (6 + rr)**2 == 48 + (6 - rr)**2 and rr == 2
up_sq = (6 + rr)**2 - 48
assert up_sq == 16                                  # gap above = 4
assert 6 + 4 == 10 and 10 - 2 == 8
# mirror: both gaps are 6 - r = 4
assert 6 - rr == 4 and 4 + 4 == 8
# bonus: top of the top ball is at 12, level with the big balls' tops
assert 10 + rr == 12 == 2 * R

# --- traps ---
traps = {
    4: 6 - rr,            # A: only one gap (center level of big balls to one small center)
    6: 10 - (rr + rr),    # B: top center down to the TOP of the low ball (height 4)
    10: 10 - 0,           # D: top center to the table
    12: 10 + rr - 0,      # E: whole stack, table to the top of the top ball
}
for k, v in traps.items():
    assert v == k, (k, v)
assert set(traps) | {8} == set(CHOICES)

# --- variant: R = 9, height of the top small ball's center above the table ---
R2 = 9
r2 = solve_table_ball(R2)
h2 = solve_top_height(R2, r2)
assert abs(r2 - 3) < 1e-9 and abs(h2 - 15) < 1e-9, (r2, h2)
assert 18**2 - 9**2 == 243 and F(4, 9) * 243 == 108
assert (9 + 3)**2 == 108 + (9 - 3)**2 and F(108, 36) == 3
assert 9 + (9 - 3) == 15
print("variant: r =", r2, " top center height =", h2)

# general: r = R/3, distance = 4R/3
for RR in (3, 6, 9, 12):
    assert abs(solve_table_ball(RR) - RR / 3) < 1e-9
print("all checks passed")
