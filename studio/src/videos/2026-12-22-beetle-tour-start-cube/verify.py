"""Verify 2026-12-22-beetle-tour-start-cube (amc_practice_amc10_mock_test_template:c1-994).

A beetle visits all 27 small cubes of a 3x3x3 cube once, stepping to a face-neighbour each time.
Which small cubes can be its starting cube?  Answer: 14 (choice C, index 2).
Impossible starts (the 13 other-colour cubes) are ruled out by the colour-count prune in ham_from,
which is exactly the video's argument; every possible start is proved by an actual path.
Variant: a 5x5 board, a bug visits every square once, stepping to a side-neighbour: 13 starting squares.
"""
import itertools, sys
sys.setrecursionlimit(10000)

def grid(dims):
    cells = list(itertools.product(*[range(d) for d in dims]))
    S = set(cells)
    nb = {c: [n for i in range(len(dims)) for s in (-1, 1)
              for n in [c[:i] + (c[i] + s,) + c[i + 1:]] if n in S] for c in cells}
    return cells, nb

def ham_from(start, cells, nb):
    """Return one path visiting every cell once starting at `start`, or None (exhaustive DFS)."""
    N = len(cells); path = [start]; seen = {start}
    def dfs():
        if len(path) == N:
            return True
        # sound prune: from here the rest of the path alternates colours, so the unvisited cells
        # must hold ceil(r/2) of the other colour and floor(r/2) of this one (r = unvisited count)
        r = N - len(path); here = sum(path[-1]) % 2
        other = sum(1 for c in cells if c not in seen and sum(c) % 2 != here)
        if other != (r + 1) // 2:
            return False
        # Warnsdorff ordering only speeds the search; it is still exhaustive
        for n in sorted(nb[path[-1]], key=lambda m: sum(x not in seen for x in nb[m])):
            if n not in seen:
                seen.add(n); path.append(n)
                if dfs():
                    return True
                seen.discard(n); path.pop()
        return False
    return list(path) if dfs() else None

def is_path(p, cells, nb):
    return sorted(p) == sorted(cells) and all(b in nb[a] for a, b in zip(p, p[1:]))

# ---------- main question ----------
cells, nb = grid((3, 3, 3))
assert len(cells) == 27
starts = [c for c in cells if ham_from(c, cells, nb)]
assert len(starts) == 14, len(starts)
choices = [8, 13, 14, 26, 27]
assert choices.index(len(starts)) == 2  # correct_index

# coloring: x+y+z even (corner colour) vs odd
even = [c for c in cells if sum(c) % 2 == 0]
odd = [c for c in cells if sum(c) % 2 == 1]
assert len(even) == 14 and len(odd) == 13
assert sorted(starts) == sorted(even)
# every step changes the colour
assert all((sum(a) + sum(b)) % 2 == 1 for a in cells for b in nb[a])
# 27 spots alternate: spots 1,3,...,27 (14 of them) share the start's colour, 13 spots the other
assert len(range(1, 28, 2)) == 14 and len(range(2, 28, 2)) == 13

# types by how many coordinates equal 1 (the middle): corner 0, edge 1, face centre 2, centre 3
def kind(c): return ['corner', 'edge', 'face', 'center'][sum(x == 1 for x in c)]
from collections import Counter
cnt = Counter(kind(c) for c in cells)
assert cnt == {'corner': 8, 'edge': 12, 'face': 6, 'center': 1}
# neighbour map between types: corner-edge, edge-face, face-center only
pairs = {tuple(sorted((kind(a), kind(b)))) for a in cells for b in nb[a]}
assert pairs == {('corner', 'edge'), ('edge', 'face'), ('center', 'face')}, pairs
# neighbour counts per type: corner 3, edge 4, face 5, center 6
for c in cells:
    assert len(nb[c]) == {'corner': 3, 'edge': 4, 'face': 5, 'center': 6}[kind(c)]
# team A = corners + face centres = 14 = the even colour; team B = edges + centre = 13
assert {c for c in cells if kind(c) in ('corner', 'face')} == set(even)
assert 8 + 6 == 14 and 12 + 1 == 13

