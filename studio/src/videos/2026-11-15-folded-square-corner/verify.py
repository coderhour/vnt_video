"""Verify 2026-11-15-folded-square-corner (amc_practice_amc8_geometry_template:c1-958).

Square ABCD, side 10, A=(0,0), B=(10,0), C=(10,10), D=(0,10); M = midpoint of CD = (5,10).
Fold along AM: D -> D' = reflection of D in line AM. Asked: distance from D' to side AB (= y of D').
Choices: 5, 6, 7, 8, 10; correct_index 1 (= 6).
"""
from fractions import Fraction as F
from itertools import product
import math

CHOICES = [5, 6, 7, 8, 10]
CORRECT_INDEX = 1


def reflect(p, a, b):
    """Reflect point p in the line through a and b (exact fractions)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    px, py = p[0] - a[0], p[1] - a[1]
    t = F(px * dx + py * dy, dx * dx + dy * dy)
    fx, fy = a[0] + t * dx, a[1] + t * dy          # foot of perpendicular
    return (2 * fx - p[0], 2 * fy - p[1]), (fx, fy)


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def solve(s, dm):
    """Square side s, M on CD with DM = dm. Returns D'."""
    A, D, M = (0, 0), (0, s), (dm, s)
    Dp, foot = reflect(D, A, M)
    return Dp, foot


# ---- main question --------------------------------------------------------
s = 10
A, B, C, D, M = (0, 0), (10, 0), (10, 10), (0, 10), (5, 10)
Dp, foot = solve(10, 5)
assert Dp == (8, 6), Dp
assert 0 < Dp[0] < s and 0 < Dp[1] < s            # inside the square
answer = Dp[1]
assert CHOICES.index(answer) == CORRECT_INDEX
print("D' =", Dp, "-> distance to AB =", answer, "(choice B)")

# fold keeps lengths: AD' = AD = 10, MD' = MD = 5, angle AD'M = 90 deg
assert d2(A, Dp) == 100 and d2(M, Dp) == 25
v1 = (A[0] - Dp[0], A[1] - Dp[1]); v2 = (M[0] - Dp[0], M[1] - Dp[1])
assert v1[0] * v2[0] + v1[1] * v2[1] == 0
print("AD' = 10, MD' = 5, right angle at D'")

# brute force on a fine grid: points of the square with AD'=10, MD'=5 (exact, step 1/20)
hits = [(F(x, 20), F(y, 20)) for x, y in product(range(201), repeat=2)
        if d2((F(x, 20), F(y, 20)), A) == 100 and d2((F(x, 20), F(y, 20)), M) == 25]
assert sorted(hits) == [(0, 10), (8, 6)], hits     # D itself and D'
print("grid search (1/20 steps): circles meet at", hits)

# ---- Solution 1: whole-number points 10 from A, test distance to M ---------
pts10 = [(x, y) for x in range(11) for y in range(11) if x * x + y * y == 100]
assert sorted(pts10) == [(0, 10), (6, 8), (8, 6), (10, 0)]
dist_to_M = {p: d2(p, M) for p in pts10}
assert dist_to_M[(0, 10)] == 25      # D itself
assert dist_to_M[(6, 8)] == 5        # 1^2 + 2^2 = 5 -> distance root 5, not 5
assert dist_to_M[(8, 6)] == 25       # 3^2 + 4^2 = 25 -> 5 (3-4-5)
assert dist_to_M[(10, 0)] == 125     # 5^2 + 10^2 = 125, too far
print("Sol 1: points 10 from A:", pts10, "squared dist to M:", dist_to_M)
# exact algebra behind it: subtract circle equations -> x + 2y = 20; then y^2 - 16y + 60 = 0
for (x, y) in [(0, 10), (8, 6)]:
    assert x + 2 * y == 20 and y * y - 16 * y + 60 == 0
assert {r for r in range(-50, 51) if r * r - 16 * r + 60 == 0} == {6, 10}
print("two circles meet in at most two points: D and D' only")

