"""Verify every number in the AMC 8 arcs & sectors formula video (run: python3 verify.py).

Exact values are (whole part, pi coefficient) pairs of Fractions; every region / path is also measured numerically
(grid point counting, or arc-length sums over coordinates) and compared with the closed form.
Sources: Ex 1 = bank amc_practice_amc8_geometry_template:c1-693 (d2, asked for area too: own addition);
Ex 2 = bank amc_practice_amc8_mixed_template:c1-788 (d1, rated 2.24); Ex 3 = bank amc_practice_amc8_geometry_template:c1-709 (d4).
Check / hook quarter pizza (r = 4) and the proof numbers: own.
"""
from fractions import Fraction as F
import math

PI = math.pi


def close(a, b, tol):
    assert abs(a - b) < tol, (a, b)


def grid_area(inside, x0, x1, y0, y1, n=1200):
    dx, dy = (x1 - x0) / n, (y1 - y0) / n
    cnt = 0
    for i in range(n):
        x = x0 + (i + 0.5) * dx
        for j in range(n):
            if inside(x, y0 + (j + 0.5) * dy):
                cnt += 1
    return cnt * dx * dy


def sector_area(theta, r):   # pi coefficient
    return F(theta, 360) * r * r


def arc(theta, r):           # pi coefficient
    return F(theta, 360) * 2 * r


def in_sector(x, y, r, a0, a1):
    """point in sector of radius r between angles a0..a1 (degrees, ccw)."""
    if x * x + y * y > r * r:
        return False
    a = math.degrees(math.atan2(y, x)) % 360
    return (a - a0) % 360 <= (a1 - a0) % 360


# ---------------- names / formula: circle area pi r^2, circumference 2 pi r ----------------
for theta in range(1, 361):
    for r in range(1, 13):
        assert arc(theta, r) == F(theta, 360) * 2 * r
        assert sector_area(theta, r) == F(theta, 360) * r * r
assert sector_area(360, 5) == 25 and arc(360, 5) == 10           # full turn = whole circle

# ---------------- check (own): quarter pizza, r = 4 (also resolves the hook) ----------------
assert F(90, 360) == F(1, 4)
assert 4 * 4 == 16 and sector_area(90, 4) == 4                   # quarter of 16 pi = 4 pi
assert 2 * 4 == 8 and arc(90, 4) == 2                            # quarter of 8 pi = 2 pi
perim_q = (4 + 4, arc(90, 4))                                    # 8 + 2 pi
assert perim_q == (8, 2)
close(grid_area(lambda x, y: in_sector(x, y, 4, 0, 90), 0, 4, 0, 4), 4 * PI, 0.02)

# ---------------- proof (own): 8 equal slices ----------------
assert F(360, 8) == 45 and F(45, 360) == F(1, 8)                 # each tip 45, each slice 1/8
assert 3 * 45 == 135 and F(135, 360) == F(3, 8)                  # three slices: 135 deg = 3/8
for k in range(1, 361):                                           # k equal slices: angle 360/k <-> fraction 1/k
    assert F(360, k) / 360 == F(1, k)
for theta in range(1, 361):                                       # theta one-degree slices = theta/360
    assert theta * F(1, 360) == F(theta, 360)
close(grid_area(lambda x, y: in_sector(x, y, 3.5, 0, 135), -3.5, 3.5, -3.5, 3.5), F(3, 8) * PI * 3.5 ** 2, 0.03)

# ---------------- Example 1 (bank c1-693): pizza slice r = 9, angle 80 ----------------
assert F(80, 360) == F(2, 9) and 80 // 40 == 2 and 360 // 40 == 9
assert 9 * 9 == 81 and sector_area(80, 9) == 18 and F(81, 9) * 2 == 18     # area 18 pi (own addition)
assert 2 * 9 == 18 and arc(80, 9) == 4 and F(2, 9) * 18 == 4                # crust 4 pi
ans1 = (9 + 9, arc(80, 9))                                       # perimeter 18 + 4 pi (bank answer C: agrees)
assert ans1 == (18, 4)
close(grid_area(lambda x, y: in_sector(x, y, 9, 50, 130), -9, 9, 0, 9), 18 * PI, 0.1)
# traps on this example: crust only = 4 pi; 18 (the diameter) used as r -> 8 pi crust (double)
assert arc(80, 18) == 8 == 2 * arc(80, 9)

# ---------------- Example 2 (bank c1-788): minute hand 6 cm, 3:00 -> 3:20 ----------------
assert F(20, 60) == F(1, 3) and F(1, 3) * 360 == 120
assert 6 * 6 == 36 and sector_area(120, 6) == 12                 # 12 pi (bank answer C, index 2: agrees)
choices2 = [2, 4, 12, 18, 36]                                    # pi coefficients
assert choices2.index(sector_area(120, 6)) == 2
assert sector_area(360, 6) == 36                                 # E: whole circle
assert sector_area(180, 6) == 18                                 # D: half a turn
assert arc(120, 6) == 4                                          # B: tip's path (a length), 1/3 of 12 pi
assert sector_area(20, 6) == 2                                   # A: 20 minutes taken as 20 degrees
# clock picture: 12 o'clock = 90 deg (maths), 4 o'clock = 90 - 120 = -30 deg; minute hand 6 deg/min
assert 360 // 60 == 6 and 20 * 6 == 120 and 90 - 120 == -30
# hour hand: 30 deg per hour = 0.5 deg/min -> at 3:20 it is 90 + 10 = 100 deg clockwise from 12
assert 360 // 12 == 30 and F(30, 60) * 20 == 10
close(grid_area(lambda x, y: in_sector(x, y, 6, -30, 90), -6, 6, -6, 6), 12 * PI, 0.06)

