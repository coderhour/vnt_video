"""Checks every number in narration.json / brief.md for 2026-12-25-cube-loop-skips-two."""
import json
from collections import Counter
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def loops(nodes, edges, n):
    """All n-edge loops as edge sets: every used node has degree 2, and the edges are connected."""
    out = []
    for es in combinations(edges, n):
        deg = Counter(v for e in es for v in e)
        if len(deg) != n or set(deg.values()) != {2}:
            continue
        seen, stack = set(), [es[0][0]]
        while stack:
            v = stack.pop()
            if v not in seen:
                seen.add(v)
                stack += [w for e in es if v in e for w in e]
        if len(seen) == n:
            out.append(frozenset(frozenset(e) for e in es))
    return out


# --- the cube: A-D bottom, E-H above them (x right, y back, z up)
P = dict(A=(0, 0, 0), B=(1, 0, 0), C=(1, 1, 0), D=(0, 1, 0), E=(0, 0, 1), F=(1, 0, 1), G=(1, 1, 1), H=(0, 1, 1))
dist = lambda u, v: sum(a != b for a, b in zip(P[u], P[v]))
EDGES = [e for e in combinations(P, 2) if dist(*e) == 1]
purple = {v for v in P if sum(P[v]) % 2 == 0}
path = lambda s: frozenset(frozenset(p) for p in zip(s, s[1:] + s[0]))
nbrs = lambda v: {w for w in P if dist(v, w) == 1}
L = loops(P, EDGES, 6)
assert len(EDGES) == 12 and len(L) == 16
CHOICES = [4, 8, 12, 16, 24]
assert CHOICES[3] == len(L)

# Solution 1: skipped pairs
assert purple == set("ACFH") and all((u in purple) != (v in purple) for u, v in EDGES)
skipped = {l: tuple(v for v in P if not any(v in e for e in l)) for l in L}
assert len(set(skipped.values())) == 16
assert Counter(dist(*s) for s in skipped.values()) == {1: 12, 3: 4}
assert set(skipped.values()) == {s for s in combinations(P, 2) if (s[0] in purple) != (s[1] in purple)}
assert Counter(dist(*s) for s in combinations(P, 2)) == {1: 12, 2: 12, 3: 4}  # trap E: 12 + 12 = 24
assert nbrs("B") - set("AF") == {"C"}  # dead end after skipping A and F
book, zigzag = path("ABFGHE"), path("ABCGHE")
assert skipped[book] == ("C", "D") and skipped[zigzag] == ("D", "F")
assert {v for v in "ABEFGH" if len(nbrs(v) - set("CD")) == 2} == set("ABGH")  # these force all 6 edges
assert {frozenset((v, w)) for v in "ABGH" for w in nbrs(v) - set("CD")} == book
assert all(len(nbrs(v) & set("DF")) == 1 for v in "ABCGHE")
assert {frozenset((v, w)) for v in "ABCGHE" for w in nbrs(v) - set("DF")} == zigzag

# Solution 2: regions of faces
FACES = dict(front="ABFE", right="BCGF", back="CDHG", left="DAEH", top="EFGH", bottom="ABCD")
border = lambda fs: frozenset(e for e, c in Counter(e for f in fs for e in path(FACES[f])).items() if c == 1)
two = [border(fs) for fs in combinations(FACES, 2)]
three = [border(fs) for fs in combinations(FACES, 3)]
assert all(len(border([f])) == 4 for f in FACES)
assert Counter(map(len, two)) == {6: 12, 8: 3}
assert Counter(map(len, three)) == {6: 8, 8: 12}
six2, six3 = [b for b in two if len(b) == 6], [b for b in three if len(b) == 6]
assert len(set(six2)) == 12 and len(set(six3)) == 4 and set(six2) | set(six3) == set(L)
assert border(["front", "top"]) == book
assert border(["front", "right", "top"]) == border(["back", "left", "bottom"]) == zigzag
assert len(border(["front", "top", "back"])) == 8

# Variant: 3 by 3 dots, loops through 8 of the 9
DOTS = [(x, y) for x in range(3) for y in range(3)]
GE = [(p, q) for p, q in combinations(DOTS, 2) if abs(p[0] - q[0]) + abs(p[1] - q[1]) == 1]
V = loops(DOTS, GE, 8)
miss = Counter(next(p for p in DOTS if not any(p in e for e in l)) for l in V)
assert len(GE) == 12 and miss == {(1, 1): 1, (0, 0): 1, (0, 2): 1, (2, 0): 1, (2, 2): 1} and len(V) == 5
assert sum((x + y) % 2 == 0 for x, y in DOTS) == 5

# Figure: no corner sits on another corner or on an edge it doesn't belong to
SX = {v: (180 + 400 * (x + .42 * y), 720 - 400 * (z + .3 * y)) for v, (x, y, z) in P.items()}


def gap(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return ((p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2) ** .5


assert min(gap(SX[v], SX[a], SX[b]) for v in P for a, b in EDGES if v not in (a, b)) > 100
assert all(180 <= x <= 748 and 200 <= y <= 720 for x, y in SX.values())

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
print("all checks pass;", len(lines), "lines; answer 16 (D); variant 5")
print({v: tuple(map(round, p)) for v, p in SX.items()})
