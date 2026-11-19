"""Verify 2026-11-17-spider-room-path (amc_practice_amc8_geometry_template:c1-483).

A room is 10 m long, 6 m wide and 8 m tall. A spider walks on the floor, walls or
ceiling from floor corner A to the opposite ceiling corner B. d = shortest path.
What is d^2?  Choices: A 200, B 296, C 320, D 360, E 576; correct_index = 1 (B, 296).

Coordinates: x = length (0..10), y = width/depth (0..6), z = height (0..8).
A = (0, 0, 0), B = (10, 6, 8).  Faces: floor z=0, ceiling z=8, front long wall y=0,
back long wall y=6, left end wall x=0, right end wall x=10.
"""
import heapq
import itertools
import math

L, W, H = 10, 6, 8
A = (0.0, 0.0, 0.0)
B = (float(L), float(W), float(H))
CHOICES = [200, 296, 320, 360, 576]
CORRECT_INDEX = 1

# Faces as (axis, value): the face is the set of points with p[axis] == value.
FACES = [(2, 0), (2, H), (1, 0), (1, W), (0, 0), (0, L)]
NAMES = {(2, 0): "floor", (2, H): "ceiling", (1, 0): "front long wall",
         (1, W): "back long wall", (0, 0): "left end wall", (0, L): "right end wall"}
DIMS = (L, W, H)


def on_face(p, f, eps=1e-9):
    return abs(p[f[0]] - f[1]) < eps


def dist(p, q):
    return math.dist(p, q)


# The 12 edges: segments where two non-opposite faces meet.
def edge_param(f, g):
    """Edge shared by faces f and g (different axes): returns a function t -> point."""
    free = ({0, 1, 2} - {f[0], g[0]}).pop()
    def pt(t):
        p = [0.0, 0.0, 0.0]
        p[f[0]] = f[1]
        p[g[0]] = g[1]
        p[free] = t
        return tuple(p)
    return pt, DIMS[free]


def adjacent(f, g):
    return f[0] != g[0]


def scan_min(fun, lo, hi, n=2001):
    """1-D minimum by dense scan + golden refinement (functions here are convex)."""
    best = min(range(n), key=lambda i: fun(lo + (hi - lo) * i / (n - 1)))
    a = lo + (hi - lo) * max(best - 1, 0) / (n - 1)
    b = lo + (hi - lo) * min(best + 1, n - 1) / (n - 1)
    g = (math.sqrt(5) - 1) / 2
    for _ in range(100):
        c, d = b - g * (b - a), a + g * (b - a)
        if fun(c) < fun(d):
            b = d
        else:
            a = c
    t = (a + b) / 2
    return fun(t), t


A_FACES = [f for f in FACES if on_face(A, f)]   # floor, front wall, left end wall
B_FACES = [f for f in FACES if on_face(B, f)]   # ceiling, back wall, right end wall
assert len(A_FACES) == 3 and len(B_FACES) == 3

# --- Every two-face route (A's face, one edge, B's face) -------------------
two_face = {}
for f in A_FACES:
    for g in B_FACES:
        if not adjacent(f, g):
            continue
        pt, length = edge_param(f, g)
        val, t = scan_min(lambda s: dist(A, pt(s)) + dist(pt(s), B), 0, length)
        two_face[(NAMES[f], NAMES[g])] = (val * val, pt(t))
for k, (d2, p) in sorted(two_face.items(), key=lambda kv: kv[1][0]):
    print(f"  {k[0]:>16} -> {k[1]:<16} d^2 = {d2:8.3f}   crosses edge at {tuple(round(c, 4) for c in p)}")
assert len(two_face) == 6
vals = sorted(round(v[0], 6) for v in two_face.values())
assert vals == [296, 296, 320, 320, 360, 360], vals   # three values, each from a mirror-twin pair

