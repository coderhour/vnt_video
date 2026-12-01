"""Verify c5-075: cube edge 6, plane perpendicular to diagonal AG at P with AP:PG = 4:5.
Cross-section area = 26*sqrt(3) (choice C). Also checks the traps, the shadow method,
the "middle slice is biggest" claim, and the variant (edge 4, AP:PG = 5:7 -> 11*sqrt(3))."""
import itertools, math
from fractions import Fraction as F

R3 = math.sqrt(3)

def section_area(e, k):
    """Exact-ish brute force: intersect plane x+y+z=k with the cube [0,e]^3 edge by edge,
    order the points by angle in the plane and use the 3D shoelace (cross-product) area."""
    V = list(itertools.product([0, e], repeat=3))
    pts = set()
    for a, b in itertools.combinations(V, 2):
        if sum(x != y for x, y in zip(a, b)) != 1:
            continue  # not an edge
        sa, sb = sum(a), sum(b)
        if (sa - k) * (sb - k) > 0 or sa == sb:
            if sa == k == sb:
                pts.add(tuple(map(float, a))); pts.add(tuple(map(float, b)))
            continue
        t = (k - sa) / (sb - sa)
        pts.add(tuple(round(a[i] + t * (b[i] - a[i]), 12) for i in range(3)))
    pts = list(pts)
    c = [sum(p[i] for p in pts) / len(pts) for i in range(3)]
    u = (1 / math.sqrt(2), -1 / math.sqrt(2), 0)
    w = (1 / math.sqrt(6), 1 / math.sqrt(6), -2 / math.sqrt(6))
    def uv(p):
        d = [p[i] - c[i] for i in range(3)]
        return (sum(d[i] * u[i] for i in range(3)), sum(d[i] * w[i] for i in range(3)))
    q = sorted((uv(p) for p in pts), key=lambda s: math.atan2(s[1], s[0]))
    A = 0.0
    for i in range(len(q)):
        x1, y1 = q[i]; x2, y2 = q[(i + 1) % len(q)]
        A += x1 * y2 - x2 * y1
    return abs(A) / 2, len(q)

def formula(e, k):
    """Big corner triangle minus the corners sticking out (valid for 0 <= k <= 1.5e)."""
    big = R3 / 4 * 2 * k * k                      # side k*sqrt2
    corner = R3 / 4 * 2 * max(0, k - e) ** 2      # side (k-e)*sqrt2
    return big - 3 * corner

def shadow(e, k, n=600):
    """Floor shadow: (x,y) in [0,e]^2 with 0 <= k-x-y <= e, counted on a fine midpoint grid."""
    h = e / n; cnt = 0
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * h, (j + .5) * h
            if 0 <= k - x - y <= e:
                cnt += 1
    return cnt * h * h

# --- the question ---
e = 6
G = (6, 6, 6)
k = F(4, 9) * sum(G)          # P = 4/9 of the way; x+y+z grows 0 -> 18 along AG
assert k == 8
P = tuple(F(4, 9) * g for g in G)
assert P == (F(8, 3),) * 3 and sum(P) == 8
# plane x+y+z=8 is perpendicular to AG: any two points on it differ by a vector orthogonal to (1,1,1)
assert (8 - 0) * 1 + (0 - 8) * 1 + 0 == 0

A, nv = section_area(e, 8)
assert nv == 6, nv                         # a hexagon
assert abs(A - 26 * R3) < 1e-9, A / R3
choices = [20, 24, 26, 27, 32]
assert choices.index(26) == 2               # correct_index 2 -> choice C

# Solution 1 numbers
assert abs(R3 / 4 * (8 * math.sqrt(2)) ** 2 - 32 * R3) < 1e-9   # big triangle side 8 root 2
assert abs(R3 / 4 * (2 * math.sqrt(2)) ** 2 - 2 * R3) < 1e-9    # each corner side 2 root 2
assert abs(formula(6, 8) - 26 * R3) < 1e-9
# corners can't overlap: two coordinates > 6 would need sum > 12 > 8
assert 6 + 6 > 8
# hexagon sides alternate 2 root 2 (corner cuts) and 4 root 2 (= 8r2 - 2*2r2)
assert 8 - 2 * 2 == 4

# Solution 2: shadow on the floor = 36 - 2 - 8 = 26, times root 3
assert 36 - F(2 * 2, 2) - F(4 * 4, 2) == 26
assert abs(shadow(6, 8) - 26) < 0.05
# stretch factor: big triangle true area 32 root3, its shadow is legs-8 right triangle = 32
assert abs((32 * R3) / (8 * 8 / 2) - R3) < 1e-12
# the stretch is the same for every shape on the plane (normal (1,1,1)/root3 vs floor normal (0,0,1))
cos_tilt = (1 * 0 + 1 * 0 + 1 * 1) / (math.sqrt(3) * 1)
assert abs(1 / cos_tilt - R3) < 1e-12

# --- traps ---
assert abs(section_area(6, 9)[0] - 27 * R3) < 1e-9   # 27 root3 = middle slice (P = midpoint)
# middle slice is the biggest slice of all (k = 9 maximises the area), so 32 root3 is impossible
best = max((section_area(6, kk / 100)[0], kk / 100) for kk in range(1, 1800))
assert abs(best[1] - 9) < 1e-9 and abs(best[0] - 27 * R3) < 1e-9
assert 32 > 27
# 20 root3: using root3/2 (not /4) for each little corner -> 32 - 3*4 = 20
assert 32 - 3 * (R3 / 2 * 8) / R3 == 20
# 24 root3: in the shadow, cutting the small corner as a full 2x2 square -> 36 - 4 - 8 = 24
assert 36 - 2 * 2 - F(4 * 4, 2) == 24
# reversed ratio (5:4) gives the same slice area by symmetry
assert abs(section_area(6, 10)[0] - 26 * R3) < 1e-9
# k = 6: plane through three corners, a triangle with no cut-offs
assert section_area(6, 6)[1] == 3

# --- variant: edge 4, AP:PG = 5:7 ---
ev = 4
kv = F(5, 12) * 3 * ev
assert kv == 5
Av, nvv = section_area(ev, 5)
assert nvv == 6
assert abs(Av - 11 * R3) < 1e-9
assert abs(R3 / 4 * (5 * math.sqrt(2)) ** 2 - F(25, 2) * R3) < 1e-9   # 12.5 root3
assert abs(R3 / 4 * (math.sqrt(2)) ** 2 - R3 / 2) < 1e-9              # each corner root3/2
assert F(25, 2) - 3 * F(1, 2) == 11
assert 16 - F(1, 2) - F(9, 2) == 11                                    # shadow: 16 - 1/2 - 9/2
assert abs(shadow(4, 5) - 11) < 0.05
print("all checks pass: answer 26 root 3 (C); variant 11 root 3")
