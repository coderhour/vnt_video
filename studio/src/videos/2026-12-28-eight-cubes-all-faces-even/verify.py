"""Verify amc_practice_amc10_counting_template:c5-129: 2x2x2 cube from 4 white + 4 black unit cubes at random.
P(each of the 6 faces shows exactly 2 white and 2 black squares) = 4/35 (choice index 2).
Cube (i, j, k): i = left(0)/right(1), j = front(0)/back(1), k = bottom(0)/top(1)."""
import json
from fractions import Fraction as F
from itertools import combinations, product
from math import comb
from pathlib import Path

P = list(product([0, 1], repeat=3))
FACES = {(a, v): frozenset(p for p in P if p[a] == v) for a in range(3) for v in (0, 1)}
TOP, BOTTOM, FRONT, BACK = FACES[2, 1], FACES[2, 0], FACES[1, 0], FACES[1, 1]
ALL = [frozenset(s) for s in combinations(P, 4)]
good = lambda S: all(len(S & f) == 2 and len(f - S) == 2 for f in FACES.values())
G = [S for S in ALL if good(S)]

# total, good, answer
assert len(ALL) == 70 == comb(8, 4) == 8 * 7 * 6 * 5 // (4 * 3 * 2 * 1)
assert len(G) == 8
ans = F(len(G), len(ALL))
choices = [F(1, 35), F(3, 35), F(4, 35), F(1, 7), F(18, 35)]
assert choices.index(ans) == 2 and [c for c in choices if c == ans] == [F(4, 35)]
assert (8 // 2, 70 // 2) == (4, 35)

# asked: each small cube shows on 3 faces; 6 faces of 4 squares
assert all(sum(p in f for f in FACES.values()) == 3 for p in P)
assert len(FACES) == 6 and all(len(f) == 4 for f in FACES.values())

# Solution 1: layers
cells = list(product([0, 1], repeat=2))
pairs = [frozenset(c) for c in combinations(cells, 2)]
dist = lambda p: sum(a != b for a, b in zip(*p))
side = [p for p in pairs if dist(tuple(p)) == 1]
diag = [p for p in pairs if dist(tuple(p)) == 2]
assert (len(side), len(diag)) == (4, 2)
join = lambda t, b: frozenset({(i, j, 1) for i, j in t} | {(i, j, 0) for i, j in b})
goods_for = lambda t: {b for b in pairs if good(join(t, b))}
front, back = frozenset({(0, 0), (1, 0)}), frozenset({(0, 1), (1, 1)})
assert goods_for(front) == {back}
assert all(goods_for(t) == {frozenset(cells) - t} for t in side)  # one each: the opposite pair
assert all(goods_for(t) == set(diag) for t in diag)               # either bottom diagonal
assert 4 * 1 + 2 * 2 == 8 == len(G)

# Solution 2: 2 checkerboards + 6 opposite-edge pairs
adj = lambda p, q: sum(a != b for a, b in zip(p, q)) == 1
checker = {S for S in ALL if not any(adj(p, q) for p, q in combinations(S, 2))}
assert checker == {frozenset(p for p in P if sum(p) % 2 == r) for r in (0, 1)}
edges = [frozenset(e) for e in combinations(P, 2) if adj(*e)]
assert len(edges) == 12
edge_sets = {e | frozenset(tuple(1 - c for c in p) for p in e) for e in edges}
assert len(edge_sets) == 6 and not checker & edge_sets
assert set(G) == checker | edge_sets

# Traps
assert F(len(checker), 70) == F(2, 70) == choices[0]      # A: checkerboards only
assert F(len(edge_sets), 70) == F(6, 70) == choices[1]    # B: edge pairs only
assert F(8 + 2, 70) == F(10, 70) == choices[3]            # D: all 8, then the 2 checkerboards again
assert checker < {join(t, b) for t in diag for b in diag}  # ...which the diagonal case already has
tb = [S for S in ALL if len(S & TOP) == 2 and len(S & BOTTOM) == 2]
assert len(tb) == 36 == len(pairs) ** 2 and F(36, 70) == choices[4]  # E: top and bottom faces only

# Variant: 3 white + 5 black, every face shows at least one white -> 4/7
V = [frozenset(s) for s in combinations(P, 3)]
VG = [S for S in V if all(S & f for f in FACES.values())]
assert len(V) == 56 == 8 * 7 * 6 // (3 * 2 * 1)
one_below = lambda t: [c for c in cells if join(t, [c]) in VG]
assert one_below(front) == sorted(back)                    # front pair on top -> 2 back spots
assert all(len(one_below(t)) == 2 for t in side) and 4 * 2 == 8
assert all(len(one_below(t)) == 4 for t in diag) and 2 * 4 == 8
assert sum(len(S & TOP) == 2 for S in VG) == 16 == sum(len(S & BOTTOM) == 2 for S in VG)
assert len(VG) == 32 and (32 // 8, 56 // 8) == (4, 7)
var = F(len(VG), len(V))
assert var == F(4, 7) and var not in choices + [F(1, 7)]   # not this question's answer nor the parent variant's

# Figures: the question figure (shown before the pause) is NOT good: its front face has 3 whites
fig = frozenset({(0, 0, 1), (1, 0, 1), (1, 0, 0), (1, 1, 1)})
assert not good(fig) and len(fig & FRONT) == 3
# the recap/sol2 example edge pair and checkerboard named in brief.md
assert frozenset({(0, 0, 0), (0, 0, 1), (1, 1, 0), (1, 1, 1)}) in edge_sets
assert frozenset({(0, 0, 0), (1, 1, 0), (1, 0, 1), (0, 1, 1)}) in checker

# Script size limit
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks pass: answer", ans, "variant", var, "lines", len(lines))