# ---- Solution 2: similar right triangles (right angle at D') ----------------
# horizontal line through D' (height y) meets AD at P=(0,y); R=(5,y) is right below M.
# triangle APD' ~ triangle D'RM, ratio AD'/D'M = 10/5 = 2:  AP = 2*D'R, PD' = 2*RM
x, y = Dp
P, R = (0, y), (5, y)
AP, PDp = y, x
DpR, RM = x - 5, 10 - y
assert (AP, PDp, DpR, RM) == (6, 8, 3, 4)
assert AP == 2 * DpR and PDp == 2 * RM
# solve y = 2(x - 5), x = 2(10 - y) from scratch over a grid of rationals
sol = [(F(a, 4), F(b, 4)) for a in range(41) for b in range(41)
       if F(b, 4) == 2 * (F(a, 4) - 5) and F(a, 4) == 2 * (10 - F(b, 4))]
assert sol == [(8, 6)], sol
# check the angle claim: angle PAD' == angle MD'R
ang_A = math.atan2(PDp, AP)       # at A, between AP (vertical) and AD'
ang_Dp = math.atan2(RM, DpR)      # at D', between D'R (horizontal) and D'M
assert math.isclose(ang_A, ang_Dp)
print("Sol 2: AP=6, PD'=8, D'R=3, RM=4; y = 2(x-5), x = 2(10-y) -> (8, 6)")

# spoken form: small legs x (across, = D'R) and y (up, = RM); big = small turned a quarter turn, doubled
# -> big legs 2y across (PD'), 2x up (AP).  width: 2y = 5 + x ; height: 2x + y = 10
xs = [xx for xx in range(-20, 21) if 2 * (10 - 2 * xx) == 5 + xx]
assert xs == [3] and 10 - 2 * 3 == 4 and 2 * 3 == y          # x = 3, y = 4, height 2x = 6
assert 20 - 4 * 3 == 5 + 3 and 5 * 3 == 15
# quarter turn (clockwise) of D'->R, D'->M, doubled, gives A->P, A->D'
rot = lambda v: (v[1], -v[0])
for src, dst in [((R[0] - x, R[1] - y), P), ((M[0] - x, M[1] - y), Dp)]:
    r = rot(src); assert (2 * r[0], 2 * r[1]) == dst, (src, dst)
print("Sol 2 rows: 2y = 5 + x, 2x + y = 10 -> x=3, y=4, height 6; quarter turn + double OK")

# fast check: area / right-angle crease, foot of perpendicular on AM is (4, 8)
assert foot == (4, 8)

# ---- traps ------------------------------------------------------------------
assert math.isqrt(int(d2(M, Dp))) == 5 == CHOICES[0]         # A: MD' (distance to the moved corner)
diag_point = 10 / math.sqrt(2)                           # C: if D' sat on diagonal AC, 10 from A
assert round(diag_point) == 7 == CHOICES[2]; print("trap C: on diagonal ->", round(diag_point, 3))
assert Dp[0] == 8 == CHOICES[3]                          # D: distance to AD (x, not y)
assert math.isqrt(int(d2(A, Dp))) == 10 == CHOICES[4]         # E: AD'
# diagonal point is not 5 from M: confirms D' is not on the diagonal
assert not math.isclose(math.dist((diag_point, diag_point), M), 5)
print("traps: A=5 (MD'), C~7 (diagonal guess, 7.07), D=8 (to AD), E=10 (AD')")

# ---- variant: side 15, DM = 5 -----------------------------------------------
Vp, vfoot = solve(15, 5)
assert Vp == (9, 12), Vp
VM = (5, 15)
assert d2((0, 0), Vp) == 225 and d2(VM, Vp) == 25
assert 0 < Vp[0] < 15 and 0 < Vp[1] < 15
pts15 = [(a, b) for a in range(16) for b in range(16) if a * a + b * b == 225]
assert sorted(pts15) == [(0, 15), (9, 12), (12, 9), (15, 0)]
assert d2((12, 9), VM) == 85 and d2((9, 12), VM) == 25 and d2((0, 15), VM) == 25
# similar triangles, ratio 15/5 = 3: y = 3(x-5), x = 3(15-y)
vx, vy = Vp
assert vy == 3 * (vx - 5) and vx == 3 * (15 - vy)
assert (vx - 5, 15 - vy) == (4, 3)              # small legs 4 across, 3 up
assert (vy, vx) == (3 * 4, 3 * 3)                   # big legs 12 up, 9 across
assert d2((12, 9), VM) == 7 ** 2 + 6 ** 2              # twin: 7 across, 6 down from M
print("variant: side 15, DM=5 -> D' =", Vp, "-> distance to AB = 12")
print("all checks pass")
