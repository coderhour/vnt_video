"""Checks for 2026-12-15-tangent-chord-match
(amc_practice_amc10_geometry_template:c2-047).

PA, PB tangent at A, B; line P-C-D (C between P and D). AC=4, AD=6, BC=5. BD = ?
Answer 15/2 (choice D, index 3). Variant: AC=3, BC=4, BD=8, AD=? -> 6.
"""
from fractions import Fraction as F
from math import asin, cos, sin, pi, hypot, atan2, degrees, sqrt
import random

CHOICES = [F(10, 3), F(24, 5), F(20, 3), F(15, 2), F(45, 4)]
CORRECT_INDEX = 3


def dist(p, q):
    return hypot(p[0] - q[0], p[1] - q[1])


def cyclic_quad(a, b, c, d):
    """Points A, C, B, D (in that order on a circle centred at the origin) with
    AC=a, CB=b, BD=c, DA=d. Returns R and the points, or None if no such circle
    with the centre inside (enough for the shapes used here; checked below)."""
    f = lambda R: sum(2 * asin(min(1, s / (2 * R))) for s in (a, b, c, d)) - 2 * pi
    lo, hi = max(a, b, c, d) / 2 + 1e-12, 1e6
    if f(lo) < 0:
        return None
    for _ in range(300):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(m) > 0 else (lo, m)
    R = (lo + hi) / 2
    ang, pts = 0.0, []
    for s in (0, a, b, c):
        ang += 2 * asin(s / (2 * R))
        pts.append((R * cos(ang), R * sin(ang)))
    A, C, B, D = pts
    return R, A, C, B, D


def tangent_point(R, A, B):
    """Where the tangents at A and B meet (pole of chord AB)."""
    mx, my = (A[0] + B[0]) / 2, (A[1] + B[1]) / 2
    k = R * R / (mx * mx + my * my)
    return (mx * k, my * k)


def setup_ok(R, A, C, B, D, tol=1e-9):
    """True if the tangents at A, B meet at a P on line CD with C between P and D."""
    P = tangent_point(R, A, B)
    cross = (C[0] - P[0]) * (D[1] - P[1]) - (C[1] - P[1]) * (D[0] - P[0])
    return abs(cross) < tol * 100 and abs(dist(P, C) + dist(C, D) - dist(P, D)) < 1e-7, P


# ---- 1. exact answer by the ratio rule -----------------------------------
AC, AD, BC = F(4), F(6), F(5)
BD = BC * AD / AC
assert BD == F(15, 2) and CHOICES.index(BD) == CORRECT_INDEX
assert AC * BD == AD * BC == 30            # the "cross products" shortcut

# ---- 2. brute force: of the five choices, only 15/2 gives a real picture -
for i, x in enumerate(CHOICES):
    q = cyclic_quad(4, 5, float(x), 6)
    ok = q is not None and setup_ok(*q)[0]
    assert ok == (i == CORRECT_INDEX), (x, ok)
# and a fine sweep of BD from 1 to 14: the only fit is 7.5
fits = []
for k in range(1000, 14001):
    x = k / 1000
    q = cyclic_quad(4, 5, x, 6)
    if q is None:
        continue
    R, A, C, B, D = q
    P = tangent_point(R, A, B)
    cross = (C[0] - P[0]) * (D[1] - P[1]) - (C[1] - P[1]) * (D[0] - P[0])
    fits.append((abs(cross) / (dist(P, C) * dist(P, D) + 1e-9), x))
assert min(fits)[1] == 7.5, min(fits)

