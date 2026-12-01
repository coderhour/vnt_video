"""Verify: regular hexagon, side 2, turned 30 deg about its center. Area covered by both?
Bank: amc_practice_amc10_geometry_template:c1-819, correct_index 2 = 72 - 36*sqrt(3).
Run: python3 verify.py  (asserts everything below)."""
from math import sqrt, cos, sin, pi, tan, isclose

R3 = sqrt(3)


def regular(n, R, start_deg):
    return [(R * cos(pi * (start_deg + 360 * k / n) / 180), R * sin(pi * (start_deg + 360 * k / n) / 180)) for k in range(n)]


def area(poly):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]))) / 2


def clip(subject, clipper):
    """Sutherland-Hodgman: subject clipped by convex CCW clipper."""
    def inside(p, a, b):
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-12

    def inter(p, q, a, b):
        x1, y1 = p; x2, y2 = q; x3, y3 = a; x4, y4 = b
        d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))

    out = subject
    for a, b in zip(clipper, clipper[1:] + clipper[:1]):
        inp, out = out, []
        for i, p in enumerate(inp):
            q = inp[i - 1]
            if inside(p, a, b):
                if not inside(q, a, b):
                    out.append(inter(q, p, a, b))
                out.append(p)
            elif inside(q, a, b):
                out.append(inter(q, p, a, b))
    return out


CHOICES = {"A": 36 - 18 * R3, "B": 48 - 24 * R3, "C": 72 - 36 * R3, "D": 84 - 42 * R3, "E": 96 - 48 * R3}

# --- main question: exact polygon clipping --------------------------------------------------
orig = regular(6, 2, 0)      # side 2 = circumradius 2 (six equilateral triangles)
turned = regular(6, 2, 30)
ov = clip(orig, turned)
A_ov = area(ov)
assert len(ov) == 12, len(ov)                      # the overlap has 12 sides, not 6
assert isclose(A_ov, 72 - 36 * R3, rel_tol=1e-12)
best = min(CHOICES, key=lambda k: abs(CHOICES[k] - A_ov))
assert best == "C" and "ABCDE".index(best) == 2    # matches correct_index 2
print("overlap area", A_ov, "= 72 - 36 sqrt3 =", 72 - 36 * R3, "-> choice", best)

# brute force: grid count of points inside both hexagons
def in_hex(x, y, start):
    for k in range(6):
        t = pi * (start + 30 + 60 * k) / 180       # outward normal to a side
        if x * cos(t) + y * sin(t) > R3:
            return False
    return True

N = 1500
h = 4.2 / N
cnt = sum(1 for i in range(N) for j in range(N)
          if in_hex(-2.1 + (i + .5) * h, -2.1 + (j + .5) * h, 0) and in_hex(-2.1 + (i + .5) * h, -2.1 + (j + .5) * h, 30))
grid = cnt * h * h
assert abs(grid - A_ov) < 0.01, grid
print("grid count", grid)

# --- Solution 1: hexagon minus six corner tips ----------------------------------------------
hexA = 6 * (R3 / 4 * 2 ** 2)                       # 6 equilateral triangles, each sqrt3
assert isclose(hexA, 6 * R3) and isclose(area(orig), hexA)
assert isclose(R3 / 4 * 4, R3)                     # one side-2 equilateral triangle = root 3
apothem = R3                                       # height of a side-2 equilateral triangle
assert isclose(sqrt(2 ** 2 - 1 ** 2), apothem)
# turned corner (0,2) points straight at the middle of the original top side (y = sqrt3)
assert any(isclose(x, 0, abs_tol=1e-12) and isclose(y, 2) for x, y in turned)
hgt = 2 - R3                                       # how far the tip sticks out
halfbase = hgt * R3                                # 30-60-90: apex half-angle 60 deg
slant = 2 * hgt
tip = [(0, 2), (halfbase, R3), (-halfbase, R3)]
assert all(isclose(abs(x), halfbase) for x, y in ov if isclose(y, R3, abs_tol=1e-9))   # tip base ends = overlap corners
assert isclose(sqrt(halfbase ** 2 + hgt ** 2), slant)
tipA = R3 * hgt ** 2
assert isclose(area(tip), tipA) and isclose(tipA, 7 * R3 - 12)
assert isclose(hgt ** 2, 7 - 4 * R3)
assert isclose(6 * tipA, 42 * R3 - 72)
assert isclose(area(turned) - area(ov), 6 * tipA)   # turned hexagon minus its 6 tips = overlap
assert isclose(hexA - 6 * tipA, 72 - 36 * R3)
print("tip height", hgt, "tip area", tipA, "six tips", 6 * tipA, "hexagon", hexA)
# tip angles: apex 120 (hexagon corner), base 30 each
import math
def ang(P, Q, S):
    v = (Q[0] - P[0], Q[1] - P[1]); w = (S[0] - P[0], S[1] - P[1])
    return math.degrees(math.acos((v[0] * w[0] + v[1] * w[1]) / math.hypot(*v) / math.hypot(*w)))
