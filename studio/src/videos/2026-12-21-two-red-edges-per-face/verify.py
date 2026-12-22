"""Checks for 2026-12-21-two-red-edges-per-face
(amc_practice_amc10_counting_template:c2-037, answer C = 20).

Cube axes: x = left(0)-right(1), y = front(0)-back(1), z = bottom(0)-top(1).
Edge = (d, fixed coords of the other two axes). "LR" = d=x, "FB" = d=y, "UP" = d=z.
Face = (axis, value). An edge in direction d lies on the 2 faces (a, v) with a != d, v = its coord on a.
"""
from itertools import product, combinations

AX = 'xyz'
EDGES = []
for d in range(3):
    others = [a for a in range(3) if a != d]
    for c in product((0, 1), repeat=2):
        EDGES.append((d, dict(zip(others, c))))
assert len(EDGES) == 12
FACES = [(a, v) for a in range(3) for v in (0, 1)]

def faces_of(e):
    d, c = e
    return [(a, c[a]) for a in c]

def on_face(e, f):
    return f in faces_of(e)

def face_counts(red):
    return {f: sum(1 for i in red if on_face(EDGES[i], f)) for f in FACES}

def paintings(k):
    out = []
    for mask in range(1 << 12):
        red = [i for i in range(12) if mask >> i & 1]
        if all(v == k for v in face_counts(red).values()):
            out.append(frozenset(red))
    return out

sols = paintings(2)
assert len(sols) == 20, len(sols)
choices = [8, 12, 20, 24, 36]
assert choices.index(len(sols)) == 2  # correct_index 2 -> C

# Every painting: 6 red edges, exactly 2 per direction
for s in sols:
    assert len(s) == 6
    for d in range(3):
        assert sum(1 for i in s if EDGES[i][0] == d) == 2

# Top+bottom hold every non-upright edge once; front+back every non-FB; sides every non-LR
for d in range(3):
    pair = [(d, 0), (d, 1)]
    for i, e in enumerate(EDGES):
        n = sum(on_face(e, f) for f in pair)
        assert n == (0 if e[0] == d else 1)

# Types per direction: "side" = two red edges share a face, "diag" = share none
def kind(s, d):
    es = [EDGES[i] for i in s if EDGES[i][0] == d]
    shared = set(faces_of(es[0])) & set(faces_of(es[1]))
    return 'side' if shared else 'diag'

# end-on square: 4 side pairs, 2 diagonals per direction
for d in range(3):
    idx = [i for i, e in enumerate(EDGES) if e[0] == d]
    ks = [('side' if set(faces_of(EDGES[a])) & set(faces_of(EDGES[b])) else 'diag')
          for a, b in combinations(idx, 2)]
    assert ks.count('side') == 4 and ks.count('diag') == 2
    # what each pair gives its 4 faces
    for a, b in combinations(idx, 2):
        fs = [f for f in FACES if f[0] != d]
        gives = sorted(sum(on_face(EDGES[i], f) for i in (a, b)) for f in fs)
        side = bool(set(faces_of(EDGES[a])) & set(faces_of(EDGES[b])))
        assert gives == ([0, 1, 1, 2] if side else [1, 1, 1, 1])

from collections import Counter
by_sides = Counter(sum(kind(s, d) == 'side' for d in range(3)) for s in sols)
assert by_sides == {0: 8, 2: 12}, by_sides
assert 2 * 2 * 2 == 8 and 3 * 2 * 2 == 12 and 8 + 12 == 20

# In the 12: the two side pairs fill opposite faces of the face pair they share
for s in sols:
    sd = [d for d in range(3) if kind(s, d) == 'side']
    if len(sd) == 2:
        diag = ({0, 1, 2} - set(sd)).pop()
        fc = face_counts([])
        full = []
        for d in sd:
            es = [EDGES[i] for i in s if EDGES[i][0] == d]
            (f,) = set(faces_of(es[0])) & set(faces_of(es[1]))
            full.append(f)
            assert f[0] == diag            # full face is in the pair the diagonal direction is perpendicular to
        assert full[0][1] != full[1][1]   # opposite faces

# All 6*6*6 = 216 combos with 2 per direction: only 20 work
cnt = 0
dir_pairs = {d: list(combinations([i for i, e in enumerate(EDGES) if e[0] == d], 2)) for d in range(3)}
for p in product(*(dir_pairs[d] for d in range(3))):
    red = [i for pr in p for i in pr]
    if all(v == 2 for v in face_counts(red).values()):
        cnt += 1
assert cnt == 20

# Solution 2: by the top face (z=1)
TOP = (2, 1)
def top_reds(s):
    return frozenset(i for i in s if on_face(EDGES[i], TOP))
by_top = Counter(top_reds(s) for s in sols)
assert len(by_top) == 6
for t, n in by_top.items():
    a, b = [EDGES[i] for i in t]
    parallel = a[0] == b[0]
    assert n == (2 if parallel else 4), (t, n)
assert 2 * 2 + 4 * 4 == 20

