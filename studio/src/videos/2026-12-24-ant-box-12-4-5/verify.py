"""Ant on the outside of a closed box 12 long, 4 wide, 5 tall, corner A to opposite corner B: shortest path 15 (B)."""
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


CH = [13, 15, 16, 17, 21]; IDX = 1
U = unfoldings(4, 5, 12)
assert min(U.values(), key=lambda r: r[2]) == (9, 12, 15.0) and CH[IDX] == 15
assert 15 - 1e-9 <= box_geodesic((12, 4, 5)) < 15.05     # brute force over the whole surface
assert abs(12 * 5 / 9 - 20 / 3) < 1e-9                   # the line crosses the shared 12 edge 20/3 from the left
# solution 1
assert 4 + 5 == 9 and 9**2 == 81 and 12**2 == 144 and 81 + 144 == 225 == 15 * 15
assert U[(4, 12)][:2] == (16, 5) and 16**2 == 256 and 256 + 25 == 281
assert U[(5, 12)][:2] == (17, 4) and 17**2 + 4**2 == 305 and min(225, 281, 305) == 225
# solution 2
assert 4**2 + 5**2 + 12**2 == 185 and 2 * 20 == 40 and 185 + 40 == 225 and 2 * 4 * 12 == 96 and 2 * 5 * 12 == 120
assert all(round(p**2 + z**2) == 185 + 2 * x * y for (x, y), (p, z, _) in U.items())
assert 9 * 9 == 4 * 4 + 5 * 5 + 2 * 4 * 5
# traps
assert 4 + 5 + 12 == CH[4] == 21 and 5 + 12 == CH[3] == 17 and 4 + 12 == CH[2] == 16 and 281 > 16**2
assert 25 + 144 == 169 == 13 * 13 and CH[0] == 13        # front face (12 long, 5 tall)
assert 13 + 4 == 17                                      # then across the 4 to B
assert math.sqrt(185) < 15                               # tunnel
# variant 3 x 5 x 6
W = unfoldings(3, 5, 6)
assert min(W.values(), key=lambda r: r[2]) == (8, 6, 10.0) and 64 + 36 == 100 == 10 * 10
assert W[(5, 6)][:2] == (11, 3) and 11**2 + 3**2 == 130 > 100 and 9**2 + 5**2 > 100
assert 10 - 1e-9 <= box_geodesic((6, 5, 3)) < 10.05
# off-scale drawings (px vectors: length, height, depth)
off_scale(15, CH, (700, 0), (0, -240), (220, -60), 12, 5, 4)
off_scale(10, [8, 10, 11, 12, 14], (360, 0), (0, -200), (260, -210), 6, 3, 5)
print("OK 15 (B), variant 10")
