"""Verify c1-824: coin of radius 2 rolling inside the 18-24-30 right triangle.

Brute force: the coin's centre can be anywhere at distance >= 2 from every side
(inside the triangle). Its path in one trip is the boundary of that region.
We build the region by intersecting the three inward-shifted half-planes
(checking every pairwise line intersection), and also by a dense grid scan
that measures the region's boundary independently.
"""
from fractions import Fraction as F
from itertools import combinations
import math

CHOICES = [36, 48, 54, 60, 72]
CORRECT_INDEX = 1


def lines_of(tri):
    """Each side as (a, b, c) with a*x + b*y <= c on the inside, (a, b) unit-free."""
    out = []
    for i in range(3):
        p, q, r = tri[i], tri[(i + 1) % 3], tri[(i + 2) % 3]
        a, b = q[1] - p[1], p[0] - q[0]
        c = a * p[0] + b * p[1]
        if a * r[0] + b * r[1] > c:  # make r (the third vertex) satisfy <=
            a, b, c = -a, -b, -c
        out.append((a, b, c))
    return out


def dist_inside(line, pt):
    a, b, c = line
    return (c - a * pt[0] - b * pt[1]) / math.hypot(a, b)


def centre_path(tri, coin):
    """Vertices of {points at distance >= coin from all three sides}."""
    ls = lines_of(tri)
    shifted = [(a, b, c - coin * math.hypot(a, b)) for a, b, c in ls]
    verts = []
    for (a1, b1, c1), (a2, b2, c2) in combinations(shifted, 2):
        det = a1 * b2 - a2 * b1
        x = (c1 * b2 - c2 * b1) / det
        y = (a1 * c2 - a2 * c1) / det
        if all(dist_inside(l, (x, y)) >= coin - 1e-9 for l in ls):
            verts.append((x, y))
    return verts


def perimeter(poly):
    cx = sum(p[0] for p in poly) / len(poly)
    cy = sum(p[1] for p in poly) / len(poly)
    poly = sorted(poly, key=lambda p: math.atan2(p[1] - cy, p[0] - cx))
    return sum(math.dist(poly[i], poly[(i + 1) % len(poly)]) for i in range(len(poly)))


def grid_boundary_length(tri, coin, step=0.01):
    """Independent check: area of the feasible region via grid, then its
    perimeter from the inradius rule: region is a triangle with inradius
    r' and area = r' * (perimeter / 2). Get r' as the max distance to sides."""
    ls = lines_of(tri)
    xs = [p[0] for p in tri]
    ys = [p[1] for p in tri]
    count, best = 0, 0.0
    x = min(xs)
    while x <= max(xs):
        y = min(ys)
        while y <= max(ys):
            d = min(dist_inside(l, (x, y)) for l in ls)
            if d >= coin:
                count += 1
                best = max(best, d - coin)
            y += step
        x += step
    area = count * step * step
    return 2 * area / best


def inradius_tangent(a, b, c):
    """Right triangle legs a, b, hypotenuse c: (a - r) + (b - r) = c."""
    return F(a + b - c, 2)


# ---------- the question ----------
C, B, A = (0.0, 0.0), (24.0, 0.0), (0.0, 18.0)
tri = [C, B, A]
assert 18 ** 2 + 24 ** 2 == 30 ** 2
path = centre_path(tri, 2)
P = perimeter(path)
print("path corners:", sorted((round(x, 6), round(y, 6)) for x, y in path))
print("path length (half-planes):", round(P, 9))
G = grid_boundary_length(tri, 2, step=0.02)
print("path length (grid scan):  ", round(G, 3))
assert abs(P - 48) < 1e-9
assert abs(G - 48) < 0.5
assert CHOICES.index(48) == CORRECT_INDEX
assert CHOICES[CORRECT_INDEX] == round(P)

