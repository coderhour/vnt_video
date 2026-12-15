"""verify.py for 2026-12-15-trapezoid-hugs-circle (amc_practice_amc10_geometry_template:c2-065).

Trapezoid ABCD, AB || CD, circle inside touching all four sides; touches AD at P, AP = 4, PD = 9; BC = 15.
Sum of all possible AB = 23 (choice index 3).

Brute force: put the circle's centre at O = (0, 0), AB on y = r, CD on y = -r (math coords, y up).
A = (xA, r), D = (xD, -r), B = (xB, r), C = (xC, -r). We scan for every placement that is a real
tangential trapezoid (each side's line at distance r from O, every touch point inside its side, convex,
AB != CD) with the given data, and collect AB.
"""
import math
from fractions import Fraction as F

CHOICES = [7, 16, 19, 23, 28]
CORRECT_INDEX = 3


def dist_point_line(p, a, b):
    (x0, y0), (x1, y1), (x2, y2) = p, a, b
    return abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / math.hypot(x2 - x1, y2 - y1)


def foot(p, a, b):
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    t = ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy)
    return (ax + t * dx, ay + t * dy), t


def is_tangential_trap(A, B, C, D, r, tol=1e-6):
    O = (0.0, 0.0)
    for P, Q in ((A, B), (B, C), (C, D), (D, A)):
        if abs(dist_point_line(O, P, Q) - r) > tol:
            return False
        _, t = foot(O, P, Q)
        if not (0 < t < 1):
            return False
    # convex, counterclockwise or clockwise consistently
    pts = [A, B, C, D]
    s = []
    for i in range(4):
        p, q, w = pts[i], pts[(i + 1) % 4], pts[(i + 2) % 4]
        s.append((q[0] - p[0]) * (w[1] - q[1]) - (q[1] - p[1]) * (w[0] - q[0]))
    return all(v > 0 for v in s) or all(v < 0 for v in s)


def solve(AP, PD, BC):
    """Return sorted list of possible AB values (brute-force scan, then exact snap)."""
    # Step 1: the radius. Scan r; the leg AD has length AP+PD and A, D on y = +-r with A to the right of... we
    # place the tangent point on AB at (0, r): A = (-AP, r) (tangent lengths from A are equal), D = (-PD, -r).
    # Instead of assuming tangent lengths, scan r and the horizontal positions directly.
    found = set()
    AD = AP + PD
    # r from leg AD: need |AD| = AD with xA - xD = shift, and AD tangent. Scan r.
    rs = []
    steps = 200000
    prev = None
    for i in range(1, steps):
        r = i * (AD / 2) / steps
        shift = math.sqrt(max(AD * AD - 4 * r * r, 0))
        # A to the left of the circle: choose xA so that line AD is tangent, scan xA
        # tangency of a line through (xA, r) and (xA - shift, -r) with O: closed form check via function
        # f(xA) = dist - r; dist is linear in xA so solve exactly:
        # line direction (shift, 2r) ; dist = |cross| / AD
        # cross of (O - A) with dir: (-xA)*(2r) - (-r)*(shift)... use helper on two xA values
        def g(xA):
            return dist_point_line((0, 0), (xA, r), (xA - shift, -r)) - r
        # dist is |2r*xA - r*shift - ...| / AD ; find xA < 0 root by bisection on [-AD*3, 0]
        lo, hi = -3 * AD, 0.0
        if g(lo) * g(hi) > 0:
            continue
        for _ in range(80):
            mid = (lo + hi) / 2
            if g(lo) * g(mid) <= 0:
                hi = mid
            else:
                lo = mid
        xA = (lo + hi) / 2
        A, D = (xA, r), (xA - shift, -r)
        Pt, _ = foot((0, 0), A, D)
        ap = math.dist(A, Pt)
        val = ap - AP
        if prev is not None and prev[1] * val <= 0:
            rs.append((prev[0] + r) / 2)
        prev = (r, val)
    out = []
    for r in rs:
        r = round(r, 4)
        shift = math.sqrt(AD * AD - 4 * r * r)
        # with the tangent-length fact A = (-AP, r), D = (-PD, -r); check it is what the scan found
        A, D = (-AP, r), (-PD, -r)
        assert abs(math.dist(A, D) - AD) < 1e-3
        # Step 2: B = (xB, r), C = (xC, -r), |BC| = BC, line BC tangent, both on the right.
        for k in range(1, 300001):
            xB = k * (3 * BC) / 300000
            for sgn in (+1, -1):
                h = 2 * r
                if BC * BC - h * h < 0:
                    continue
                xC = xB + sgn * math.sqrt(BC * BC - h * h)
                if xC <= 0:
                    continue
                B, C = (xB, r), (xC, -r)
                if abs(dist_point_line((0, 0), B, C) - r) < 2e-4 and is_tangential_trap(A, B, C, D, r, 1e-3):
                    ab = round(xB - A[0], 2)
                    cd = round(C[0] - D[0], 2)
                    if abs(ab - cd) > 1e-6:
                        out.append((ab, cd, r))
    vals = sorted({round(a) for a, _, _ in out if abs(a - round(a)) < 0.02})
    shapes = sorted({(round(a), round(c)) for a, c, _ in out if abs(a - round(a)) < 0.02})
    return vals, shapes, sorted({round(r, 3) for _, _, r in out})


