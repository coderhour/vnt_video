"""Verify: equiangular octagon, positive integer sides, perimeter 20 -> largest area 13 + 12*sqrt2.

Brute force over every 8-tuple of positive integers summing to 20 (walk the sides at
0, 45, ..., 315 degrees; keep the ones that close), shoelace area, then check the
formula, both solutions, every choice story, the tiling picture and the variant.
"""
import itertools
import math

R2 = math.sqrt(2)
DIRS = [(math.cos(math.radians(45 * k)), math.sin(math.radians(45 * k))) for k in range(8)]


def compositions(total, parts):
    for cuts in itertools.combinations(range(1, total), parts - 1):
        b = (0,) + cuts + (total,)
        yield tuple(b[i + 1] - b[i] for i in range(parts))


def walk(sides):
    pts = [(0.0, 0.0)]
    x = y = 0.0
    for s, (dx, dy) in zip(sides, DIRS):
        x += s * dx
        y += s * dy
        pts.append((x, y))
    return pts


def shoelace(pts):
    return abs(sum(pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1] for i in range(len(pts) - 1))) / 2


def closed_octagons(perimeter):
    out = []
    for s in compositions(perimeter, 8):
        pts = walk(s)
        if math.hypot(*pts[-1]) < 1e-9:
            out.append((s, shoelace(pts)))
    return out


def formula(a, b, c, d):
    """a, c = flat (horizontal / vertical) sides, b, d = slanted sides."""
    return a * c + b * d + (a + c) * (b + d) / R2


# ---------- main question ----------
octs = closed_octagons(20)
assert octs
# closing forces opposite sides equal
for s, A in octs:
    assert s[:4] == s[4:], s
    a, b, c, d = s[:4]
    assert a + b + c + d == 10
    assert abs(A - formula(a, b, c, d)) < 1e-9
best = max(A for _, A in octs)
assert abs(best - (13 + 12 * R2)) < 1e-9
winners = sorted({s[:4] for s, A in octs if abs(A - best) < 1e-9})
print("closing octagons:", len(octs), " max area", best, " winners (a,b,c,d):", winners)
assert set(winners) == {(2, 3, 2, 3), (3, 2, 3, 2)}

# bank choices: A 12+12r2, B 12+25/2 r2, C 13+12r2, D 25/2+25/2 r2, E 22+12r2; correct_index 2
choices = [12 + 12 * R2, 12 + 12.5 * R2, 13 + 12 * R2, 12.5 + 12.5 * R2, 22 + 12 * R2]
assert max(range(5), key=lambda i: -abs(choices[i] - best)) == 2

# closing argument (x and y moves): a1=a5, a2+a8=a4+a6 ; a3=a7, a2+a4=a6+a8 => a2=a6, a4=a8
for s in compositions(20, 8):
    a1, a2, a3, a4, a5, a6, a7, a8 = s
    closes = math.hypot(*walk(s)[-1]) < 1e-9
    rule = a1 == a5 and a3 == a7 and a2 + a8 == a4 + a6 and a2 + a4 == a6 + a8
    assert closes == rule

