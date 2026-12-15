"""verify.py for 2026-12-14-square-in-quarter-circle (amc_practice_amc8_geometry_template:c1-766).

Square in a quarter circle of radius 10 (center O at the origin, edges on the axes): one corner on each
straight edge, two corners on the arc. Shaded = quarter circle minus square. Bank answer index 1: 25pi - 40.
"""
from math import pi, sqrt, isclose, atan2, degrees, acos

R = 10
CHOICES = [25 * pi - 50, 25 * pi - 40, 25 * pi - 32, 25 * pi - 20, 100 * pi - 40]
CORRECT_INDEX = 1


def corners(p, q):
    """Edge corners P=(p,0), Q=(0,q). Square side QP; the other two corners lie away from O."""
    P, Q = (p, 0.0), (0.0, q)
    # rotate QP = (p, -q) by +90 deg -> (q, p): the far corners
    return P, (p + q, p), (q, p + q), Q


def on_arc(pt, r=R):
    return isclose(pt[0] ** 2 + pt[1] ** 2, r * r, rel_tol=1e-9)


# 1. Uniqueness: search p, q on a fine grid + refine; both far corners on the arc forces p = q.
best = []
N = 2000
for i in range(1, N):
    p = R * i / N
    # for this p, q making the right corner (p+q, p) on the arc:
    q = sqrt(R * R - p * p) - p
    if q <= 0:
        continue
    P, Rt, Tp, Q = corners(p, q)
    err = abs(Tp[0] ** 2 + Tp[1] ** 2 - R * R)
    best.append((err, p, q))
best.sort()
_, p0, q0 = best[0]
assert abs(p0 - q0) < 0.01, (p0, q0)

# Algebra in the narration: same long leg x+y, same hypotenuse 10 -> x^2 = y^2 -> x = y.
x = sqrt(R * R / 5)            # (2x)^2 + x^2 = 100 -> 5x^2 = 100
assert isclose(x * x, 20)
P, Rt, Tp, Q = corners(x, x)
assert on_arc(Rt) and on_arc(Tp)
assert isclose(Rt[0], 2 * x) and isclose(Rt[1], x)          # "two x across, x up"
assert isclose((2 * x) ** 2, 4 * x * x)                      # "four x squared plus x squared"
assert isclose((2 * x) ** 2 + x ** 2, 100)                   # "five x squared = one hundred"

# It really is a square: equal sides, right angle.
def sub(a, b):
    return (a[0] - b[0], a[1] - b[1])
pts = [P, Rt, Tp, Q]
sides = [sub(pts[(k + 1) % 4], pts[k]) for k in range(4)]
lens = [sqrt(s[0] ** 2 + s[1] ** 2) for s in sides]
assert all(isclose(L, lens[0]) for L in lens)
assert isclose(sides[0][0] * sides[1][0] + sides[0][1] * sides[1][1], 0, abs_tol=1e-9)

square = lens[0] ** 2
assert isclose(square, 40)                                    # "twenty plus twenty, forty"
assert isclose(x * x + x * x, 40)
quarter = pi * R * R / 4
assert isclose(quarter, 25 * pi)                              # "twenty-five pi"
shaded = quarter - square
assert isclose(shaded, CHOICES[CORRECT_INDEX])
assert min(range(5), key=lambda k: abs(CHOICES[k] - shaded)) == CORRECT_INDEX

# Shaded area by brute force (Monte Carlo-free grid count) as an independent check.
def in_square(px, py):
    # square = |X - x| + |Y - x| <= x (a diamond centered (x, x) with half-diagonal x)
    return abs(px - x) + abs(py - x) <= x
M = 1500
h = R / M
cnt = 0
for i in range(M):
    for j in range(M):
        px, py = (i + 0.5) * h, (j + 0.5) * h
        if px * px + py * py <= R * R and not in_square(px, py):
            cnt += 1
grid_shaded = cnt * h * h
assert abs(grid_shaded - shaded) < 0.05, grid_shaded

# Hook: "twenty-five pi is just over seventy-eight, so the shaded part is just over thirty-eight; the square wins"
assert 78 < 25 * pi < 79
assert 38 < shaded < 39 and square > shaded

