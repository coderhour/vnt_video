"""Verify c2-625: 2x2x2 cube from 4 white + 4 black unit cubes at random.
P(each of the 6 faces shows exactly 2 white squares) = 4/35 (choice index 2).
Cube (i, j, k): i = left(0)/right(1), j = front(0)/back(1), k = bottom(0)/top(1)."""
from fractions import Fraction as F
from itertools import combinations, product
from math import comb

P = list(product([0, 1], repeat=3))
FACES = {f"{'ijk'[a]}={v}": frozenset(p for p in P if p[a] == v) for a in range(3) for v in (0, 1)}
ALL = [frozenset(s) for s in combinations(P, 4)]
good = lambda S: all(len(S & f) == 2 for f in FACES.values())
G = [S for S in ALL if good(S)]

# total, good, answer
assert len(ALL) == 70 == comb(8, 4) == 8 * 7 * 6 * 5 // (4 * 3 * 2 * 1)
assert len(G) == 8
ans = F(len(G), len(ALL))
choices = [F(1, 35), F(2, 35), F(4, 35), F(8, 35), F(12, 35)]
assert choices.index(ans) == 2 and ans == F(4, 35) == F(8 // 2, 70 // 2)

# each small cube shows on 3 faces; each face has 4 squares
assert all(sum(p in f for f in FACES.values()) == 3 for p in P)
assert all(len(f) == 4 for f in FACES.values())

# Solution 1: layers. top face = top layer, so top layer needs exactly 2 whites, bottom too
top = lambda S: frozenset((i, j) for i, j, k in S if k == 1)
bot = lambda S: frozenset((i, j) for i, j, k in S if k == 0)
assert all(len(top(S)) == 2 and len(bot(S)) == 2 for S in G)
cells = list(product([0, 1], repeat=2))
pairs = [frozenset(c) for c in combinations(cells, 2)]
side = [p for p in pairs if sum(a != b for a, b in zip(*sorted(p))) == 1]
diag = [p for p in pairs if sum(a != b for a, b in zip(*sorted(p))) == 2]
assert len(side) == 4 and len(diag) == 2
def goods_for(t):
    return [b for b in pairs if good(frozenset({(i, j, 1) for i, j in t} | {(i, j, 0) for i, j in b}))]
# side by side: exactly one bottom works, the opposite pair (e.g. front pair on top -> back pair below)
for t in side:
    g = goods_for(t)
    assert len(g) == 1
    opp = frozenset((1 - i if all(c[0] == list(t)[0][0] for c in t) else i,
                     1 - j if all(c[1] == list(t)[0][1] for c in t) else j) for i, j in t)
    assert g[0] == opp
front_top = frozenset({(0, 0), (1, 0)})
assert goods_for(front_top) == [frozenset({(0, 1), (1, 1)})]   # front pair -> back pair
# with front pair on top, the front face already has 2 -> bottom front cubes black
assert len({(i, j, 1) for i, j in front_top} & FACES["j=0"]) == 2
# diagonal: both diagonals below work (the same one and the other)
for t in diag:
    assert sorted(goods_for(t), key=sorted) == sorted(diag, key=sorted)
assert 4 * 1 == 4 and 2 * 2 == 4 and 4 + 4 == len(G)

# Solution 2: shapes. 2 checkerboards (no two whites share a face) + 6 opposite-edge pairs
adj = lambda p, q: sum(a != b for a, b in zip(p, q)) == 1
checker = [S for S in G if not any(adj(p, q) for p, q in combinations(S, 2))]
assert len(checker) == 2
assert {frozenset(sum(p) % 2 for p in S) for S in checker} == {frozenset({0}), frozenset({1})}
edges = [frozenset({p, q}) for p, q in combinations(P, 2) if adj(p, q)]
assert len(edges) == 12   # every adjacent pair of small cubes = one edge of the big cube
opp_edge = lambda e: frozenset(tuple(1 - c for c in p) for p in e)  # through the center
edge_pairs = {frozenset({e, opp_edge(e)}) for e in edges}
assert len(edge_pairs) == 6
edge_sets = {frozenset(e | opp_edge(e)) for e in edges}
assert len(edge_sets) == 6 and all(good(S) for S in edge_sets)
assert set(G) == set(checker) | edge_sets and 2 + 6 == 8
# a whole layer of whites fails (that face shows 4)
assert not good(FACES["k=1"]) and len(FACES["k=1"]) == 4

# Traps
assert F(2, 70) == F(1, 35)                        # A: checkerboards only
assert F(4, 70) == F(2, 35)                        # B: side-by-side case only (4 ways)
assert F(8, 35) == F(8, 70 // 2)                   # D: eight over half of seventy
assert F(24, 70) == F(12, 35) and 8 * 3 == 24      # E: each pattern counted 3 times (3 face pairs)
# the "three face pairs" story: each direction's pair check alone finds the same 8 once all are applied
assert len([S for S in ALL if all(len(S & FACES[f]) == 2 for f in ("k=1", "j=0", "i=1"))]) == 8

# Variant: 2 white + 6 black; P(every face shows exactly one white) = 4/28 = 1/7
V = [frozenset(s) for s in combinations(P, 2)]
assert len(V) == 28 == 8 * 7 // 2
VG = [S for S in V if all(len(S & f) == 1 for f in FACES.values())]
assert len(VG) == 4 and 3 + 3 == 6
assert all(not any(p in f and q in f for f in FACES.values()) for p, q in map(tuple, VG))
assert all(tuple(1 - c for c in p) == q for p, q in map(tuple, VG))  # opposite corners
assert F(len(VG), len(V)) == F(1, 7)

# Figure check: question figure arrangement (shown pre-pause) is NOT a good one
fig = frozenset({(0, 0, 1), (1, 0, 1), (1, 0, 0), (1, 1, 1)})
assert not good(fig)
print("all checks pass: answer", ans, "variant", F(len(VG), len(V)))