# ---- 3. the real picture and both solutions' ratios ---------------------
R, A, C, B, D = cyclic_quad(4, 5, 7.5, 6)
ok, P = setup_ok(R, A, C, B, D)
assert ok
PA, PB, PC, PD = dist(P, A), dist(P, B), dist(P, C), dist(P, D)
assert abs(PA - PB) < 1e-9
assert dist(P, C) < dist(P, D)                         # C between P and D
# Solution 1 (tangent-chord, AA): AC/AD = PA/PD and BC/BD = PB/PD
assert abs(4 / 6 - PA / PD) < 1e-9 and abs(5 / 7.5 - PB / PD) < 1e-9
# Solution 2 (power of a point, SAS): PA^2 = PC*PD, AC/AD = PC/PA, (AC/AD)^2 = PC/PD
assert abs(PA ** 2 - PC * PD) < 1e-9
assert abs(4 / 6 - PC / PA) < 1e-9
assert abs((4 / 6) ** 2 - PC / PD) < 1e-9 and abs((5 / 7.5) ** 2 - PC / PD) < 1e-9
# so PC : PD = 4 : 9 (spoken as a bonus in Solution 2)
assert abs(PC / PD - 4 / 9) < 1e-9
# tangent-chord angle: angle(PA, AC) at A == inscribed angle ADC
def angle(at, p, q):
    a1 = atan2(p[1] - at[1], p[0] - at[0]); a2 = atan2(q[1] - at[1], q[0] - at[0])
    d = abs(a1 - a2) % (2 * pi)
    return degrees(min(d, 2 * pi - d))
assert abs(angle(A, P, C) - angle(D, A, C)) < 1e-7
assert abs(angle(B, P, C) - angle(D, B, C)) < 1e-7
# triangles PAC ~ PDA: all three side ratios equal
r = [dist(P, A) / dist(P, D), dist(P, C) / dist(P, A), dist(A, C) / dist(D, A)]
assert max(r) - min(r) < 1e-9
print(f"main: R={R:.4f} PA=PB={PA:.4f} PC={PC:.4f} PD={PD:.4f} CD={dist(C, D):.4f} AB={dist(A, B):.4f}")

# ---- 4. general check on random pictures: AC*BD = AD*BC always -----------
rng = random.Random(7)
for _ in range(2000):
    R0 = 1.0
    t = rng.uniform(0.2, 1.4)                      # half-angle AOB/2 -> P on +x axis
    P0 = (R0 / cos(t), 0.0)
    A0, B0 = (R0 * cos(t), R0 * sin(t)), (R0 * cos(t), -R0 * sin(t))
    # random line through P0 that cuts the circle
    maxang = asin(R0 / P0[0]) * 0.999
    phi = rng.uniform(-maxang, maxang)
    ux, uy = -cos(phi), sin(phi)                   # direction from P toward the circle
    bq = 2 * (P0[0] * ux + P0[1] * uy)
    cq = P0[0] ** 2 + P0[1] ** 2 - R0 ** 2
    disc = bq * bq - 4 * cq
    t1, t2 = (-bq - sqrt(disc)) / 2, (-bq + sqrt(disc)) / 2
    C0 = (P0[0] + t1 * ux, P0[1] + t1 * uy)
    D0 = (P0[0] + t2 * ux, P0[1] + t2 * uy)
    lhs = dist(A0, C0) * dist(B0, D0)
    rhs = dist(A0, D0) * dist(B0, C0)
    assert abs(lhs - rhs) < 1e-9 * max(1, lhs), (lhs, rhs)

# ---- 5. traps (each wrong choice's story) --------------------------------
assert BC * AC / AD == F(10, 3) == CHOICES[0]            # ratio flipped
assert AC * AD / BC == F(24, 5) == CHOICES[1]            # AC*AD = BC*BD (wrong pairs)
assert BC / CHOICES[2] == F(3, 4) != AC / AD             # 20/3 -> BC/BD = 3/4, not 2/3
assert BC * (AD / AC) ** 2 == F(45, 4) == CHOICES[4]     # squared ratio
# the squared-ratio trap = using PC/PD (4/9) in place of PB/PD (2/3)
assert abs(5 / (45 / 4) - PC / PD) < 1e-9
# additive guess "B side is A side plus one" gives 7: not a choice
assert BC + (AD - AC) == 7 and F(7) not in CHOICES

