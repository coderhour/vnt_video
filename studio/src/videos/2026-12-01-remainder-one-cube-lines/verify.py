"""Checks for amc_practice_amc10_mock_test_template:c2-140 (answer 15, choice C)."""
from itertools import product, combinations
import math

GRID = list(product(range(4), repeat=3))


def marked(r):
    return [p for p in GRID if sum(p) % 3 == r]


def collinear(a, b, c):
    u = [b[i] - a[i] for i in range(3)]
    v = [c[i] - a[i] for i in range(3)]
    return (u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]) == (0, 0, 0)


def lines(P):
    out = set()
    for a, b in combinations(P, 2):
        L = frozenset(p for p in P if collinear(a, b, p))
        if len(L) >= 3:
            out.add(L)
    return out


# ---- main question: brute force ----
P = marked(1)
assert len(P) == 21
LINES = lines(P)
assert len(LINES) == 15
choices = [9, 12, 15, 18, 21]
assert choices.index(len(LINES)) == 2  # correct_index 2

# ---- Solution 1: floors by sum ----
floors = {s: [p for p in P if sum(p) == s] for s in (1, 4, 7)}
assert {s: len(v) for s, v in floors.items()} == {1: 3, 4: 12, 7: 6}
assert sorted(set(sum(p) for p in P)) == [1, 4, 7]
flat = {s: [L for L in LINES if len({sum(p) for p in L}) == 1 and sum(next(iter(L))) == s] for s in (1, 4, 7)}
assert [len(flat[s]) for s in (1, 4, 7)] == [0, 9, 3]
cross = [L for L in LINES if len({sum(p) for p in L}) > 1]
assert len(cross) == 3
assert len(flat[1]) + len(flat[4]) + len(flat[7]) + len(cross) == 15
# every crossing line: exactly one dot per floor, hop (1,1,1), starts at a floor-1 dot
for L in cross:
    pts = sorted(L, key=sum)
    assert [sum(p) for p in pts] == [1, 4, 7]
    h1 = tuple(pts[1][i]-pts[0][i] for i in range(3))
    h2 = tuple(pts[2][i]-pts[1][i] for i in range(3))
    assert h1 == h2 == (1, 1, 1)
assert sorted(min(L, key=sum) for L in cross) == [(0, 0, 1), (0, 1, 0), (1, 0, 0)]
assert sorted(sorted(L) for L in cross)[2] == [(1, 0, 0), (2, 1, 1), (3, 2, 2)]
# floor 4 corners (4,0,0) etc. are outside the box: full triangle 15 minus 3 = 12
full4 = [p for p in product(range(5), repeat=3) if sum(p) == 4]
assert len(full4) == 15 and len([p for p in full4 if max(p) == 4]) == 3
# rows on floor 4 with x fixed: lengths 3,4,3,2 for x=0..3 (same for y, z by symmetry)
for k in range(3):
    assert [len([p for p in floors[4] if p[k] == v]) for v in range(4)] == [3, 4, 3, 2]
    assert [len([p for p in floors[7] if p[k] == v]) for v in range(4)] == [0, 1, 2, 3]
# floor-7 rows of 3: the three sides of its 6-dot triangle
# slanted in-floor hops: sum 0, all nonzero -> some |coord| >= 2, so two hops move >= 4 > 3
for h in product(range(-3, 4), repeat=3):
    if sum(h) == 0 and all(h):
        assert max(map(abs, h)) >= 2
# every flat line keeps one coordinate fixed
for s in (4, 7):
    for L in flat[s]:
        assert any(len({p[k] for p in L}) == 1 for k in range(3))
# crossing: two equal hops, each coord changes <= 3 overall -> |hop coord| <= 1; sum 3 forces (1,1,1)
hops = [h for h in product((-1, 0, 1), repeat=3) if sum(h) == 3]
assert hops == [(1, 1, 1)]

# ---- Solution 2: by direction ----
def prim(d):
    g = math.gcd(math.gcd(abs(d[0]), abs(d[1])), abs(d[2]))
    d = tuple(x // g for x in d)
    for x in d:
        if x != 0:
            return d if x > 0 else tuple(-y for y in d)


dirs = {}
for L in LINES:
    a, b = sorted(L)[:2]
    d = prim(tuple(b[i]-a[i] for i in range(3)))
    assert all(abs(x) <= 1 for x in d)
    assert sum(d) in (0, 3, -3)
    dirs.setdefault(d, []).append(L)
assert {d: len(v) for d, v in dirs.items()} == {(1, -1, 0): 4, (1, 0, -1): 4, (0, 1, -1): 4, (1, 1, 1): 3}
# layers z = c, direction (1,-1,0): exactly one anti-diagonal x+y=k with >=3 marked dots per layer
for c in range(4):
    diag = [k for k in range(7) if (k + c) % 3 == 1 and len([(x, k-x) for x in range(4) if 0 <= k-x <= 3]) >= 3]
    assert len(diag) == 1, (c, diag)
assert [next(k for k in range(2, 5) if (k + c) % 3 == 1) for c in range(4)] == [4, 3, 2, 4]
# hop sum 1 or 2 would need 3 hops between marked dots, 6 hops for three dots: too long
for h in product((-1, 0, 1), repeat=3):
    if sum(h) % 3 != 0:
        assert 6 * max(map(abs, h)) > 3

# ---- traps ----
assert len(flat[4]) == 9                                   # A: only floor 4
assert len(flat[4]) + len(flat[7]) == 12                   # B: no crossing lines
assert len(flat[4]) + len(flat[7]) + 2 * len(cross) == 18  # D: crossing lines twice
assert len(P) == 21                                        # E: number of dots

# ---- variant: remainder 0 ----
V = marked(0)
assert len(V) == 22
VL = lines(V)
assert len(VL) == 13
vf = {s: len([p for p in V if sum(p) == s]) for s in (0, 3, 6, 9)}
assert vf == {0: 1, 3: 10, 6: 10, 9: 1}
vflat = {s: len([L for L in VL if {sum(p) for p in L} == {s}]) for s in (3, 6)}
assert vflat == {3: 6, 6: 6}
vcross = [L for L in VL if len({sum(p) for p in L}) > 1]
assert len(vcross) == 1 and sorted(vcross[0]) == [(0, 0, 0), (1, 1, 1), (2, 2, 2), (3, 3, 3)]
for k in range(3):
    assert [len([p for p in V if sum(p) == 3 and p[k] == v]) for v in range(4)] == [4, 3, 2, 1]
assert 6 + 6 + 1 == 13

# ---- figure checks: oblique 3D projection px = X0+130x+115y, py = Y0-130z-70y ----
Q = {p: (130*p[0] + 115*p[1], -130*p[2] - 70*p[1]) for p in GRID}
assert min(math.dist(Q[p], Q[q]) for p, q in combinations(GRID, 2)) > 30  # faint unmarked dots: keep them small (r <= 6)
assert min(math.dist(Q[p], Q[q]) for p, q in combinations(P, 2)) > 70
assert Q[(1, 1, 1)] != Q[(0, 0, 0)]  # the (1,1,1) direction does not collapse (unlike isometric)

print("all checks pass: 15 lines (9 + 3 + 0 flat, 3 crossing); variant 13")