# The three unfoldings (Solution 1)
assert 10 ** 2 + (6 + 8) ** 2 == 100 + 196 == 296        # floor + back long wall: 10 by 14
assert (10 + 8) ** 2 + 6 ** 2 == 324 + 36 == 360          # floor + right end wall: 18 by 6
assert (10 + 6) ** 2 + 8 ** 2 == 256 + 64 == 320          # front wall + end wall: 16 by 8
assert abs(two_face[("floor", "back long wall")][0] - 296) < 1e-6
assert abs(two_face[("floor", "right end wall")][0] - 360) < 1e-6
assert abs(two_face[("front long wall", "right end wall")][0] - 320) < 1e-6
assert abs(two_face[("front long wall", "ceiling")][0] - 296) < 1e-6    # mirror twin of floor + back wall
# Where the hook's long-wall route crosses the back bottom edge: x = 10 * 6/14 = 30/7
p = two_face[("floor", "back long wall")][1]
assert abs(p[0] - 30 / 7) < 1e-4 and p[1] == W and p[2] == 0
# Where the end-wall route crosses the right bottom edge: y = 6 * 10/18 = 10/3
p = two_face[("floor", "right end wall")][1]
assert abs(p[1] - 10 / 3) < 1e-4 and p[0] == L and p[2] == 0

# --- Three-face routes (A's face, middle face, B's face): never shorter -------
# (the best ones are degenerate: they touch the middle face only at A or B, so
#  they ARE two-face routes; the mesh Dijkstra below covers every route)
three_best = math.inf
for f in A_FACES:
    for m in FACES:
        if m == f or not adjacent(f, m):
            continue
        for g in B_FACES:
            if g in (f, m) or not adjacent(m, g):
                continue
            p1, l1 = edge_param(f, m)
            p2, l2 = edge_param(m, g)
            def inner(s):
                return scan_min(lambda u: dist(A, p1(s)) + dist(p1(s), p2(u)) + dist(p2(u), B), 0, l2, 201)[0]
            val, _ = scan_min(inner, 0, l1, 201)
            three_best = min(three_best, val * val)
print(f"  best three-face route d^2 = {three_best:.3f}")
assert three_best >= 296 - 1e-6

# --- Brute force over the whole surface: Dijkstra on a fine edge mesh --------
# Nodes: A, B and points every STEP along all 12 edges. Arcs: straight segments
# between any two nodes on a common face (a geodesic is straight inside a face).
STEP = 0.1
nodes = [A, B]
for f, g in itertools.combinations(FACES, 2):
    if adjacent(f, g):
        pt, length = edge_param(f, g)
        n = round(length / STEP)
        nodes += [pt(length * i / n) for i in range(n + 1)]
nodes = list(dict.fromkeys(tuple(round(c, 9) for c in p) for p in nodes))
by_face = {f: [i for i, p in enumerate(nodes) if on_face(p, f)] for f in FACES}
best = [math.inf] * len(nodes)
best[0] = 0.0
heap = [(0.0, 0)]
while heap:
    dd, i = heapq.heappop(heap)
    if dd > best[i]:
        continue
    if i == 1:
        break
    for f in FACES:
        if not on_face(nodes[i], f):
            continue
        for j in by_face[f]:
            nd = dd + dist(nodes[i], nodes[j])
            if nd < best[j] - 1e-12:
                best[j] = nd
                heapq.heappush(heap, (nd, j))
d_mesh = best[1]
print(f"  mesh shortest path d = {d_mesh:.5f}, d^2 = {d_mesh ** 2:.3f} (exact sqrt(296) = {math.sqrt(296):.5f})")
assert abs(d_mesh ** 2 - 296) < 0.05
answer = 296
assert answer == CHOICES[CORRECT_INDEX]

# --- Solution 2: the square trick ------------------------------------------
base = 10 ** 2 + 6 ** 2 + 8 ** 2
assert base == 100 + 36 + 64 == 200
for (a, b, c), want in (((6, 8, 10), 296), ((6, 10, 8), 320), ((8, 10, 6), 360)):
    assert (a + b) ** 2 == a * a + b * b + 2 * a * b     # the square splits into a^2, b^2 and two a-by-b rectangles
    assert (a + b) ** 2 + c ** 2 == base + 2 * a * b == want
