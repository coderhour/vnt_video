"""Checks for 2026-12-15-tetrahedra-in-27-dots (amc_practice_amc10_geometry_template:c2-031).
27 points (x,y,z), each coordinate 0, 1 or 2. How many regular tetrahedra have all four vertices among them?
Choices 2, 16, 18, 20, 24; bank correct_index 2 -> 18."""
from itertools import combinations, product, permutations

def d2(a, b):
    return sum((x - y) ** 2 for x, y in zip(a, b))

def grid(xs, ys, zs):
    return list(product(xs, ys, zs))

def regular_tetrahedra(points):
    out = []
    for q in combinations(points, 4):
        ds = {d2(a, b) for a, b in combinations(q, 2)}
        if len(ds) == 1:
            out.append((ds.pop(), frozenset(q)))
    return out

P = grid(range(3), range(3), range(3))
assert len(P) == 27
T = regular_tetrahedra(P)
by_len = {}
for s2, q in T:
    by_len[s2] = by_len.get(s2, 0) + 1
assert by_len == {2: 16, 8: 2}, by_len
ANSWER = len(T)
assert ANSWER == 18
choices = [2, 16, 18, 20, 24]
assert choices.index(ANSWER) == 2  # bank correct_index

# ---- Solution 1: alternate corners of a cube ----
def cube_corners(o, k):
    return [(o[0] + k * a, o[1] + k * b, o[2] + k * c) for a, b, c in product((0, 1), repeat=3)]

