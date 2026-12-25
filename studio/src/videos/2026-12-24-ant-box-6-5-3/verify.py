"""Ant on the outside of a 6 x 5 x 3 box, corner A to opposite corner B: shortest path 10 (B)."""
import heapq, itertools, math


def unfoldings(a, b, c):
    """Each 2-face route: pair two sides side by side (sum), the third side is the shared edge."""
    out = {}
    for x, y in itertools.combinations((a, b, c), 2):
        z = a + b + c - x - y
        out[(x, y)] = (x + y, z, math.hypot(x + y, z))
    return out


def box_geodesic(dims, step=0.25):
    """Brute force: points along all 12 edges (spacing `step`), straight segments between any two points on a
    common face (exact inside a flat face), Dijkstra corner (0,0,0) -> (L,W,H). Upper bound on the true geodesic."""
    L, W, H = dims
    pts = set()
    for corner in itertools.product((0, L), (0, W), (0, H)):
        pts.add(corner)
    for axis in range(3):
        n = round(dims[axis] / step)
        others = [i for i in range(3) if i != axis]
        for u in (0, dims[others[0]]):
            for v in (0, dims[others[1]]):
                for k in range(n + 1):
                    p = [0, 0, 0]
                    p[axis] = k * step
                    p[others[0]] = u
                    p[others[1]] = v
                    pts.add(tuple(p))
    pts = list(pts)
    faces = {}
    for i, p in enumerate(pts):
        for ax in range(3):
            for val in (0, dims[ax]):
                if abs(p[ax] - val) < 1e-9:
                    faces.setdefault((ax, val), []).append(i)
    adj = {i: [] for i in range(len(pts))}
    for members in faces.values():
        for i, j in itertools.combinations(members, 2):
            d = math.dist(pts[i], pts[j])
            adj[i].append((j, d))
            adj[j].append((i, d))
    s, t = pts.index((0, 0, 0)), pts.index(tuple(dims))
    dist = {s: 0.0}
    pq = [(0.0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == t:
            return d
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            nd = d + w
            if nd < dist.get(v, 1e18):
                dist[v] = nd
                heapq.heappush(pq, (nd, v))


def rulers(L, H, D, l, h, d):
    """Every A-to-B reading when a drawn labelled length / sum / face diagonal is used as a ruler."""
    n = lambda *v: math.hypot(sum(x[0] for x in v), sum(x[1] for x in v))
    e = lambda *v: sum(math.hypot(*x) for x in v)
    ab = n(L, H, D)
    R = [(e(L), l), (e(H), h), (e(D), d), (e(L, H), l + h), (e(L, D), l + d), (e(H, D), h + d), (e(L, H, D), l + h + d),
         (n(L, H), math.hypot(l, h)), (n(L, D), math.hypot(l, d)), (n(H, D), math.hypot(h, d))]
    return [ab / px * u for px, u in R]


def off_scale(ans, near, *a):
    for est in rulers(*a):
        assert abs(est - ans) > 1 and min(near, key=lambda c: abs(c - est)) != ans, est


CH = [9, 10, 11, 12, 14]; IDX = 1
U = unfoldings(3, 5, 6)
assert min(U.values(), key=lambda r: r[2]) == (8, 6, 10.0) and CH[IDX] == 10
assert 10 - 1e-9 <= box_geodesic((6, 5, 3)) < 10.05      # brute force over the whole surface
assert 0 < 6 * 3 / 8 < 6                                 # the line crosses the shared 6 edge, 2.25 from the left
# solution 1
assert 3 + 5 == 8 and 8**2 == 64 and 6**2 == 36 and 64 + 36 == 100 == 10 * 10
assert U[(3, 6)][:2] == (9, 5) and 81 + 25 == 106 == 9**2 + 5**2
assert U[(5, 6)][:2] == (11, 3) and 11**2 + 3**2 == 130 and min(100, 106, 130) == 100
# solution 2
assert 3**2 + 5**2 + 6**2 == 70 and 2 * 15 == 30 and 70 + 30 == 100 and 2 * 3 * 6 == 36 and 2 * 5 * 6 == 60
assert all(round(p**2 + z**2) == 70 + 2 * x * y for (x, y), (p, z, _) in U.items())
assert 8 * 8 == 3 * 3 + 5 * 5 + 2 * 3 * 5
# traps
assert 6 + 5 + 3 == CH[4] == 14 and 6 + 5 == CH[2] == 11 and 6 + 3 == CH[0] == 9 and 9**2 + 5**2 > 9**2
end = math.hypot(3, 5)
assert 3**2 + 5**2 == 34 and 5.5 < end < 6 and 11.5 < end + 6 < 12 == CH[3]   # end-face diagonal, then the 6 edge
assert round(end) == 6 and round(end) + 6 == CH[3] == 12         # D as spoken: round the diagonal to 6, add the 6 edge
assert math.sqrt(106) < end + 6                          # same two faces, flattened: the straight line is shorter
assert math.sqrt(70) < 10                                # tunnel
# variant 2 x 7 x 12
W = unfoldings(2, 7, 12)
assert min(W.values(), key=lambda r: r[2]) == (9, 12, 15.0) and 81 + 144 == 225 == 15 * 15
assert W[(2, 12)][:2] == (14, 7) and 14**2 + 7**2 == 245 > 225 and 19**2 + 2**2 > 225
assert 15 - 1e-9 <= box_geodesic((12, 7, 2), .5) < 15.1
# off-scale drawings (px vectors: length, height, depth)
off_scale(10, CH, (420, 0), (0, -160), (340, -60), 6, 3, 5)
off_scale(15, [14, 15, 17, 19, 21], (360, 0), (0, -200), (140, -240), 12, 2, 7)
print("OK 10 (B), variant 15")