assert 6 * 6 == 36 and 8 * 8 == 64 and 6 * 8 == 48 and 14 ** 2 == 196
assert (2 * 6 * 8, 2 * 6 * 10, 2 * 8 * 10) == (96, 120, 160)
assert 200 + 96 == 296
# "Pair the two shortest sides" = smallest extra, for every ordering of the sides
for dims in itertools.permutations((10, 6, 8)):
    s = sorted(dims)
    best_pair = min(itertools.combinations(dims, 2), key=lambda ab: ab[0] * ab[1])
    assert sorted(best_pair) == s[:2]

# --- Traps -----------------------------------------------------------------
assert 10 ** 2 + 6 ** 2 + 8 ** 2 == 200                     # A: straight through the air
assert abs(dist(A, B) ** 2 - 200) < 1e-9                    # (the space diagonal)
assert 200 < 296                                            # flying is shorter, but not allowed
assert (6 + 10) ** 2 + 8 ** 2 == 320                        # C: pair 6 and 10 (front wall + end wall)
assert (8 + 10) ** 2 + 6 ** 2 == 360                        # D: pair 8 and 10 (floor + end wall)
assert 10 + 6 + 8 == 24 and 24 * 24 == 576                  # E: walk along the edges, 24 m
edge_walk = dist(A, (L, 0, 0)) + dist((L, 0, 0), (L, W, 0)) + dist((L, W, 0), B)
assert edge_walk == 24 and edge_walk ** 2 == 576 > 296

# --- Variant: tall box 3 long, 2 wide, 12 tall; ask for d -------------------
VL, VW, VH = 3, 2, 12
opts = {"pair 3+2, 12 alone": (3 + 2) ** 2 + 12 ** 2,
        "pair 2+12, 3 alone": (2 + 12) ** 2 + 3 ** 2,
        "pair 3+12, 2 alone": (3 + 12) ** 2 + 2 ** 2}
assert opts == {"pair 3+2, 12 alone": 169, "pair 2+12, 3 alone": 205, "pair 3+12, 2 alone": 229}
assert 5 ** 2 == 25 and 12 ** 2 == 144 and 25 + 144 == 169 and 13 * 13 == 169
# brute force the variant with the same two-face scan
VA, VB = (0.0, 0.0, 0.0), (float(VL), float(VW), float(VH))
vfaces = [(2, 0), (2, VH), (1, 0), (1, VW), (0, 0), (0, VL)]
vdims = (VL, VW, VH)
vbest, vroute = math.inf, None
for f in [f for f in vfaces if abs(VA[f[0]] - f[1]) < 1e-9]:
    for g in [g for g in vfaces if abs(VB[g[0]] - g[1]) < 1e-9]:
        if f[0] == g[0]:
            continue
        free = ({0, 1, 2} - {f[0], g[0]}).pop()
        def vpt(t, f=f, g=g, free=free):
            p = [0.0, 0.0, 0.0]; p[f[0]] = f[1]; p[g[0]] = g[1]; p[free] = t
            return tuple(p)
        val, _ = scan_min(lambda s: dist(VA, vpt(s)) + dist(vpt(s), VB), 0, vdims[free])
        if val < vbest:
            vbest, vroute = val, (f, g)
assert abs(vbest - 13) < 1e-6, vbest
# the best route uses two side walls (axes 0 and 1), not the floor or ceiling (axis 2)
assert vroute[0][0] != 2 and vroute[1][0] != 2, vroute
assert abs(dist(VA, VB) ** 2 - 157) < 1e-9   # flying would be sqrt(157), not a whole number

print("verify: all checks pass. d^2 = 296 (choice B); variant d = 13 cm")