def alt_sets(o, k):
    cs = cube_corners(o, k)
    even = frozenset(c for c in cs if ((c[0] - o[0]) // k + (c[1] - o[1]) // k + (c[2] - o[2]) // k) % 2 == 0)
    odd = frozenset(cs) - even
    return even, odd

cubes = [((x, y, z), 1) for x, y, z in product(range(2), repeat=3)] + [((0, 0, 0), 2)]
assert len(cubes) == 9  # 8 small + 1 big
from_cubes = set()
for o, k in cubes:
    e, od = alt_sets(o, k)
    for s in (e, od):
        assert len({d2(a, b) for a, b in combinations(s, 2)}) == 1  # all six edges equal (face diagonals)
        # the six edges are the six face diagonals: each edge lies on a different face of the cube
        faces = set()
        for a, b in combinations(sorted(s), 2):
            same = [i for i in range(3) if a[i] == b[i]]
            assert len(same) == 1
            faces.add((same[0], a[same[0]]))
        assert len(faces) == 6
        from_cubes.add(s)
assert len(from_cubes) == 18 and from_cubes == {q for _, q in T}
# 8 small cubes x 2 = 16, big cube x 2 = 2
assert 8 * 2 + 1 * 2 == 18

# no tilted cube fits: every cube (8 marked points) is axis-aligned
def all_cubes(points):
    S = set(points); found = set()
    vecs = [v for v in product(range(-2, 3), repeat=3) if v != (0, 0, 0)]
    for A in points:
        for u, v, w in combinations(vecs, 3):
            L = d2(u, (0, 0, 0))
            if d2(v, (0, 0, 0)) != L or d2(w, (0, 0, 0)) != L: continue
            if sum(a*b for a, b in zip(u, v)) or sum(a*b for a, b in zip(u, w)) or sum(a*b for a, b in zip(v, w)): continue
            cs = frozenset(tuple(A[i] + a*u[i] + b*v[i] + c*w[i] for i in range(3)) for a, b, c in product((0, 1), repeat=3))
            if cs <= S: found.add(cs)
    return found
C = all_cubes(P)
assert len(C) == 9
# ---- Solution 2: check every edge length ----
sq = sorted({d2(a, b) for a, b in combinations(P, 2)})
assert sq == [1, 2, 3, 4, 5, 6, 8, 9, 12], sq
# each is a sum of three numbers from {0,1,4}
assert sq == sorted({a + b + c for a, b, c in product((0, 1, 4), repeat=3)} - {0})
# colour = parity of x+y+z; distance squared is odd exactly when colours differ
color = lambda p: sum(p) % 2
for a, b in combinations(P, 2):
    assert (d2(a, b) % 2 == 1) == (color(a) != color(b))
# a^2 has the same parity as a
assert all((a * a) % 2 == a % 2 for a in range(3))
# among any 3 points two share a colour -> some edge is even, so an equilateral triangle has even side^2
for tri in combinations(P, 3):
    ds = {d2(a, b) for a, b in combinations(tri, 2)}
    if len(ds) == 1:
        assert ds.pop() % 2 == 0
even_left = [s for s in sq if s % 2 == 0]
assert even_left == [2, 4, 6, 8, 12]
# split of each even value into squares of coordinate changes
splits = {s: sorted({tuple(sorted(t)) for t in product((0, 1, 2), repeat=3) if sum(x*x for x in t) == s}) for s in even_left}
assert splits == {2: [(0, 1, 1)], 4: [(0, 0, 2)], 6: [(1, 1, 2)], 8: [(0, 2, 2)], 12: [(2, 2, 2)]}, splits
# 4: two different points, each two steps from A along a grid line, are never two apart (8 or 16 apart)
axis2 = [v for v in product((-2, 0, 2), repeat=3) if sorted(map(abs, v)) == [0, 0, 2]]
for u, v in combinations(axis2, 2):
    assert d2(u, v) in (8, 16)
# 6 and 12: every coordinate changes along every edge -> 4 different x-values needed, only 3 exist
for s in (6, 12):
    assert all(0 not in t for t in splits[s])
assert len({0, 1, 2}) == 3 < 4
# no equilateral triangles of side^2 4 or 12; triangles of side^2 6 exist (so the tetrahedron step is needed)
tri_count = {}
for tri in combinations(P, 3):
    ds = {d2(a, b) for a, b in combinations(tri, 2)}
    if len(ds) == 1:
        s = ds.pop(); tri_count[s] = tri_count.get(s, 0) + 1
assert 4 not in tri_count and 12 not in tri_count and tri_count.get(6, 0) > 0, tri_count
# edge^2 = 2: coordinates change by 0 or 1, so each coordinate uses two neighbouring values -> one small cube
for s2, q in T:
    if s2 == 2:
        for i in range(3):
            vals = {p[i] for p in q}
            assert len(vals) == 2 and max(vals) - min(vals) == 1
        o = tuple(min(p[i] for p in q) for i in range(3))
        assert q in alt_sets(o, 1)
        assert len({color(p) for p in q}) == 1  # all four the same colour
    else:
        assert all(set(p) <= {0, 2} for p in q)  # big cube corners
# edge^2 = 8: every coordinate changes by 0 or 2. A 1 can't change by 2 (1 +- 2 is off the grid), so a corner
# with a 1 in some coordinate forces all four corners to share it -> one flat plane, no tetrahedron.
assert all(v + d not in range(3) for v in (1,) for d in (-2, 2))
for q in combinations(P, 4):
    if {d2(a, b) for a, b in combinations(q, 2)} == {8}:
        for i in range(3):
            if any(p[i] == 1 for p in q):
                assert all(p[i] == 1 for p in q)  # flat: all in the plane coordinate i = 1
# any 4 points that share a coordinate value lie in one plane, so they are never a tetrahedron
for s2, q in T:
    assert all(len({p[i] for p in q}) > 1 for i in range(3))
# a small cube has 4 corners of each colour; same-colour corners are root-two apart
for o, k in cubes[:8]:
    cs = cube_corners(o, 1)
    for c in (0, 1):
        g = [p for p in cs if color(p) == c]
        assert len(g) == 4 and {d2(a, b) for a, b in combinations(g, 2)} == {2}
# big cube: all eight corners have even x+y+z (colour does not split them); halving maps it to the small cube
assert {color(p) for p in cube_corners((0, 0, 0), 2)} == {0}

# ---- Traps ----
assert sum(1 for s, _ in T if s == 8) == 2      # A: big only
assert sum(1 for s, _ in T if s == 2) == 16     # B: small only
assert 20 - ANSWER == 2                         # D: two extra that do not exist
# E: 24 = 16 + 8 -- one big tetrahedron per corner of the big cube (each really counted 4 times)
big_corner_starts = []
for c in cube_corners((0, 0, 0), 2):
    q = frozenset([c] + [p for p in cube_corners((0, 0, 0), 2) if d2(p, c) == 8])
    assert len(q) == 4
    big_corner_starts.append(q)
assert len(big_corner_starts) == 8 and len(set(big_corner_starts)) == 2
assert 16 + 8 == 24 and 8 // 4 == 2

# ---- Variant: remove the centre point (1,1,1) ----
center = (1, 1, 1)
P2 = [p for p in P if p != center]
TV = regular_tetrahedra(P2)
VAR = len(TV)
assert VAR == 10, VAR
for o, k in cubes[:8]:
    assert center in cube_corners(o, 1)  # centre is a corner of every small cube
    e, od = alt_sets(o, 1)
    assert (center in e) != (center in od)  # exactly one of its two tetrahedra uses it
assert all(center not in q for s, q in T if s == 8)
assert 16 - 8 + 2 == 10

# ---- Figure: oblique projection X = 560 + 210x + 95y, Y = 760 - 210z - 60y ----
import math
proj = lambda p: (560 + 210 * p[0] + 95 * p[1], 760 - 210 * p[2] - 60 * p[1])
pts = [proj(p) for p in P]
mind = min(math.dist(a, b) for a, b in combinations(pts, 2))
assert mind > 60, mind
def seg_dist(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    t = max(0, min(1, ((px-ax)*(bx-ax)+(py-ay)*(by-ay)) / ((bx-ax)**2+(by-ay)**2)))
    return math.dist(p, (ax + t*(bx-ax), ay + t*(by-ay)))
# every drawn tetrahedron edge: no marked dot sits on (or within 12 px of) it on screen, except a dot that is
# really on the edge in 3D (the big tetrahedra's edges pass through face centres)
for s2, q in T:
    for a, b in combinations(q, 2):
        for p in P:
            if p in (a, b): continue
            on3d = 4 * d2(a, p) == d2(a, b) == 4 * d2(p, b)
            if not on3d:
                assert seg_dist(proj(p), proj(a), proj(b)) > 12, (a, b, p)
# big tetrahedra: each edge passes through exactly one marked point (a face centre) - true in 3D, so it shows
for s in alt_sets((0, 0, 0), 2):
    for a, b in combinations(s, 2):
        mid = tuple((a[i] + b[i]) // 2 for i in range(3))
        assert mid in P and sum(1 for i in range(3) if mid[i] == 1) == 2
print("projected bounds x", min(p[0] for p in pts), max(p[0] for p in pts), "y", min(p[1] for p in pts), max(p[1] for p in pts))
print("all checks pass: answer", ANSWER, "variant", VAR, "triangles by side^2", tri_count)