# ---- 6. variant: AC=3, BC=4, BD=8, AD=? -> 6 -------------------------------
vAD = F(3) * 8 / 4
assert vAD == 6 and F(3) * 8 == vAD * 4 == 24        # AC*BD = AD*BC
q = cyclic_quad(3, 4, 8, 6)
assert q is not None
vok, vP = setup_ok(*q)
assert vok
vR, vA, vC, vB, vD = q
assert abs(dist(vA, vC) / dist(vA, vD) - dist(vB, vC) / dist(vB, vD)) < 1e-9
# other AD values do not give a real picture
for x in (32 / 3, 3 / 2, 5, 7, 12):     # 32/3 flipped, 3/2 wrong pairs, 12 squared
    qq = cyclic_quad(3, 4, 8, x)
    assert qq is None or not setup_ok(*qq)[0], x
vPA, vPC, vPD = dist(vP, vA), dist(vP, vC), dist(vP, vD)
assert abs(vPC / vPD - 1 / 4) < 1e-9
print(f"variant: R={vR:.4f} PA={vPA:.4f} PC={vPC:.4f} PD={vPD:.4f}")


# ---- 7. screen coordinates (secant horizontal, P on the left, y down) ----
def to_screen(R, A, C, B, D, P, unit, px, py, flip):
    # rotate so P->D points along +x, P at (px, py); flip puts A on top
    th = atan2(D[1] - P[1], D[0] - P[0])
    def tr(p):
        x, y = p[0] - P[0], p[1] - P[1]
        xr, yr = x * cos(-th) - y * sin(-th), x * sin(-th) + y * cos(-th)
        return (round(px + unit * xr, 1), round(py + (1 if flip else -1) * unit * yr, 1))
    O = tr((0.0, 0.0))
    pts = dict(P=tr(P), A=tr(A), B=tr(B), C=tr(C), D=tr(D), O=O)
    if pts['A'][1] > pts['B'][1]:
        return to_screen(R, A, C, B, D, P, unit, px, py, not flip)
    return pts, round(R * unit, 1)


main, Rpx = to_screen(R, A, C, B, D, P, 60, 90, 470, False)
print("main screen (unit 60 px):", main, "r =", Rpx)
assert main['A'][1] < main['P'][1] < main['B'][1]
assert all(110 <= v[1] <= 840 for v in main.values())
assert main['O'][0] + Rpx < 960
assert main['O'][1] - Rpx > 100 and main['O'][1] + Rpx < 840
# no misleading parallels / right angles among drawn chords
def dirdeg(p, q):
    return degrees(atan2(q[1] - p[1], q[0] - p[0])) % 180
segs = {'AC': (A, C), 'AD': (A, D), 'BC': (B, C), 'BD': (B, D), 'AB': (A, B), 'CD': (C, D), 'PA': (P, A), 'PB': (P, B)}
names = list(segs)
for i in range(len(names)):
    for j in range(i + 1, len(names)):
        a = abs(dirdeg(*segs[names[i]]) - dirdeg(*segs[names[j]])) % 180
        a = min(a, 180 - a)
        if names[i][0] == 'P' and names[j][0] == 'P':
            continue
        if {names[i], names[j]} == {'AD', 'PB'}:
            near_parallel = a                      # forced by the numbers: AD is almost parallel to PB
            continue
        shared = set(names[i]) & set(names[j])
        if shared:                                  # a corner on screen: no fake right angle
            assert a > 8 and abs(a - 90) > 6, (names[i], names[j], a)
        elif a < 8 or abs(a - 90) < 6:
            print("  note (no shared corner):", names[i], names[j], round(a, 1))
assert near_parallel < 1                           # true picture: never call AD and PB parallel
print("AD vs PB: %.2f deg apart (looks parallel, is not; never mention it)" % near_parallel)
print("angle APB = %.1f deg" % angle(P, A, B))

var, vRpx = to_screen(vR, vA, vC, vB, vD, vP, 70, 120, 420, False)
print("variant screen (unit 70 px):", var, "r =", vRpx)
assert all(100 <= v[1] <= 840 for v in var.values()) and var['O'][0] + vRpx < 960
print("all checks passed")
