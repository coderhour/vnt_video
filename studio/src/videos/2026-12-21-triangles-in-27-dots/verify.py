"""Checks for 2026-12-21-triangles-in-27-dots (amc_practice_amc10_geometry_template:c2-030).

27 points (x,y,z), each coordinate 0, 1 or 2. Count equilateral triangles.
"""
from itertools import combinations, product
from collections import Counter


def d2(p, q):
    return sum((a - b) ** 2 for a, b in zip(p, q))


def equilateral(points):
    out = []
    for a, b, c in combinations(points, 3):
        s = d2(a, b)
        if s and s == d2(b, c) == d2(a, c):
            out.append((s, (a, b, c)))
    return out


PTS = list(product(range(3), repeat=3))
tri = equilateral(PTS)
by_side = Counter(s for s, _ in tri)
print("total", len(tri), dict(by_side))

# ---- the question --------------------------------------------------------
assert len(tri) == 80
assert by_side == {2: 64, 6: 8, 8: 8}
CHOICES = [64, 72, 80, 88, 96]
assert CHOICES.index(80) == 2  # bank correct_index

# ---- possible squared distances: three squares from {0,1,4} ---------------
vals = sorted({a + b + c for a, b, c in product([0, 1, 4], repeat=3)} - {0})
assert vals == [1, 2, 3, 4, 5, 6, 8, 9, 12]

# ---- parity: a triangle has two corners of the same colour, so side^2 even
for s, (a, b, c) in tri:
    assert s % 2 == 0
    cols = [sum(p) % 2 for p in (a, b, c)]
    assert len(set(cols)) <= 2

# ---- Solution 1: corner-cut triangles, 8 per cube -------------------------
def corner_cut(cube_origin, size):
    ox, oy, oz = cube_origin
    corners = [(ox + i * size, oy + j * size, oz + k * size) for i, j, k in product((0, 1), repeat=3)]
    res = set()
    for c in corners:
        nbrs = [q for q in corners if d2(c, q) == size * size]
        assert len(nbrs) == 3
        res.add(frozenset(nbrs))
    return res

small = set()
for o in product((0, 1), repeat=3):
    cc = corner_cut(o, 1)
    assert len(cc) == 8
    small |= cc
assert len(small) == 64            # no small triangle counted twice
big = corner_cut((0, 0, 0), 2)
assert len(big) == 8
tri_sets = {frozenset(t) for _, t in tri}
assert small | big <= tri_sets
assert len(tri_sets - small - big) == 8   # 72 so far, 8 tilted ones missing

# a corner-cut triangle = the three neighbours of one cube corner
assert frozenset({(1, 0, 0), (0, 1, 0), (0, 0, 1)}) in small

# ---- the tilted ones (side root 6) ----------------------------------------
tilted = [t for s, t in tri if s == 6]
mids = {p for p in PTS if sorted(p).count(1) == 1 and all(v in (0, 2) for v in p if v != 1) and list(p).count(1) == 1}
assert len(mids) == 12   # edge midpoints of the big cube
for t in tilted:
    # every edge changes every coordinate: (1,1,2) in some order
    for p, q in combinations(t, 2):
        assert sorted(abs(a - b) for a, b in zip(p, q)) == [1, 1, 2]
    # so each coordinate takes 0,1,2 once -> centre (1,1,1) is the average
    for k in range(3):
        assert sorted(p[k] for p in t) == [0, 1, 2]
    # each corner has exactly one 1 -> an edge midpoint
    assert all(p in mids for p in t)
    # lies in a hexagon slice through the centre: +-x +-y +-z = const
    found = False
    for sg in product((1, -1), repeat=3):
        vals_ = {sum(g * v for g, v in zip(sg, p)) for p in t}
        if len(vals_) == 1:
            found = True
    assert found

# hexagon slices: for each of the 4 long diagonals, the plane through (1,1,1)
# perpendicular to it holds 6 grid points besides the centre (regular hexagon),
# alternate corners -> 2 triangles; 4 x 2 = 8
diags = [(1, 1, 1), (1, 1, -1), (1, -1, 1), (-1, 1, 1)]
hex_tris = set()
for n in diags:
    c = sum(n)  # value at the centre (1,1,1)
    plane = [p for p in PTS if sum(a * b for a, b in zip(n, p)) == c and p != (1, 1, 1)]
    assert len(plane) == 6
    assert all(d2(p, (1, 1, 1)) == 2 for p in plane)   # all root 2 from centre
    in_plane = [t for _, t in equilateral(plane) if d2(t[0], t[1]) == 6]
    assert len(in_plane) == 2
    hex_tris |= {frozenset(t) for t in in_plane}
