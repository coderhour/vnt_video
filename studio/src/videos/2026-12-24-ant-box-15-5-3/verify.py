"""Verify amc_practice_amc8_geometry_template:c1-466: ant on the outside of a closed box 15 long, 5 wide, 3 tall, A to opposite B.
d^2 = 289 (B, index 1). Variant 10 x 4 x 3 -> 149."""
import heapq, itertools, json, math, re

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'


def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


q = find(json.load(open(BANK)), 'c1-466')
CH = [int(re.search(r'\d+', c).group()) for c in q['choices']]
assert CH == [259, 289, 349, 409, 529] and q['correct_index'] == 1


def routes(a, b, c):
    """two-face routes: pair (x, y) side by side, z is the shared edge -> (x + y, z, square of the diagonal)"""
    return {p: (sum(p), a + b + c - sum(p), sum(p) ** 2 + (a + b + c - sum(p)) ** 2) for p in itertools.combinations(sorted((a, b, c)), 2)}


def geodesic(dims, step=0.25):
    """Brute force over the whole surface: Dijkstra through points on all 12 edges, straight inside each face."""
    pts = set()
    for ax in range(3):
        o = [i for i in range(3) if i != ax]
        for u, v, k in itertools.product((0, dims[o[0]]), (0, dims[o[1]]), range(round(dims[ax] / step) + 1)):
            p = [0, 0, 0]; p[ax], p[o[0]], p[o[1]] = k * step, u, v
            pts.add(tuple(p))
    pts = list(pts)
    face = {}
    for i, p in enumerate(pts):
        for ax in range(3):
            if p[ax] in (0, dims[ax]):
                face.setdefault((ax, p[ax]), []).append(i)
    of = {i: [f for f in face if i in set(face[f])] for i in range(len(pts))}
    s, t = pts.index((0, 0, 0)), pts.index(tuple(dims))
    dist, pq = {s: 0.0}, [(0.0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if u == t:
            return d
        if d > dist[u]:
            continue
        for f in of[u]:
            for v in face[f]:
                nd = d + math.dist(pts[u], pts[v])
                if nd < dist.get(v, 1e18):
                    dist[v] = nd; heapq.heappush(pq, (nd, v))


U = routes(15, 5, 3)
print(U, geodesic((15, 5, 3)) ** 2)
assert min(r[2] for r in U.values()) == 289 == CH[1]
assert math.sqrt(289) - 1e-9 <= geodesic((15, 5, 3)) < math.sqrt(289) + 0.02
# solution 1 as spoken
assert U[(3, 5)] == (8, 15, 64 + 225) and 64 + 225 < 300
assert U[(3, 15)] == (18, 5, 324 + 25) and U[(5, 15)] == (20, 3, 409)
# solution 2
base = 9 + 25 + 225
assert base == 259 and all(r[2] == base + 2 * p[0] * p[1] for p, r in U.items())
assert [2 * a * b for a, b in U] == [30, 90, 150] and base + 30 == 289 and 8 * 8 == 9 + 25 + 2 * 15
# traps
assert (8 + 15) ** 2 == 23 ** 2 == CH[4] and U[(5, 15)][2] == CH[3] == max(r[2] for r in U.values()) and U[(3, 15)][2] == CH[2]
assert base == CH[0] and abs(math.dist((0, 0, 0), (15, 5, 3)) ** 2 - 259) < 1e-9          # the tunnel
# variant
V = routes(10, 4, 3)
print(V, geodesic((10, 4, 3)) ** 2)
assert V[(3, 4)] == (7, 10, 49 + 100) and min(r[2] for r in V.values()) == 149
assert V[(3, 10)] == (13, 4, 169 + 16) and 169 + 16 == 185 and V[(4, 10)][2] == 205
assert math.sqrt(149) - 1e-9 <= geodesic((10, 4, 3)) < math.sqrt(149) + 0.02


# off-scale boxes before the pause: px vectors along the length, height, depth; every A-to-B reading, squared
def readings(L, H, D, l, h, d):
    n = lambda *v: math.hypot(sum(x[0] for x in v), sum(x[1] for x in v))
    ab = n(L, H, D)
    for px, u in ((n(L), l), (n(H), h), (n(D), d), (n(L, H), math.hypot(l, h)), (n(L, D), math.hypot(l, d)), (n(H, D), math.hypot(h, d)),
                  (n(L) + n(H), l + h), (n(L) + n(D), l + d), (n(H) + n(D), h + d), (n(L) + n(H) + n(D), l + h + d)):
        yield (ab / px * u) ** 2


for name, ans, near, a in (('question', 289, CH, ((640, 0), (0, -160), (320, -80), 15, 3, 5)),
                           ('variant', 149, [125, 149, 185, 205, 289], ((520, 0), (0, -120), (200, -60), 10, 3, 4))):
    r = list(readings(*a)); print(name, [round(x) for x in r])
    assert all(min(near, key=lambda c: abs(c - x)) != ans for x in r)
# where the best line crosses the shared 15 edge: 3/8 of the way
assert 15 * 3 / 8 == 5.625
print('OK 289 (B), variant 149')
