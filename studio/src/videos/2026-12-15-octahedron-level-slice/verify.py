"""Verify amc_practice_amc10_geometry_template:c5-111.
Regular octahedron, edge 6. A plane parallel to two opposite faces is twice as far from one as from the other.
Cross-section area = 13*sqrt(3) (choice D, correct_index 3).

Model: the octahedron |x|+|y|+|z| <= a with a = 3*sqrt(2) (edge a*sqrt(2) = 6). Opposite faces x+y+z = a and x+y+z = -a.
A plane x+y+z = k is parallel to both; its distances to them are (a-k)/sqrt3 and (a+k)/sqrt3.
Checks: the cross-section polygon by brute force (edge/plane intersections, shoelace area), its side lengths 4,2,4,2,4,2
and 120-degree angles, the face-by-face similar triangles in the 'rest it on a face' picture, the big triangle minus
three corners, the side-2 tile count (5 + 5 + 3), the other extension (10 minus corners of 4), every wrong choice,
'every level slice is at least as big as a face', and the variant (edge 8, ratio 3:1 -> 22*sqrt(3)).
"""
import itertools, math

R2, R3 = math.sqrt(2), math.sqrt(3)
CHOICES = [4 * R3, 6 * R3, 9 * R3, 13 * R3, 27 * R3 / 2]
CORRECT = 3


def sub(p, q): return tuple(x - y for x, y in zip(p, q))
def dot(p, q): return sum(x * y for x, y in zip(p, q))
def cross(p, q): return (p[1]*q[2]-p[2]*q[1], p[2]*q[0]-p[0]*q[2], p[0]*q[1]-p[1]*q[0])
def norm(p): return math.sqrt(dot(p, p))
def close(x, y, eps=1e-9): return abs(x - y) < eps
def tri(s): return R3 / 4 * s * s  # equilateral triangle area


def octa(edge):
    a = edge / R2
    V = [(a, 0, 0), (-a, 0, 0), (0, a, 0), (0, -a, 0), (0, 0, a), (0, 0, -a)]
    E = [(p, q) for p, q in itertools.combinations(V, 2) if close(norm(sub(p, q)), edge)]
    assert len(E) == 12
    return a, V, E


def section(edge, k):
    """Polygon where x+y+z = k meets the octahedron, in order, plus its area."""
    a, V, E = octa(edge)
    n = (1, 1, 1)
    pts = []
    for p, q in E:
        sp, sq = dot(n, p) - k, dot(n, q) - k
        if sp * sq < 0:
            t = sp / (sp - sq)
            pts.append(tuple(p[i] + t * (q[i] - p[i]) for i in range(3)))
        for v, s in ((p, sp), (q, sq)):
            if abs(s) < 1e-12 and all(norm(sub(v, w)) > 1e-9 for w in pts):
                pts.append(v)
    c = tuple(sum(p[i] for p in pts) / len(pts) for i in range(3))
    u = sub(pts[0], c); u = tuple(x / norm(u) for x in u)
    w = cross(tuple(x / R3 for x in n), u)
    pts.sort(key=lambda p: math.atan2(dot(sub(p, c), w), dot(sub(p, c), u)))
    P2 = [(dot(sub(p, c), u), dot(sub(p, c), w)) for p in pts]
    area = abs(sum(P2[i][0]*P2[i-1][1] - P2[i-1][0]*P2[i][1] for i in range(len(P2)))) / 2
    return pts, P2, area


# ---- the question ----
EDGE = 6
a, V, E = octa(EDGE)
# distance between the two opposite faces = edge * sqrt(6)/3 = 2*sqrt6
H = 2 * a / R3
assert close(H, 2 * math.sqrt(6))
# "twice as far from one as from the other": (a+k) = 2 (a-k)  ->  k = a/3 (one third of the way from the near face)
k = a / 3
d_near, d_far = (a - k) / R3, (a + k) / R3
assert close(d_far, 2 * d_near) and close(d_near, H / 3)
pts, P2, area = section(EDGE, k)
assert len(pts) == 6
sides = [norm(sub(pts[i], pts[i - 1])) for i in range(6)]
s_sorted = sorted(round(s, 9) for s in sides)
assert s_sorted == [2, 2, 2, 4, 4, 4], sides
assert all(not close(sides[i], sides[i - 1]) for i in range(6)), "sides alternate 4, 2"
for i in range(6):  # every interior angle is 120 degrees
    p, q, r = P2[i - 1], P2[i], P2[(i + 1) % 6]
    v1, v2 = (p[0]-q[0], p[1]-q[1]), (r[0]-q[0], r[1]-q[1])
    ang = math.degrees(math.acos((v1[0]*v2[0]+v1[1]*v2[1]) / math.hypot(*v1) / math.hypot(*v2)))
    assert close(ang, 120, 1e-7), ang