# Solution 2 (grid of little x-by-x squares): box 2x2 = 4 little squares, 4 corner triangles each 1/2 -> 2 left;
# radius^2 = 2^2 + 1^2 = 5 little squares = 100 -> little = 20; square = 2 little = 40.
assert 4 - 4 * 0.5 == 2
assert 2 ** 2 + 1 ** 2 == 5
little = 100 / 5
assert little == 20 and 2 * little == 40
# corners hit the middles of the 2x-by-2x box's sides
assert (P == (x, 0.0)) and isclose(Rt[0], 2 * x) and isclose(Rt[1], x)

# Traps (as spoken)
# E: whole circle: pi*10^2 - 40
assert isclose(pi * R * R - 40, CHOICES[4])
# D: "that's what you'd get if you took x squared, twenty, as the square's area"
assert isclose(25 * pi - x * x, CHOICES[3])
# A: "if the square's diagonal were a full radius, ten -> area fifty"; then x = 5, corner at (10, 5) -> outside
assert isclose(10 ** 2 / 2, 50) and isclose(25 * pi - 50, CHOICES[0])
xA = sqrt(50 / 2)
assert isclose(xA, 5)
assert (2 * xA) ** 2 + xA ** 2 == 125 > 100                   # pokes outside the arc
# C: thirty-two needs x = 4 -> corner (8, 4): 64 + 16 = 80, not 100
xC = sqrt(32 / 2)
assert isclose(xC, 4)
assert 8 ** 2 + 4 ** 2 == 80 < 100
assert isclose(25 * pi - 32, CHOICES[2])
# square's real diagonal 2x is just under nine (said nowhere, for the brief)
assert 8.9 < 2 * x < 9

# Variant: radius 20 -> 5 little squares = 400 -> little 80 -> square 160; quarter circle 100 pi -> 100pi - 160
RV = 20
xv = sqrt(RV * RV / 5)
assert isclose(xv * xv, 80)
Pv, Rv, Tv, Qv = corners(xv, xv)
assert on_arc(Rv, RV) and on_arc(Tv, RV)
sq_v = 2 * xv * xv
assert isclose(sq_v, 160)
assert isclose(pi * RV * RV / 4, 100 * pi)
var_answer = 100 * pi - sq_v
assert isclose(var_answer, 100 * pi - 160)

# Off-scale pre-pause drawing: figure stretched vertically by K (quarter ellipse, rhombus).
# Using the labelled horizontal radius "10" as a ruler, or the unlabelled vertical edge as "10",
# the measured square / shaded area must NOT land nearest the true values (square 40, choice B).
K = 1.2
SQ_CANDIDATES = [50, 40, 32, 20, 40]      # square area each choice implies
SHADED = CHOICES
for scale_name, f in (("horizontal ruler", K), ("vertical ruler", 1 / K)):
    sq_meas = square * f
    sh_meas = shaded * f
    k_sq = min(range(4), key=lambda k: abs(SQ_CANDIDATES[k] - sq_meas))
    k_sh = min(range(5), key=lambda k: abs(SHADED[k] - sh_meas))
    assert k_sq != CORRECT_INDEX and k_sh != CORRECT_INDEX, (scale_name, sq_meas, sh_meas)
    print(f"{scale_name}: square reads {sq_meas:.1f} (nearest choice {'ABCDE'[k_sq]}), "
          f"shaded reads {sh_meas:.1f} (nearest {'ABCDE'[k_sh]})")
# Drawn rhombus angle (stretched square), just for the brief
ang = degrees(acos((K * K - 1) / (K * K + 1)))
print(f"drawn corner angle at the bottom corner ~ {ang:.1f} deg (not a right angle: off-scale)")

# Coordinates for the brief
RP = 400
print("pre-pause (px, y up): a_x =", round(RP / sqrt(5), 1), " a_y =", round(RP * K / sqrt(5), 1))
RT = 420
print("true scale R=420: a =", round(RT / sqrt(5), 1))

print("x^2 =", x * x, " square =", square, " shaded =", round(shaded, 3), " variant =", round(var_answer, 3))
print("ALL CHECKS PASS: answer choice B = 25pi - 40, variant 100pi - 160")