assert isclose(ang(tip[0], tip[1], tip[2]), 120) and isclose(ang(tip[1], tip[0], tip[2]), 30)

# --- Solution 2: fan of 12 triangles from the center ----------------------------------------
s = 2 * halfbase
assert isclose(s, 4 * R3 - 6)
sides = [math.dist(p, q) for p, q in zip(ov, ov[1:] + ov[:1])]
assert all(isclose(d, s) for d in sides)           # regular 12-gon, side 4 sqrt3 - 6
# every overlap side lies on a hexagon side line, distance sqrt3 from the center
for p, q in zip(ov, ov[1:] + ov[:1]):
    dist = abs(p[0] * q[1] - q[0] * p[1]) / math.dist(p, q)
    assert isclose(dist, R3)
fan = 0.5 * s * R3
assert isclose(fan, 6 - 3 * R3)
assert isclose(12 * fan, 72 - 36 * R3)
# sanity: original top side 2 = slant + s + slant
assert isclose(2 * slant + s, 2)
print("12-gon side", s, "fan triangle", fan)

# --- Traps -----------------------------------------------------------------------------------
assert isclose(6 * fan, CHOICES["A"])              # fan of 6 (thinking the overlap is a hexagon): exactly half
assert isclose(CHOICES["A"], A_ov / 2)
assert isclose(8 * fan, CHOICES["B"])              # fan of 8 (octagon, like two turned squares)
assert CHOICES["D"] > hexA and CHOICES["E"] > hexA # bigger than a whole hexagon: impossible
assert CHOICES["C"] < hexA
print("choices approx", {k: round(v, 2) for k, v in CHOICES.items()}, "hexagon approx", round(hexA, 2))

# --- Variant: equilateral triangle side 6 turned 60 deg about its center --------------------
T = regular(3, 6 / R3, 90)                         # circumradius 2 sqrt3
T2 = regular(3, 6 / R3, 150)
assert all(isclose(math.dist(p, q), 6) for p, q in zip(T, T[1:] + T[:1]))
ovT = clip(T, T2)
assert len(ovT) == 6
triA = R3 / 4 * 36
assert isclose(triA, 9 * R3)
inr = R3                                           # center to a side (one third of the height 3 sqrt3)
circ = 2 * R3                                      # center to a corner
vh = circ - inr                                    # tip height sqrt3
assert isclose(vh, R3)
vtip_side = 2 * vh / R3                            # tip apex 60 deg -> equilateral tip, height sqrt3 -> side 2
assert isclose(vtip_side, 2)
vtipA = R3 / 4 * vtip_side ** 2
assert isclose(vtipA, R3)
assert isclose(triA - 3 * vtipA, 6 * R3)
assert isclose(area(ovT), 6 * R3)
# fan check: regular hexagon side 2 -> 6 triangles, base 2, height sqrt3
assert all(isclose(math.dist(p, q), 2) for p, q in zip(ovT, ovT[1:] + ovT[:1]))
assert isclose(6 * 0.5 * 2 * R3, 6 * R3)
print("variant overlap", area(ovT), "= 6 sqrt3")
print("ALL CHECKS PASSED")