assert close(area, 13 * R3)
best = min(range(5), key=lambda i: abs(CHOICES[i] - area))
assert best == CORRECT and close(CHOICES[best], area)
# by symmetry the other choice of near face (k = -a/3) gives the same area
assert close(section(EDGE, -k)[2], area)
print("cross-section: hexagon, sides", [round(s, 6) for s in sides], "area", area, "= 13*sqrt3 -> choice D")

# ---- Solution 1 in the 'rest it on a face' picture ----
# Bottom face at height 0, top face at height Hh = 2*sqrt6, turned 180 degrees. Face circumradius = 6/sqrt3 = 2*sqrt3.
Rf = EDGE / R3
def pol(r, deg, z): return (r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)), z)
B = {d: pol(Rf, d, 0) for d in (90, 210, 330)}
T = {d: pol(Rf, d, H) for d in (30, 150, 270)}
allv = list(B.values()) + list(T.values())
edges = [(p, q) for p, q in itertools.combinations(allv, 2) if close(norm(sub(p, q)), EDGE)]
assert len(edges) == 12, "B/T picture is a regular octahedron, edge 6"
# hanging faces (edge on the top, tip at the bottom) and standing faces (edge on the bottom, tip at the top)
hanging = [(T[30], T[150], B[90]), (T[150], T[270], B[210]), (T[270], T[30], B[330])]
standing = [(B[90], B[210], T[150]), (B[210], B[330], T[270]), (B[330], B[90], T[30])]
for f in hanging + standing:
    assert all(close(norm(sub(f[i], f[j])), EDGE) for i, j in ((0, 1), (1, 2), (0, 2)))
zc = H * 2 / 3  # one third of the way DOWN from the top
def cut(f):
    """the level segment at height zc on face f: endpoints on the two slanted edges from the tip"""
    tip, e1, e2 = f[2], f[0], f[1]
    def at(p, q):
        t = (zc - p[2]) / (q[2] - p[2]); return tuple(p[i] + t * (q[i] - p[i]) for i in range(3))
    return at(tip, e1), at(tip, e2)
for f in hanging:  # tip at the bottom: the cut is 2/3 of the way up from the tip -> 2/3 * 6 = 4
    p, q = cut(f)
    assert close(norm(sub(p, q)), 4) and close(abs(f[2][2] - zc) / H, 2 / 3)
    assert close(abs(dot(sub(p, q), sub(f[0], f[1]))), 4 * 6), "parallel to the top edge"
for f in standing:  # tip at the top: the cut is 1/3 of the way down from the tip -> 1/3 * 6 = 2
    p, q = cut(f)
    assert close(norm(sub(p, q)), 2) and close(abs(f[2][2] - zc) / H, 1 / 3)
    assert close(abs(dot(sub(p, q), sub(f[0], f[1]))), 2 * 6), "parallel to the bottom edge"
# top and bottom triangles point opposite ways but their edges run in the same 3 directions
dirs_top = {round(math.degrees(math.atan2(q[1]-p[1], q[0]-p[0])), 6) % 180 for p, q in itertools.combinations(T.values(), 2)}
dirs_bot = {round(math.degrees(math.atan2(q[1]-p[1], q[0]-p[0])), 6) % 180 for p, q in itertools.combinations(B.values(), 2)}
assert dirs_top == dirs_bot and len(dirs_top) == 3, (dirs_top, dirs_bot)

# big triangle minus three corners: stretch the three 4-sides -> side 2+4+2 = 8, corners side 2
big, corner = tri(8), tri(2)
assert close(big, 16 * R3) and close(corner, R3) and close(big - 3 * corner, 13 * R3)
# the other way round: stretch the 2-sides -> side 4+2+4 = 10, corners side 4
assert close(tri(10) - 3 * tri(4), 13 * R3)