# Corner top: front-top (LR, y=0) + left-top (FB, x=0). Sub-cases by partners on the bottom.
def find(d, **c):
    for i, e in enumerate(EDGES):
        if e[0] == d and all(e[1][AX.index(k)] == v for k, v in c.items()):
            return i
FT = find(0, y=0, z=1); LT = find(1, x=0, z=1)
FBo = find(0, y=0, z=0); BBo = find(0, y=1, z=0)
LBo = find(1, x=0, z=0); RBo = find(1, x=1, z=0)
corner = [s for s in sols if top_reds(s) == {FT, LT}]
assert len(corner) == 4
sub = Counter((FBo in s, LBo in s) for s in corner)   # (LR partner under?, FB partner under?)
assert sub == {(False, False): 2, (True, False): 1, (False, True): 1}, sub
# both under: front and left faces full -> only one upright free
s0 = [FT, LT, FBo, LBo]
fc = face_counts(s0)
free_up = [i for i, e in enumerate(EDGES) if e[0] == 2 and all(fc[f] < 2 for f in faces_of(e))]
assert len(free_up) == 1

# Parallel top: front-top + back-top -> bottom = both FB bottom edges, uprights diagonal (2)
BT = find(0, y=1, z=1)
par = [s for s in sols if top_reds(s) == {FT, BT}]
assert len(par) == 2
for s in par:
    assert LBo in s and RBo in s
    assert kind(s, 2) == 'diag'

# Traps
assert 6 * 4 == 24 and 6 * 6 == 36

# Variant: exactly ONE red edge per face -> 8
var = paintings(1)
assert len(var) == 8
for s in var:
    assert len(s) == 3
    for d in range(3):
        assert sum(1 for i in s if EDGES[i][0] == d) == 1
assert 2 * 2 * 2 == 8

# Fixed cube: count is of the 12 labeled edges. Up to rotation the count is much smaller (not a choice).
import numpy as np
def rotations():
    mats = []
    for perm in __import__('itertools').permutations(range(3)):
        for signs in product((1, -1), repeat=3):
            M = np.zeros((3, 3), int)
            for r in range(3):
                M[r, perm[r]] = signs[r]
            if round(np.linalg.det(M)) == 1:
                mats.append(M)
    return mats
def edge_pts(e):
    d, c = e
    p = [0, 0, 0]; q = [0, 0, 0]
    for a, v in c.items():
        p[a] = q[a] = v
    q[d] = 1
    return frozenset([tuple(p), tuple(q)])
key = {edge_pts(e): i for i, e in enumerate(EDGES)}
def rot(M, s):
    out = set()
    for i in s:
        pts = edge_pts(EDGES[i])
        new = frozenset(tuple(int(x) for x in (M @ (np.array(pt) * 2 - 1) + 1) // 2) for pt in pts)
        out.add(key[new])
    return frozenset(out)
R = rotations(); assert len(R) == 24
orbits = {min(tuple(sorted(rot(M, s))) for M in R) for s in sols}
assert len(orbits) not in choices
print('orbits up to rotation:', len(orbits))
print('all checks passed: 20 paintings (8 all-diagonal + 12 two side pairs); variant 8')

# Figures used in the brief (names: F/B = front/back, L/R = left/right, T/Bo = top/bottom)
def E(name):
    table = {
        'front-top': find(0, y=0, z=1), 'back-top': find(0, y=1, z=1),
        'front-bottom': find(0, y=0, z=0), 'back-bottom': find(0, y=1, z=0),
        'left-top': find(1, x=0, z=1), 'right-top': find(1, x=1, z=1),
        'left-bottom': find(1, x=0, z=0), 'right-bottom': find(1, x=1, z=0),
        'FL': find(2, x=0, y=0), 'FR': find(2, x=1, y=0),
        'BL': find(2, x=0, y=1), 'BR': find(2, x=1, y=1),
    }
    return table[name]
def ok(names):
    return frozenset(E(n) for n in names) in set(sols)
# Thumb / all-diagonal example: hidden edges (back-bottom, left-bottom, BL) all blue
assert ok(['front-bottom', 'back-top', 'left-top', 'right-bottom', 'FL', 'BR'])
# Two-side-pair example (line 28) and Solution 2 parallel-top example (both upright choices)
assert ok(['front-top', 'back-top', 'left-bottom', 'right-bottom', 'FL', 'BR'])
assert ok(['front-top', 'back-top', 'left-bottom', 'right-bottom', 'FR', 'BL'])
# Solution 2 corner top (front-top + left-top)
assert ok(['front-top', 'left-top', 'back-bottom', 'right-bottom', 'FL', 'BR'])
assert ok(['front-top', 'left-top', 'back-bottom', 'right-bottom', 'FR', 'BL'])
assert ok(['front-top', 'left-top', 'front-bottom', 'right-bottom', 'BL', 'BR'])
assert ok(['front-top', 'left-top', 'back-bottom', 'left-bottom', 'FR', 'BR'])
# Variant example: one red per face
assert frozenset([E('front-top'), E('right-bottom'), E('BL')]) in set(var)
print('figure examples ok')