# ---------------- Example 3 (bank c1-709): band around three pipes r = 2, centres 6-8-10 ----------------
A, B, C = (0.0, 0.0), (8.0, 0.0), (0.0, 6.0)                     # right angle at A (6^2 + 8^2 = 10^2)
assert 6 ** 2 + 8 ** 2 == 10 ** 2
r = 2.0
sides = [math.dist(A, B), math.dist(B, C), math.dist(C, A)]
assert sides == [8.0, 10.0, 6.0] and 6 + 8 + 10 == 24


def out_normal(P, Q, other):
    """unit normal of side PQ pointing away from the third vertex."""
    dx, dy = Q[0] - P[0], Q[1] - P[1]
    L = math.hypot(dx, dy)
    n = (dy / L, -dx / L)
    mx, my = (P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2
    if (other[0] - mx) * n[0] + (other[1] - my) * n[1] > 0:
        n = (-n[0], -n[1])
    return n


# straight parts: tangent points P + r n, Q + r n -> the band's straight part is a translate of the side (rectangle)
straight, normals = 0.0, {}
for P, Q, O in [(A, B, C), (B, C, A), (C, A, B)]:
    n = out_normal(P, Q, O)
    p1, q1 = (P[0] + r * n[0], P[1] + r * n[1]), (Q[0] + r * n[0], Q[1] + r * n[1])
    straight += math.dist(p1, q1)
    close(math.dist(p1, q1), math.dist(P, Q), 1e-12)            # rectangle: straight part = side
    close((p1[0] - P[0]) * (Q[0] - P[0]) + (p1[1] - P[1]) * (Q[1] - P[1]), 0, 1e-12)   # radius ⟂ side
    normals.setdefault(P, []).append(n)
    normals.setdefault(Q, []).append(n)
close(straight, 24, 1e-12)
# tangent points used in the brief
nAB, nBC, nCA = out_normal(A, B, C), out_normal(B, C, A), out_normal(C, A, B)
close(nAB[0], 0, 1e-12); close(nAB[1], -1, 1e-12)
close(nBC[0], 0.6, 1e-12); close(nBC[1], 0.8, 1e-12)
close(nCA[0], -1, 1e-12); close(nCA[1], 0, 1e-12)


def angle_at(V, P, Q):
    a = math.atan2(P[1] - V[1], P[0] - V[0]) - math.atan2(Q[1] - V[1], Q[0] - V[0])
    return abs(math.degrees((a + math.pi) % (2 * math.pi) - math.pi))


interior = {A: angle_at(A, B, C), B: angle_at(B, A, C), C: angle_at(C, A, B)}
close(sum(interior.values()), 180, 1e-9)
close(interior[A], 90, 1e-9)
arcs = {}
for V, (n1, n2) in normals.items():
    between = math.degrees(math.acos(max(-1, min(1, n1[0] * n2[0] + n1[1] * n2[1]))))   # angle between the 2 radii
    # the band's arc is the OUTER angle: 360 - 90 - 90 - interior = 180 - interior
    arcs[V] = 180 - interior[V]
    close(between, arcs[V], 1e-9)                                 # (all arcs < 180 here, so acos gives it directly)
    close(90 + interior[V] + 90 + arcs[V], 360, 1e-9)            # four angles around the centre
close(arcs[A], 90, 1e-9)                                          # right-angle corner -> quarter circle
close(arcs[B], 180 - math.degrees(math.atan2(6, 8)), 1e-9)        # ~143.13 (never shown)
close(sum(arcs.values()), 360, 1e-9)
assert 3 * 180 - 180 == 540 - 180 == 360
arc_total = 2 * PI * r                                            # one full circle radius 2: 4 pi
close(arc_total, 4 * PI, 1e-12)
band = straight + sum(a / 360 * 2 * PI * r for a in arcs.values())
close(band, 24 + 4 * PI, 1e-9)
# independent check: perimeter of the convex hull of the three discs, by sampling many boundary points
pts = []
for (cx, cy) in (A, B, C):
    for k in range(20000):
        t = 2 * PI * k / 20000
        pts.append((cx + r * math.cos(t), cy + r * math.sin(t)))
pts = sorted(set(pts))


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


lower, upper = [], []
for p in pts:
    while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
        lower.pop()
    lower.append(p)
for p in reversed(pts):
    while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
        upper.pop()
    upper.append(p)
hull = lower[:-1] + upper[:-1]
hull_len = sum(math.dist(hull[i], hull[(i + 1) % len(hull)]) for i in range(len(hull)))
close(hull_len, 24 + 4 * PI, 1e-3)
# choices (whole, pi): bank answer B (index 1)
choices3 = [(24, 2), (24, 4), (36, 4), (24, 8), (48, 4)]
ans3 = (24, 4)
assert choices3.index(ans3) == 1
assert (24, 2 * 1) == choices3[0]                                 # A: radius 1
assert (24 + 3 * 4, 4) == choices3[2]                             # C: an extra diameter (4) on each straight part
assert (24, 2 * 4) == choices3[3]                                 # D: diameter 4 used as r
assert (2 * 24, 4) == choices3[4]                                 # E: each side counted twice

# ---------------- Pro tips ----------------
for deg, frac in [(90, F(1, 4)), (120, F(1, 3)), (60, F(1, 6)), (45, F(1, 8)), (30, F(1, 12))]:
    assert F(deg, 360) == frac
assert 360 / 60 == 6 and 360 / 12 == 30                           # minute hand 6 deg/min, hour hand 30 deg/hour
# band tip: equal pipes, centres = convex polygon -> arcs = exterior angles -> sum 360 (square of logs, too)
for n in range(3, 13):
    assert n * 180 - (n - 2) * 180 == 360

print("all checks pass")