# ---- Solution 2: tiles of side 2 (area sqrt3 each), counted row by row ----
def tiles(n, cut):
    """Big equilateral triangle of side n tiles (tile = side-2 triangle), corner triangles of `cut` tiles removed.
    Every small up/down triangle is kept iff its centroid has all barycentric coordinates < 1 - cut/n
    (barycentric coordinate i > 1 - cut/n  <=>  the point lies in the corner triangle at vertex i). Returns tiles per row."""
    h = R3 / 2
    V3 = [(0, 0), (n, 0), (n / 2, n * h)]
    def bary(p):
        (x1, y1), (x2, y2), (x3, y3) = V3
        det = (y2 - y3) * (x1 - x3) + (x3 - x2) * (y1 - y3)
        l1 = ((y2 - y3) * (p[0] - x3) + (x3 - x2) * (p[1] - y3)) / det
        l2 = ((y3 - y1) * (p[0] - x3) + (x1 - x3) * (p[1] - y3)) / det
        return l1, l2, 1 - l1 - l2
    rows = []
    for r in range(n):
        cents = [(r / 2 + j + 0.5, r * h + h / 3) for j in range(n - r)]           # up tiles
        cents += [(r / 2 + j + 1, r * h + 2 * h / 3) for j in range(n - r - 1)]   # down tiles
        rows.append(sum(1 for c in cents if all(l < 1 - cut / n for l in bary(c))))
    return rows
rows = tiles(4, 1)
assert rows == [5, 5, 3, 0], rows
assert sum(rows) == 13 and close(13 * tri(2), 13 * R3)
assert tiles(4, 0) == [7, 5, 3, 1] and sum(tiles(4, 0)) == 16
# brute-force the tile count by area too: hexagon area / tile area
assert close(area / tri(2), 13)
print("solution 1: 16*sqrt3 - 3*sqrt3 = 13*sqrt3; solution 2: tiles per row", rows[:3], "= 13 tiles of sqrt3")

# ---- every level slice: sides 6(1-t), 6t; area 9*sqrt3*(1 + 2t - 2t^2) >= face area ----
for i in range(0, 61):
    t = i / 60
    kk = a - 2 * a * t  # t = fraction of the way from the face x+y+z=a
    _, _, A = section(EDGE, kk) if 0 < i < 60 else (None, None, tri(6))
    assert close(A, tri(6 + 6 * t) - 3 * tri(6 * t), 1e-7) or i in (0, 60)
    assert close(A, 9 * R3 * (1 + 2 * t - 2 * t * t), 1e-7)
    assert A >= 9 * R3 - 1e-9
assert close(section(EDGE, 0)[2], 27 * R3 / 2)
print("every level slice is at least the face area 9*sqrt3; the halfway slice is 27*sqrt3/2")

# ---- wrong choices ----
assert close(CHOICES[0], tri(8) - 3 * tri(4))        # A: corners of side 4 cut from the side-8 triangle
assert close(CHOICES[1], 6 * tri(2))                 # B: regular hexagon, every side 2
assert close(CHOICES[2], tri(6))                     # C: one face (the slice AT a face)
assert close(CHOICES[4], 6 * tri(3))                 # E: the halfway slice, regular hexagon side 3
_, _, Amid = section(EDGE, 0); assert close(Amid, CHOICES[4])
assert CHOICES[0] < 9 * R3 and CHOICES[1] < 9 * R3   # A and B are smaller than a face: impossible for a slice in between
assert 9 * R3 < 13 * R3 < 27 * R3 / 2
print("traps: A =", CHOICES[0], "B =", CHOICES[1], "C =", CHOICES[2], "E =", CHOICES[4])

# ---- variant: edge 8, plane three times as far from one face as from the other ----
E8 = 8
a8, _, _ = octa(E8)
k8 = a8 / 2  # (a+k) = 3(a-k) -> k = a/2 -> one quarter of the way from the near face
assert close((a8 + k8), 3 * (a8 - k8))
assert close((a8 - k8) / (2 * a8), 1 / 4)
pts8, _, area8 = section(E8, k8)
s8 = sorted(round(norm(sub(pts8[i], pts8[i - 1])), 9) for i in range(6))
assert s8 == [2, 2, 2, 6, 6, 6], s8
assert close(3 / 4 * 8, 6) and close(1 / 4 * 8, 2)
assert close(tri(2 + 6 + 2), 25 * R3) and close(tri(2), R3)
assert close(area8, 22 * R3) and close(tri(10) - 3 * tri(2), 22 * R3)
assert close(area8 / tri(2), 22) and tiles(5, 1) == [7, 7, 5, 3, 0]  # 25 - 3 = 22 tiles
assert close(area8, 16 * R3 * (1 + 2 * 0.25 - 2 * 0.25 ** 2))
print("variant: sides 6,2 -> 25*sqrt3 - 3*sqrt3 = 22*sqrt3 =", area8)
print("all checks passed")