assert len(hex_tris) == 8 and hex_tris == {frozenset(t) for t in tilted}
# example on screen: (0,1,2), (1,2,0), (2,0,1) on the slice x+y+z=3
assert frozenset({(0, 1, 2), (1, 2, 0), (2, 0, 1)}) in hex_tris

# edge-midpoint count: corner with x=1 -> 4 choices; corner with y=1 -> 2; last forced
count = 0
for a, b in product((0, 2), repeat=2):
    A = (1, a, b)
    for c in (0, 2):
        d = 2 - b                     # its z must jump by two
        B = (c, 1, d)
        assert d2(A, B) == 6
        C = (2 - c, 2 - a, 1)         # forced
        assert d2(A, C) == 6 and d2(B, C) == 6
        # and it's the only choice
        opts = [P for P in mids if P[2] == 1 and d2(A, P) == 6 and d2(B, P) == 6]
        assert opts == [C]
        count += 1
assert count == 8

# ---- case checks used in Solution 2 ---------------------------------------
# side^2 = 4 and 12 impossible; side^2 = 2 fits in one little cube; side^2 = 8 only big corners
assert 4 not in by_side and 12 not in by_side
for s, t in tri:
    if s == 2:
        for k in range(3):
            assert max(p[k] for p in t) - min(p[k] for p in t) <= 1
    if s == 8:
        assert all(v in (0, 2) for p in t for v in p)

# a corner with two 1s is impossible for side root 6 (already covered by mids)

# ---- traps ----------------------------------------------------------------
assert 64 == by_side[2]                 # A: only root-2 triangles
assert 72 == 64 + 8                     # B: one large kind left out
assert 88 == 64 + 8 + 8 + 8             # D: one large kind counted twice
assert 96 == 64 + 16 + 16               # E: both large kinds counted twice

# ---- variant: remove the 8 corners of the big cube -------------------------
corners8 = [p for p in PTS if all(v in (0, 2) for v in p)]
assert len(corners8) == 8
rest = [p for p in PTS if p not in corners8]
vt = equilateral(rest)
vby = Counter(s for s, _ in vt)
print("variant", len(vt), dict(vby))
assert len(vt) == 48 and vby == {2: 40, 6: 8}
# each big corner is a corner of exactly one little cube, and lies on 3 of its 8 triangles
for p in corners8:
    assert sum(1 for t in small if p in t) == 3
assert 64 - 8 * 3 == 40 and 40 + 8 == 48
VAR_ANSWER = 48
print("all checks passed")

# ---- screen check for the brief's projection --------------------------------
# oblique projection, z up, y = depth: X = 560 + 210x + 95y, Y = 760 - 210z - 60y
def scr(p):
    x, y, z = p
    return (560 + 210 * x + 95 * y, 760 - 210 * z - 60 * y)

S = {p: scr(p) for p in PTS}
# distinct dots stay apart on screen
for p, q in combinations(PTS, 2):
    (a, b), (c, d) = S[p], S[q]
    assert ((a - c) ** 2 + (b - d) ** 2) ** 0.5 > 60, (p, q)


def seg_dist(P, A, B):
    ax, ay = A; bx, by = B; px, py = P
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5


def on_seg3(p, a, b):
    # p strictly between a and b in 3D
    v = [b[i] - a[i] for i in range(3)]; w = [p[i] - a[i] for i in range(3)]
    cr = (v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0])
    if cr != (0, 0, 0):
        return False
    dot = sum(v[i] * w[i] for i in range(3)); vv = sum(x * x for x in v)
    return 0 < dot < vv

false_hits = []
for s, t in tri:
    for a, b in combinations(t, 2):
        for p in PTS:
            if p in (a, b):
                continue
            if seg_dist(S[p], S[a], S[b]) < 12 and not on_seg3(p, a, b):
                false_hits.append((s, t, p))
DRAWN = [frozenset({(1, 0, 0), (0, 1, 0), (0, 0, 1)}),        # sol1 corner cut at (0,0,0)
         frozenset({(2, 0, 0), (0, 2, 0), (0, 0, 2)}),        # big corner cut at (0,0,0)
         frozenset({(0, 1, 2), (1, 2, 0), (2, 0, 1)}),        # hexagon triangle 1
         frozenset({(0, 2, 1), (2, 1, 0), (1, 0, 2)})]        # hexagon triangle 2
for s, t, p in false_hits:
    assert frozenset(t) not in DRAWN, (t, p)
print("projection: false dot-on-edge hits among all 80 triangles:", len(false_hits))
print("all screen checks passed")