# explicit paths shown on screen (layers z = 2 top, 1 middle, 0 bottom; (x, y) in a layer)
def snake(z, rows):  # rows given explicitly
    return [(x, y, z) for (x, y) in rows]
corner_path = (snake(2, [(0,0),(1,0),(2,0),(2,1),(1,1),(0,1),(0,2),(1,2),(2,2)]) +
               snake(1, [(2,2),(1,2),(0,2),(0,1),(1,1),(2,1),(2,0),(1,0),(0,0)]) +
               snake(0, [(0,0),(1,0),(2,0),(2,1),(1,1),(0,1),(0,2),(1,2),(2,2)]))
assert is_path(corner_path, cells, nb) and kind(corner_path[0]) == 'corner'
assert kind(corner_path[-1]) == 'corner'
face_path = (snake(2, [(1,1),(1,0),(2,0),(2,1),(2,2),(1,2),(0,2),(0,1),(0,0)]) +
             snake(1, [(0,0),(1,0),(2,0),(2,1),(1,1),(0,1),(0,2),(1,2),(2,2)]) +
             snake(0, [(2,2),(1,2),(0,2),(0,1),(1,1),(2,1),(2,0),(1,0),(0,0)]))
assert is_path(face_path, cells, nb) and kind(face_path[0]) == 'face'
# colours alternate along each shown path
for p in (corner_path, face_path):
    assert [sum(c) % 2 for c in p] == [0, 1] * 13 + [0]
# by symmetry the 8 corners / 6 face centres are alike (checked directly above anyway)

# wrong choices
assert cnt['corner'] == 8           # A: corners only
assert len(odd) == 13               # B: the other colour
assert 27 - 1 == 26                 # D: all but the centre
assert ham_from((1, 1, 1), cells, nb) is None    # centre fails
assert ham_from((1, 0, 0), cells, nb) is None    # an edge cube fails

# ---------- variant: 5x5 board ----------
vc, vnb = grid((5, 5))
vstarts = [c for c in vc if ham_from(c, vc, vnb)]
veven = [c for c in vc if sum(c) % 2 == 0]
assert len(veven) == 13 and len(vc) - len(veven) == 12
assert sorted(vstarts) == sorted(veven) and len(vstarts) == 13
assert len(range(1, 26, 2)) == 13
# variant paths shown on screen, one per kind of green square ((col, row), row 0 = top)
v_corner = [(x if y % 2 == 0 else 4 - x, y) for y in range(5) for x in range(5)]   # row snake
v_edge = [(2,0),(1,0),(0,0),(0,1),(1,1),(2,1),(3,1),(3,0),(4,0),(4,1),(4,2),(3,2),(2,2),(1,2),(0,2),
          (0,3),(0,4),(1,4),(1,3),(2,3),(2,4),(3,4),(4,4),(4,3),(3,3)]
v_inner = [(1,1),(0,1),(0,0),(1,0),(2,0),(3,0),(4,0),(4,1),(3,1),(2,1),(2,2),(1,2),(0,2),(0,3),(0,4),
           (1,4),(1,3),(2,3),(2,4),(3,4),(4,4),(4,3),(3,3),(3,2),(4,2)]
v_center = [(2,2),(2,1),(3,1),(3,2),(3,3),(2,3),(1,3),(1,2),(1,1),(1,0),(2,0),(3,0),(4,0),(4,1),(4,2),
            (4,3),(4,4),(3,4),(2,4),(1,4),(0,4),(0,3),(0,2),(0,1),(0,0)]  # spiral
for vp in (v_corner, v_edge, v_inner, v_center):
    assert is_path(vp, vc, vnb)
# the 13 green squares are 4 corners, 4 edge middles, 4 inner diagonal squares and the centre (symmetry classes)
classes = {(0,0):4, (2,0):4, (1,1):4, (2,2):1}
assert sum(classes.values()) == 13
def sym(c):
    x, y = c; out = set()
    for a, b in ((x, y), (y, x)):
        for p in ((a, b), (4 - a, b), (a, 4 - b), (4 - a, 4 - b)):
            out.add(p)
    return out
assert set().union(*[sym(k) for k in classes]) == set(veven)
assert all(len(sym(k)) == n for k, n in classes.items())

print("all checks pass: answer 14 (choice C); variant 13")