# ---------- best split table (p = flat total a+c, q = slanted total b+d) ----------
print("p  q  best whole  root2 coef  total")
table = {}
for p in range(2, 9):
    q = 10 - p
    whole = (p // 2) * (p - p // 2) + (q // 2) * (q - q // 2)
    coef = p * q / 2
    table[p] = (whole, coef, whole + coef * R2)
    print(p, q, whole, coef, round(whole + coef * R2, 3))
    # brute: best over a+c=p, b+d=q
    bb = max(formula(a, b, p - a, q - b) for a in range(1, p) for b in range(1, q))
    assert abs(bb - table[p][2]) < 1e-9
assert table[5][:2] == (12, 12.5) and table[4][:2] == (13, 12) and table[6][:2] == (13, 12)
assert table[3][:2] == (14, 10.5) and table[2][:2] == (17, 8)
assert 1 > R2 / 2  # trading half a root two for one whole number is a win
assert 1.5 * R2 > 1  # but p=3 loses: gains 1, loses one and a half root two

# ---------- solution 2: box and cut ----------
for a, b, c, d in [(2, 3, 2, 3), (3, 2, 3, 2), (1, 3, 3, 3), (2, 2, 3, 3)]:
    W = a + (b + d) / R2
    H = c + (b + d) / R2
    corners = 2 * (b * b / 4) + 2 * (d * d / 4)
    assert abs(W * H - corners - formula(a, b, c, d)) < 1e-9
pts = walk((2, 3, 2, 3, 2, 3, 2, 3))
xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
W, H = max(xs) - min(xs), max(ys) - min(ys)
assert abs(W * H - (22 + 12 * R2)) < 1e-9  # trap E = the box
assert abs(W - (2 + 3 * R2)) < 1e-9
assert abs(4 * 9 / 4 - 9) < 1e-12  # four corners of 9/4
pts = walk((3, 2, 3, 2, 3, 2, 3, 2))
xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
assert abs((max(xs) - min(xs)) * (max(ys) - min(ys)) - (17 + 12 * R2)) < 1e-9  # (3+2r2)^2, minus 4 corners of 1

# ---------- trap stories ----------
assert abs(formula(1, 3, 3, 3) - (12 + 12 * R2)) < 1e-9  # A: flat sides 1 and 3 instead of 2 and 2
assert abs(formula(2, 3, 2, 3) - (13 + 12 * R2)) < 1e-9
assert abs(formula(2, 2, 3, 3) - (12 + 12.5 * R2)) < 1e-9  # B: even 5/5 split
assert abs(formula(2.5, 2.5, 2.5, 2.5) - (12.5 + 12.5 * R2)) < 1e-9  # D: regular, side 5/2
assert abs(2 * (1 + R2) * 2.5 ** 2 - (12.5 + 12.5 * R2)) < 1e-9
# D impossible: whole part ac+bd is always a whole number, 25/2 is not.
# E impossible: root-two part 12 needs pq = 24 -> {p,q} = {4,6} -> whole part at most 13.

# ---------- tiling picture (solution 1): six parallelograms ----------
def tiling(a, b, c, d):
    """Six parallelograms: turn the path g0,g1,g2,g3 into g3,g2,g1,g0 by swapping
    neighbours (bubble sort); each swap of gi,gj sweeps out one parallelogram."""
    g = [(a, 0.0), (b / R2, b / R2), (0.0, c), (-d / R2, d / R2)]
    path = [0, 1, 2, 3]
    tiles = []
    changed = True
    while changed:
        changed = False
        for k in range(3):
            i, j = path[k], path[k + 1]
            if i < j:
                p0 = (sum(g[m][0] for m in path[:k]), sum(g[m][1] for m in path[:k]))
                tiles.append(((i, j), [p0, (p0[0] + g[i][0], p0[1] + g[i][1]),
                                       (p0[0] + g[i][0] + g[j][0], p0[1] + g[i][1] + g[j][1]),
                                       (p0[0] + g[j][0], p0[1] + g[j][1])]))
                path[k], path[k + 1] = j, i
                changed = True
    return g, tiles


def inside(P, poly):
    n = len(poly)
    sgn = [(poly[(i + 1) % n][0] - poly[i][0]) * (P[1] - poly[i][1]) - (poly[(i + 1) % n][1] - poly[i][1]) * (P[0] - poly[i][0]) for i in range(n)]
    return all(s > 1e-9 for s in sgn) or all(s < -1e-9 for s in sgn)


for sides in [(2, 3, 2, 3), (3, 2, 3, 2), (1, 2, 3, 4), (2, 1, 4, 3), (1, 2, 1, 2)]:
    g, tiles = tiling(*sides)
    total = sum(shoelace(t + [t[0]]) for _, t in tiles)
    oct_pts = walk(sides * 2)
    assert abs(total - shoelace(oct_pts)) < 1e-9
    assert len(tiles) == 6
    # every tile corner lies in the octagon (convex): check via cross products
    for _, t in tiles:
        for P in t:
            for i in range(8):
                A, B = oct_pts[i], oct_pts[i + 1]
                assert (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]) > -1e-9
    # no overlaps, no gaps: every sample point of the octagon is in exactly one tile
    xs = [p[0] for p in oct_pts]; ys = [p[1] for p in oct_pts]
    for ix in range(60):
        for iy in range(60):
            P = (min(xs) + (ix + 0.37) * (max(xs) - min(xs)) / 60, min(ys) + (iy + 0.61) * (max(ys) - min(ys)) / 60)
            n_in = sum(inside(P, t) for _, t in tiles)
            assert n_in == (1 if inside(P, oct_pts[:-1]) else 0), (sides, P, n_in)
    # areas: flat x flat = ac, slant x slant = bd, mixed = side*side/r2
    a, b, c, d = sides
    want = {(0, 2): a * c, (1, 3): b * d, (0, 1): a * b / R2, (0, 3): a * d / R2,
            (1, 2): b * c / R2, (2, 3): c * d / R2}
    for key, t in tiles:
        assert abs(shoelace(t + [t[0]]) - want[key]) < 1e-9, (key, sides)

g, tiles = tiling(2, 3, 2, 3)
print("octagon (2,3,2,3) vertices:", [(round(x, 3), round(y, 3)) for x, y in walk((2, 3, 2, 3) * 2)])
for key, t in tiles:
    print("tile", key, [(round(x, 3), round(y, 3)) for x, y in t])

# ---------- variant: perimeter 12 -> 5 + 4 r2 ----------
voct = closed_octagons(12)
vbest = max(A for _, A in voct)
assert abs(vbest - (5 + 4 * R2)) < 1e-9
vwin = sorted({s[:4] for s, A in voct if abs(A - vbest) < 1e-9})
assert set(vwin) == {(1, 2, 1, 2), (2, 1, 2, 1)}
assert abs(formula(1, 1, 2, 2) - (4 + 4.5 * R2)) < 1e-9  # even 3/3 split loses
assert 5 + 4 * R2 > 4 + 4.5 * R2
print("variant perimeter 12: max", vbest, "winners", vwin)
print("ALL CHECKS PASSED")
