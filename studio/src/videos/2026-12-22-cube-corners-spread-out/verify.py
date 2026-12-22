"""Checks for 2026-12-22-cube-corners-spread-out (amc_practice_amc10_counting_template:c5-059).

Spread-out set of cube corners = no two chosen corners joined by an edge. Count them (empty set included).
Run: python3 verify.py  (asserts everything the narration says)
"""
from itertools import combinations, product
from math import comb

# ---------- cube ----------
V = list(product((0, 1), repeat=3))                  # corner = (x, y, z)
E = [(a, b) for a, b in combinations(V, 2) if sum(i != j for i, j in zip(a, b)) == 1]
assert len(V) == 8 and len(E) == 12


def spread(S, edges):
    return not any(a in S and b in S for a, b in edges)


def all_spread(verts, edges):
    out = []
    for r in range(len(verts) + 1):
        out += [set(c) for c in combinations(verts, r) if spread(set(c), edges)]
    return out


sets = all_spread(V, E)
by_size = {}
for S in sets:
    by_size[len(S)] = by_size.get(len(S), 0) + 1
assert by_size == {0: 1, 1: 8, 2: 16, 3: 8, 4: 2}, by_size      # nothing of size 5+
TOTAL = len(sets)
assert TOTAL == 35

# bank answer: choices 27, 33, 34, 35, 37 ; correct_index 3 -> 35 (D)
choices = [27, 33, 34, 35, 37]
assert choices[3] == TOTAL

# ---------- solution 1 details ----------
dist = lambda a, b: sum(i != j for i, j in zip(a, b))
assert comb(8, 2) == 28 and 28 - 12 == 16
face_diag = [p for p in combinations(V, 2) if dist(*p) == 2]
long_diag = [p for p in combinations(V, 2) if dist(*p) == 3]
assert len(face_diag) == 12 and len(long_diag) == 4 and 12 + 4 == 16

nbrs = lambda v: {w for w in V if dist(v, w) == 1}
triples = [S for S in sets if len(S) == 3]
# every spread-out triple is the three neighbours of exactly one corner
assert sorted(map(sorted, triples)) == sorted(sorted(nbrs(v)) for v in V)
assert len({frozenset(nbrs(v)) for v in V}) == 8            # 8 different sets

# a square face holds at most 2 spread-out corners, and 2 only on a diagonal
for axis in range(3):
    for val in (0, 1):
        face = [v for v in V if v[axis] == val]
        fe = [e for e in E if e[0] in face and e[1] in face]
        fs = all_spread(face, fe)
        assert max(len(s) for s in fs) == 2
        assert all(dist(*sorted(s)) == 2 for s in fs if len(s) == 2)
        assert len(fs) == 7                                 # 1 + 4 + 2

# triple argument: 2 on top (diagonal) + 1 on bottom, the bottom one is under a third top corner,
# and all three are neighbours of that top corner
top = lambda v: v[2] == 1
for S in triples:
    t = [v for v in S if top(v)]
    b = [v for v in S if not top(v)]
    if len(t) == 2:
        (lo,) = b
        above = (lo[0], lo[1], 1)
        assert above not in t
        assert S == nbrs(above)

fours = [S for S in sets if len(S) == 4]
par = lambda v: sum(v) % 2
GREEN = {v for v in V if par(v) == 0}
PURPLE = {v for v in V if par(v) == 1}
assert sorted(map(sorted, fours)) == sorted([sorted(GREEN), sorted(PURPLE)])
assert 1 + 8 + 16 + 8 + 2 == 35

# ---------- solution 2: two teams (checkerboard colouring) ----------
assert all(par(a) != par(b) for a, b in E)                   # every edge joins green to purple
one_team = [S for S in sets if S <= GREEN or S <= PURPLE]
assert 2 ** 4 == 16 and 16 + 16 - 1 == 31 and len(one_team) == 31
mixed = [S for S in sets if S & GREEN and S & PURPLE]
assert len(mixed) == 4
for g in GREEN:
    left = PURPLE - nbrs(g)
    assert len(left) == 1 and dist(g, next(iter(left))) == 3  # only the opposite corner
    p = next(iter(left))
    assert GREEN - {g} <= nbrs(p)                            # every other green touches it
assert all(len(S) == 2 and dist(*S) == 3 for S in mixed)
assert 31 + 4 == 35

# ---------- traps ----------
assert TOTAL - 8 == 27        # A: miss the triples
assert TOTAL - 2 == 33        # B: miss the fours (hook's tempting answer)
assert TOTAL - 1 == 34        # C: miss the empty set
assert TOTAL + 2 == 37        # E: two too many, e.g. each set of four counted twice

# ---------- variant: triangular prism ----------
P = ['P1', 'P2', 'P3', 'Q1', 'Q2', 'Q3']
PE = [('P1', 'P2'), ('P2', 'P3'), ('P1', 'P3'), ('Q1', 'Q2'), ('Q2', 'Q3'), ('Q1', 'Q3'),
      ('P1', 'Q1'), ('P2', 'Q2'), ('P3', 'Q3')]
assert len(PE) == 9
psets = all_spread(P, PE)
psize = {}
for S in psets:
    psize[len(S)] = psize.get(len(S), 0) + 1
assert psize == {0: 1, 1: 6, 2: 6}, psize                    # no triples
assert comb(6, 2) == 15 and 15 - 9 == 6 and 1 + 6 + 6 == 13
assert len(psets) == 13
# a triangle can't be split into two teams with every edge between teams
assert not any(all(c[P.index(a)] != c[P.index(b)] for a, b in PE[:3]) for c in product((0, 1), repeat=6))

# ---------- bonus: layer method (top square x bottom square) also gives 35 ----------
sq = [(0, 0), (1, 0), (1, 1), (0, 1)]
sqe = [(sq[i], sq[(i + 1) % 4]) for i in range(4)]
sqs = all_spread(sq, sqe)
assert sum(1 for a in sqs for b in sqs if not (a & b)) == 35

# ---------- figure checks (screen coords used in the brief) ----------
def scr(v):
    x, y, z = v
    return (360 + 320 * x + 170 * y, 760 - 320 * z - 130 * y)

pts = {v: scr(v) for v in V}
assert len(set(pts.values())) == 8
assert max(p[1] for p in pts.values()) < 860


def seg_dist(p, a, b):
    (px, py), (ax, ay), (bx, by) = p, a, b
    dx, dy = bx - ax, by - ay
    t = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5


for v in V:                                                  # no corner sits on a non-incident edge
    for a, b in E:
        if v not in (a, b):
            assert seg_dist(pts[v], pts[a], pts[b]) > 40, (v, a, b)

prism = {'P1': (300, 720), 'P2': (620, 720), 'P3': (460, 440),
         'Q1': (640, 630), 'Q2': (960, 630), 'Q3': (800, 350)}
for v in P:
    for a, b in PE:
        if v not in (a, b):
            assert seg_dist(prism[v], prism[a], prism[b]) > 40, (v, a, b)

print("all checks pass: cube 35 =", by_size, "| prism 13 =", psize)
