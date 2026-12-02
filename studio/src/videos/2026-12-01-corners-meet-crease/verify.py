"""verify.py for 2026-12-01-corners-meet-crease (amc_practice_amc8_mixed_template:c1-770).
A 16 x 12 sheet is folded so opposite corners P(0,0) and Q(16,12) meet. Fold line length?"""
import math
from fractions import Fraction as F

CHOICES = [10, 12, 15, 16, 20]
CORRECT_INDEX = 2

def crease(w, h):
    """Brute force: the fold line = set of points equidistant from P(0,0) and Q(w,h),
    clipped to the rectangle. Sample the boundary, find where |XP| = |XQ| (sign change)."""
    pts = []
    N = 200000
    def f(x, y): return (x*x + y*y) - ((x-w)**2 + (y-h)**2)
    edges = [((0,0),(w,0)), ((w,0),(w,h)), ((w,h),(0,h)), ((0,h),(0,0))]
    for (a, b) in edges:
        prev = None
        for i in range(N+1):
            t = i / N
            x, y = a[0] + t*(b[0]-a[0]), a[1] + t*(b[1]-a[1])
            v = f(x, y)
            if prev is not None and (v == 0 or (v > 0) != (prev[2] > 0)):
                pts.append((x, y)); break
            prev = (x, y, v)
    assert len(pts) == 2, pts
    (x1, y1), (x2, y2) = pts
    return math.hypot(x2-x1, y2-y1), pts

# --- main answer, brute force
L, ends = crease(16, 12)
assert abs(L - 15) < 1e-3, L
assert CHOICES[CORRECT_INDEX] == 15
# crease ends on bottom (y=0) and top (y=12): R=(12.5,0), S=(3.5,12)
assert sorted(round(p[1], 3) for p in ends) == [0, 12]
assert any(abs(p[0]-12.5) < 1e-3 for p in ends) and any(abs(p[0]-3.5) < 1e-3 for p in ends)
# folding really maps P onto Q: reflect P across line RS
R, S = (12.5, 0.0), (3.5, 12.0)
dx, dy = S[0]-R[0], S[1]-R[1]
t = ((0-R[0])*dx + (0-R[1])*dy) / (dx*dx + dy*dy)
foot = (R[0]+t*dx, R[1]+t*dy)
img = (2*foot[0], 2*foot[1])
assert abs(img[0]-16) < 1e-9 and abs(img[1]-12) < 1e-9

# --- question / sol1 (staircase) as spoken
assert 16 == 4*4 and 12 == 4*3                       # four steps of 4 across, 3 up
assert 3**2 + 4**2 == 5**2                           # each step a 3-4-5 triangle, 5 long
assert 4*5 == 20 == math.hypot(16, 12)               # diagonal PQ = 20
M = (8, 6)
assert M == (16/2, 12/2)
# crease direction is the step turned a quarter turn: (4,3) -> (-3,4); perpendicular
assert 4*(-3) + 3*4 == 0
assert F(6)*F(3, 4) == F(9, 2)                       # half crease climbs 6, runs 4.5 across
assert F(9, 2) < 8                                   # M is 8 from each side -> ends on top/bottom
assert 12 / 4 == 3                                   # climbs 12 = three steps of 4 up
assert 3*5 == 15                                     # three steps, 5 long each
assert 3*3 == 9 and S[0] - R[0] == -9 and 9**2 + 12**2 == 15**2  # 9 across, 12 up (brief only)

# --- sol2 (diamond) as spoken
x = F(400, 32)
assert (16 - x)**2 + 12**2 == x**2
assert 16**2 == 256 and 2*16 == 32 and 12**2 == 144 and 256 + 144 == 400
assert x == F(25, 2)                                 # x is twelve and a half
assert x == F(R[0]).limit_denominator()              # PR = 12.5 matches R
assert math.hypot(R[0]-16, R[1]-12) == 12.5          # RQ = 12.5 too
assert math.hypot(S[0], S[1]) == 12.5 and math.hypot(S[0]-16, S[1]-12) == 12.5  # PS = SQ = 12.5
assert 16 - x == F(7, 2)
assert x * 12 == 150                                 # base x height
assert F(20, 2) == 10 and F(150, 10) == 15           # half of 20 times RS = 10 RS = 150 -> 15

# --- traps as spoken
assert math.hypot(16, 12) == 20                      # 20 = diagonal PQ; P lies on it -> does not move
assert math.hypot(8, 6) == 10                        # 10 = P to M, half the diagonal
# PM is perpendicular to the crease (runs across it)
assert (8-0)*dx + (6-0)*dy == 0
# fold left edge onto right: crease x=8, length 12, P(0,0) -> (16,0) bottom-right corner
assert (2*8 - 0, 0) == (16, 0)
# fold top edge onto bottom: crease y=6, length 16, P(0,0) -> (0,12) top-left corner
assert (0, 2*6 - 0) == (0, 12)

# --- variant: 48 x 36 poster -> 45
Lv, _ = crease(48, 36)
assert abs(Lv - 45) < 1e-3, Lv
assert 48 / 4 == 12 and 36 / 3 == 12                 # twelve steps of 4 across, 3 up
assert 36 / 4 == 9 and 9*5 == 45                     # nine steps, five long each
assert F(18)*F(3, 4) == F(27, 2) < 24                # ends on top/bottom
assert 48 == 3*16 and 36 == 3*12 and 3*15 == 45      # poster = sheet made 3x bigger

# --- off-scale check for figures before the pause (crease not drawn there, but a kid could construct it)
def ruler(wpx, hpx, label_w=16, label_h=12, choices=CHOICES):
    Lpx = hpx * math.hypot(wpx, hpx) / wpx           # perpendicular bisector length in px
    out = {}
    for name, scale in (("by width", label_w / wpx), ("by height", label_h / hpx)):
        est = Lpx * scale
        out[name] = (round(est, 2), min(choices, key=lambda c: abs(c - est)))
    return out
r = ruler(820, 400)
print("pre-pause 820x400 figure:", r)
assert all(v[1] != 15 for v in r.values())
# diagonal measured by the width label also must not hint 15
diag_est = math.hypot(820, 400) * 16 / 820
print("diag by width:", round(diag_est, 2))
# to-scale (post-pause) would give 15 -> only after the pause
assert ruler(672, 504)["by width"][1] == 15
# variant pre-pause poster drawn 800x380
rv = ruler(800, 380, 48, 36, [45, 36, 48, 40, 50, 30, 60])
print("variant 800x380 figure:", rv)
assert all(abs(v[0] - 45) > 4 for v in rv.values())

print("crease", round(L, 4), "variant", round(Lv, 4))
print("ALL CHECKS PASS")