# ---------- main question ----------
vals, shapes, radii = solve(4, 9, 15)
print("AB values:", vals, "shapes (AB, CD):", shapes, "radius:", radii)
assert vals == [7, 16], vals
assert shapes == [(7, 21), (16, 12)], shapes
assert radii == [6.0]
ans = sum(vals)
assert ans == 23 == CHOICES[CORRECT_INDEX]

# exact figures used in the narration
# Solution 1 (Pythagoras on the legs)
assert 4 + 9 == 13                  # AD = AP + PD
assert 9 - 4 == 5                   # horizontal shift of AD
assert 13 ** 2 == 169 and 5 ** 2 == 25 and 169 - 25 == 144
assert math.isqrt(144) == 12        # height
assert 15 ** 2 == 225 and 12 ** 2 == 144 and 225 - 144 == 81
assert math.isqrt(81) == 9          # pieces of BC differ by 9
x, y = (15 + 9) // 2, (15 - 9) // 2
assert (x, y) == (12, 3) and x + y == 15 and x - y == 9
assert 4 + 3 == 7 and 4 + 12 == 16 and 7 + 16 == 23
# Solution 2 (right angle at the centre, r^2 = AP * PD)
assert 4 * 9 == 36 and math.isqrt(36) == 6 and 2 * 6 == 12  # radius 6, height 12 matches sol 1
assert 12 * 3 == 36 and 12 + 3 == 15
# angles: A + D = 180 and halves add to 90, in both shapes
for (tA, tD, tB, tC) in [(4, 9, 3, 12), (4, 9, 12, 3)]:
    ang = {k: 2 * math.degrees(math.atan2(6, t)) for k, t in zip("ADBC", (tA, tD, tB, tC))}
    assert abs(ang["A"] + ang["D"] - 180) < 1e-9 and abs(ang["B"] + ang["C"] - 180) < 1e-9
    assert abs(sum(ang.values()) - 360) < 1e-9
# right angle AOD: OA . OD = 0 with O=(0,0), A=(-4,6), D=(-9,-6)
assert (-4) * (-9) + 6 * (-6) == 0

# Traps
assert CHOICES[0] == 7                # only the short-top trapezoid
assert CHOICES[1] == 16               # only the long-top trapezoid
assert CHOICES[4] == 28 == 13 + 15    # AB + CD of one trapezoid = AD + BC
assert 7 + 21 == 28 and 16 + 12 == 28
assert CHOICES[2] == 19 == 4 + 15     # "what you'd get if you added AP to all of BC"

# ---------- variant: AP = 3, PD = 12, BC = 13 ----------
vvals, vshapes, vradii = solve(3, 12, 13)
print("variant AB values:", vvals, "shapes:", vshapes, "radius:", vradii)
assert vvals == [7, 12] and vradii == [6.0]
assert vshapes == [(7, 21), (12, 16)]
assert 3 * 12 == 36 and 4 + 9 == 13 and 4 * 9 == 36
assert 3 + 4 == 7 and 3 + 9 == 12 and 7 + 12 == 19
VARIANT_ANSWER = 19

# ---------- figure check (pre-pause figure = the AB = 7 shape, to scale; no AB label) ----------
# A kid measuring AB against the labelled lengths gets 7 (a trap), never 23.
A, B, C, D = (-4, 6), (3, 6), (12, -6), (-9, -6)
scale_from_AD = 13 / math.dist(A, D)
measured_AB = math.dist(A, B) * scale_from_AD
nearest = min(CHOICES, key=lambda c: abs(c - measured_AB))
assert nearest != 23, nearest
measured_CD = math.dist(C, D) * scale_from_AD
assert min(CHOICES, key=lambda c: abs(c - (measured_AB + measured_CD))) != 23  # 28
# touch points (math coords) for the brief
for name, (P1, P2) in {"AB": (A, B), "BC": (B, C), "CD": (C, D), "DA": (D, A)}.items():
    f, _ = foot((0, 0), P1, P2)
    print(name, "touch", tuple(round(v, 3) for v in f))
print("measured AB", measured_AB, "CD", measured_CD)
print("ALL CHECKS PASS: answer 23, variant 19")
