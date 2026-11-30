"""Verify c1-538 (amc_practice_amc8_geometry_template): squares outward on an equilateral triangle
of side 2, hexagon through the six outer corners. Every number the narration says is checked here."""
import math

R3 = math.sqrt(3)
close = lambda a, b: abs(a - b) < 1e-9


def poly_area(pts):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2


def outward_square(p, q, center):
    """Outer two corners of the square built on segment pq, away from `center`."""
    dx, dy = q[0] - p[0], q[1] - p[1]
    nx, ny = -dy, dx
    mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
    if (center[0] - mx) * nx + (center[1] - my) * ny > 0:
        nx, ny = -nx, -ny
    return (q[0] + nx, q[1] + ny), (p[0] + nx, p[1] + ny)


def hexagon(tri):
    c = (sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3)
    pts = []
    for i in range(3):
        p, q = tri[i], tri[(i + 1) % 3]
        a, b = outward_square(p, q, c)  # a over q, b over p
        pts += [b, a]
    return pts


# ---- main question (coordinate brute force) ----
T = [(0.0, 0.0), (2.0, 0.0), (1.0, R3)]
H = hexagon(T)
hex_area = poly_area(H)
choices = [12 + R3, 12 + 2 * R3, 12 + 3 * R3, 12 + 4 * R3, 12 + 7 * R3]
correct_index = 3
assert close(hex_area, choices[correct_index]), hex_area
assert sum(close(hex_area, c) for c in choices) == 1

# pieces, as spoken
tri_area = poly_area(T)
assert close(tri_area, R3)                      # middle triangle = root three
assert 2 * 2 == 4 and 3 * 4 == 12               # each square 4, three squares 12
# middle triangle: height cuts base into one and one; 1^2 + h^2 = 2^2 -> h^2 = 3
h = math.sqrt(2**2 - 1**2)
assert close(h * h, 3) and close(h, R3)
assert close(0.5 * 2 * R3, R3)
# angle around the triangle's corner
assert 360 - 60 - 90 - 90 == 120
# gap triangle at vertex T[0]: corners = T[0] and the two outer square corners next to it
gap_pts = []
for i in range(3):
    v = T[i]
    near = [p for p in H if close(math.dist(p, v), 2)]
    assert len(near) == 2
    g = [v] + near
    gap_pts.append(g)
    a = math.degrees(math.acos(((near[0][0]-v[0])*(near[1][0]-v[0]) + (near[0][1]-v[1])*(near[1][1]-v[1])) / 4))
    assert close(a, 120), a
    assert close(poly_area(g), R3)              # each gap = root three
    assert close(math.dist(*near), 2 * R3)      # long side two root three
assert close(tri_area + 12 + sum(poly_area(g) for g in gap_pts), hex_area)  # pieces tile the hexagon
# sol1-gap: height from the 120 corner splits it into 60 + 60; each half 30-60-90 with hyp 2 -> legs 1, root 3
gh = 2 * math.cos(math.radians(60))
half_base = 2 * math.sin(math.radians(60))
assert close(gh, 1) and close(half_base, R3) and close(2 * half_base, 2 * R3)
assert close(0.5 * 2 * R3 * 1, R3)
# congruent to half the middle triangle: legs 1 and root 3, hyp 2
assert sorted([1, round(R3, 9), 2]) == sorted([1, round(h, 9), 2])
# sol2: extend a side of two past the 120 corner -> outside angle 60; height = 2 sin 60 = middle height
assert 180 - 120 == 60
assert close(2 * math.sin(math.radians(60)), h)
assert 120 + 60 == 180                          # "gap angle + triangle angle = 180"
assert close(12 + 4 * tri_area, hex_area)       # three squares + four copies of the triangle
# lead-in: one root three in the middle and one per gap (1 + 3 = 4)
assert 1 + 3 == 4

# ---- traps, as spoken ----
assert close(12 + R3, choices[0])               # A: squares + middle, no gaps (bank note)
assert close(12 + R3 + 2 * R3, choices[2])      # C: only two gaps (bank note)
assert close(12 + 3 * R3, choices[2])           # C also: three gaps, no middle triangle
assert close(12 + R3 + R3, choices[1])          # B: just one gap
e_gap = 0.5 * (2 * R3) * 2                      # E: slanted side 2 used as the height over 2 root 3
assert close(e_gap, 2 * R3)
assert close(3 * e_gap, 6 * R3)
assert close(12 + 3 * e_gap + R3, choices[4])

# ---- variant: squares outward on a square of side 2, octagon ----
S = [(0.0, 0.0), (2.0, 0.0), (2.0, 2.0), (0.0, 2.0)]
c = (1.0, 1.0)
O = []
for i in range(4):
    a, b = outward_square(S[i], S[(i + 1) % 4], c)
    O += [b, a]
oct_area = poly_area(O)
assert 2 * 2 == 4 and 4 * 4 == 16
assert 360 - 90 - 90 - 90 == 90
assert 0.5 * 2 * 2 == 2 and 4 * 2 == 8
assert 4 + 16 + 8 == 28
assert close(oct_area, 28), oct_area
# convex octagon check
n = len(O)
cr = [(O[(i+1) % n][0]-O[i][0])*(O[(i+2) % n][1]-O[i][1]) - (O[(i+1) % n][1]-O[i][1])*(O[(i+2) % n][0]-O[i][0]) for i in range(n)]
assert all(x > 0 for x in cr) or all(x < 0 for x in cr)

# ---- figure scale check (figure must be to scale: shape fixed by the statement) ----
sq = 4
print("hexagon / one square =", round(hex_area / sq, 3))
print("choice / 4:", [round(x / sq, 2) for x in choices])
print("hexagon edges: square side 2, gap edge", round(2 * R3, 3), "ratio", round(R3, 3))

# ---- stage coordinates for the brief (triangle side s = 260 px, centered at (cx, cy)) ----
s, cx, cy = 260, 960, 470
xs = [p[0] for p in H]; ys = [p[1] for p in H]
mx, my = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
to_px = lambda p: (round(cx + (p[0] - mx) * s / 2), round(cy - (p[1] - my) * s / 2))
print("triangle", [to_px(p) for p in T])
print("hexagon (order: over-AB..)", [to_px(p) for p in H])
print("bbox px", round((max(xs) - min(xs)) * s / 2), "x", round((max(ys) - min(ys)) * s / 2))
print("ALL CHECKS PASS: answer 12 + 4*sqrt3 (D) =", round(hex_area, 4), "; variant 28")