# Solution 1: inradius by equal tangents, then shrink factor
r = inradius_tangent(18, 24, 30)
assert 42 - 2 * r == 30 and r == 6
I = (6.0, 6.0)
for l in lines_of(tri):
    assert abs(dist_inside(l, I) - 6) < 1e-9  # big circle centre 6 from every side
# same point is 4 from every side of the path triangle
path_tri = sorted(path)
for l in lines_of(path_tri):
    assert abs(dist_inside(l, I) - 4) < 1e-9
scale = F(r - 2, r)
assert scale == F(4, 6) == F(2, 3)
assert 18 + 24 + 30 == 72 and F(72) * scale == 48
# incircle touch points: 24 - r = 18 from B, 18 - r = 12 from A, sum 30
assert (24 - r) + (18 - r) == 30

# Solution 2: corners of the path
corners = {(round(x, 9), round(y, 9)) for x, y in path}
assert corners == {(2, 2), (18, 2), (2, 14)}
# corner B: from B to I is 18 left, 6 up; coin centre 2 up = 1/3 of the way -> 6 left
assert 24 - 6 == 18 and F(2, 6) * 18 == 6 and 24 - 6 == 18  # Q = (18, 2)
# corner A: from A to I is 6 over, 12 down; coin centre 2 over -> 4 down
assert 18 - 6 == 12 and F(2, 6) * 12 == 4  # R = (2, 14)
# trims: C trims 2 on each leg, B trims 6, A trims 4
bottom = 24 - 2 - 6
left = 18 - 2 - 4
slant = 30 - 6 - 4
assert (bottom, left, slant) == (16, 12, 20)
assert abs(math.dist((18, 2), (2, 14)) - 20) < 1e-12  # 16 across, 12 up
assert bottom + left + slant == 48
assert F(16, 24) == F(12, 18) == F(20, 30) == F(2, 3)
# the coin at B touches the long side 6 from B; at A, 4 from A
foot_B = (18 + 2 * 3 / 5, 2 + 2 * 4 / 5)
foot_A = (2 + 2 * 3 / 5, 14 + 2 * 4 / 5)
assert abs(math.dist(B, foot_B) - 6) < 1e-12 and abs(math.dist(A, foot_A) - 4) < 1e-12
# incircle touch on the long side: 18 from B, 12 from A
foot_I = (6 + 6 * 3 / 5, 6 + 6 * 4 / 5)
assert abs(math.dist(B, foot_I) - 18) < 1e-12 and abs(math.dist(A, foot_I) - 12) < 1e-12

# ---------- traps ----------
traps = {
    72: 18 + 24 + 30,                  # E: big triangle's perimeter
    60: 72 - 6 * 2,                    # D: every corner trims 2 (like C)
    36: 72 - 6 * 6,                    # A: every corner trims 6 (like B)
    54: F(72) * F(18, 24),             # C: shrink by 18/24 = 3/4 (shape ratio)
}
for v, got in traps.items():
    assert got == v and v in CHOICES and v != 48, (v, got)
assert sorted(list(traps) + [48]) == sorted(CHOICES)
print("traps:", {k: str(v) for k, v in traps.items()})

# ---------- variant: radius 1 coin in a 10-24-26 right triangle ----------
assert 10 ** 2 + 24 ** 2 == 26 ** 2
vtri = [(0.0, 0.0), (24.0, 0.0), (0.0, 10.0)]
vpath = centre_path(vtri, 1)
VP = perimeter(vpath)
vr = inradius_tangent(10, 24, 26)
assert 34 - 2 * vr == 26 and vr == 4
assert 10 + 24 + 26 == 60
assert F(60) * F(vr - 1, vr) == 45
assert abs(VP - 45) < 1e-9
assert {(round(x, 9), round(y, 9)) for x, y in vpath} == {(1, 1), (19, 1), (1, 8.5)}
print("variant corners:", sorted(vpath), "length:", round(VP, 9))
print("variant grid scan:", round(grid_boundary_length(vtri, 1, step=0.02), 3))

print("OK: answer 48 (choice B); variant 45")
