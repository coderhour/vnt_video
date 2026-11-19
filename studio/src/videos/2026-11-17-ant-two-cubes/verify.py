"""Verify 2026-11-17-ant-two-cubes (amc_practice_amc8_counting_template:c1-468).

Box = two unit cubes glued face to face: corners (i, j, k), i = 0..2 (right), j = 0..1 (up), k = 0..1 (back).
A = (0,0,0) front bottom left, B = (2,1,1) back top right. Count shortest edge routes A -> B.
"""
from collections import deque
from itertools import permutations
from math import factorial

CHOICES = [6, 8, 10, 12, 24]
CORRECT_INDEX = 3


def box(nx, ny=1, nz=1):
    verts = [(i, j, k) for i in range(nx + 1) for j in range(ny + 1) for k in range(nz + 1)]
    vs = set(verts)
    adj = {v: [] for v in verts}
    for v in verts:
        for d in range(3):
            for s in (1, -1):
                w = list(v); w[d] += s; w = tuple(w)
                if w in vs:
                    adj[v].append(w)
    return verts, adj


def shortest_routes(nx, ny=1, nz=1):
    """Brute force: BFS distances, then enumerate every shortest walk (no direction assumptions)."""
    verts, adj = box(nx, ny, nz)
    A, B = (0, 0, 0), (nx, ny, nz)
    dist = {A: 0}
    q = deque([A])
    while q:
        v = q.popleft()
        for w in adj[v]:
            if w not in dist:
                dist[w] = dist[v] + 1
                q.append(w)
    routes = []

    def walk(path):
        v = path[-1]
        if v == B:
            routes.append(tuple(path)); return
        for w in adj[v]:
            if dist[w] == dist[v] + 1:
                walk(path + [w])
    walk([A])
    return dist[B], routes, dist


# --- main question ---
length, routes, dist = shortest_routes(2)
assert length == 4, length                      # at least four edges: 2 right + 1 up + 1 back
assert len(routes) == 12
assert CHOICES[CORRECT_INDEX] == 12

# every shortest route uses exactly the moves R, R, U, K (no left / down / forward)
def moves(route):
    out = []
    for a, b in zip(route, route[1:]):
        d = [b[t] - a[t] for t in range(3)]
        out.append({(1, 0, 0): "R", (0, 1, 0): "U", (0, 0, 1): "K"}[tuple(d)])
    return "".join(out)
words = sorted(moves(r) for r in routes)
assert all(sorted(w) == sorted("RRUK") for w in words)
assert words == sorted(set("".join(p) for p in permutations("RRUK")))

# Solution 1: slot for up (4 choices) x slot for back (3 left) = 12; four groups of three by up's slot
assert 4 * 3 == 12
for s in range(4):
    assert sum(1 for w in words if w.index("U") == s) == 3
# example route traced on screen: right, up, right, back
assert "RURK" in words

# Solution 2: corner numbers = number of shortest routes from A = sum of predecessors
_, adj = box(2)
def corner(v):
    if v == (0, 0, 0):
        return 1
    return sum(corner(w) for w in adj[v] if dist.get(w, 99) == dist[v] - 1)
expected = {
    (0, 0, 0): 1, (1, 0, 0): 1, (2, 0, 0): 1, (0, 1, 0): 1, (0, 0, 1): 1,
    (1, 1, 0): 2, (2, 1, 0): 3,          # front face top: 1 + 1, then 2 + 1
    (1, 0, 1): 2, (2, 0, 1): 3,          # bottom face back edge: 1 + 1, then 2 + 1
    (0, 1, 1): 2,                        # left face top back: 1 + 1
    (1, 1, 1): 6,                        # 2 + 2 + 2
    (2, 1, 1): 12,                       # B: 6 + 3 + 3
}
for v, n in expected.items():
    assert corner(v) == n, (v, corner(v), n)
    a, b, c = v
    assert n == factorial(a + b + c) // (factorial(a) * factorial(b) * factorial(c))
assert 2 + 2 + 2 == 6 and 6 + 3 + 3 == 12
# corner number at B agrees with the brute force
assert corner((2, 1, 1)) == len(routes)

# --- traps ---
assert factorial(3) == 3 * 2 * 1 == 6 == CHOICES[0]   # A: one cube, three different moves
assert len(shortest_routes(1)[1]) == 6                # brute force: one cube really has 6
assert 6 + 1 + 1 == 8 == CHOICES[1]                   # B: corners next to B given 1 route each
assert corner((2, 0, 1)) == 3 and corner((2, 1, 0)) == 3   # ... but they really have 3 each
assert 4 + 3 + 2 + 1 == 10 == CHOICES[2]              # C: adding instead of multiplying
assert 4 * 3 * 2 * 1 == 24 == CHOICES[4]              # E: the two rights treated as different
assert len(list(permutations("RRUK"))) == 24 and 24 // 2 == 12
# each route counted exactly twice when the two rights are labelled
from collections import Counter
cnt = Counter("".join(p) for p in permutations("RRUK"))
assert set(cnt.values()) == {2} and len(cnt) == 12

# --- variant: three cubes in a row, A to the far corner ---
vlen, vroutes, vdist = shortest_routes(3)
assert vlen == 5
assert len(vroutes) == 20 == 5 * 4
_, vadj = box(3)
def vcorner(v):
    if v == (0, 0, 0):
        return 1
    return sum(vcorner(w) for w in vadj[v] if vdist.get(w, 99) == vdist[v] - 1)
assert [vcorner((i, 1, 0)) for i in range(4)] == [1, 2, 3, 4]   # front face top row
assert [vcorner((i, 0, 1)) for i in range(4)] == [1, 2, 3, 4]   # bottom face back edge
assert vcorner((2, 1, 1)) == 12                                 # the old corner B
assert vcorner((3, 1, 1)) == 12 + 4 + 4 == 20

print("ok: answer 12 (choice D); traps 6, 8, 10, 24; variant (three cubes) 20")
