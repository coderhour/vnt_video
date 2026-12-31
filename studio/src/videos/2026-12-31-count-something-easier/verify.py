"""AMC 10 Core Strategies #5: Count something easier. Independent checks of every number said in the video.
Sources: hook/demo = own (knockout, cube edges); ex1 = own (truncated icosahedron, built from coordinates);
ex2 = amc_practice_amc10_counting_template:c1-689 (convex 9-gon; own choices); ex3 = own example (two unnamed teams from 6 kids);
traps = own (digits down/up, painted square corners, at least one 7); challenge = own (9 kids into three teams of 3)."""
from itertools import combinations, product
from math import comb, cos, dist, pi, sin, sqrt


# hook + tip 1: play a knockout, count games
def games(n):
    left, g = n, 0
    while left > 1:
        g += left // 2
        left -= left // 2
    return g
assert games(100) == 99 and games(4) == 3

# demo: cube edges, counted directly and by faces
cube = list(product((0, 1), repeat=3))
edges = [e for e in combinations(cube, 2) if dist(*e) == 1]
faces = [[v for v in cube if v[a] == s] for a in range(3) for s in (0, 1)]
on = {e: sum(e[0] in f and e[1] in f for f in faces) for e in edges}
assert len(faces) == 6 and len(edges) == 12 and set(on.values()) == {2} and sum(on.values()) == 6 * 4 == 24

# ex1: soccer ball from coordinates (the ones in brief.md), edge length 2
p = (1 + sqrt(5)) / 2
V = set()
for base in ((0, 1, 3 * p), (1, 2 + p, 2 * p), (p, 2, 2 * p + 1)):
    for sg in product((1, -1), repeat=3):
        v = [round(a * b, 9) + 0.0 for a, b in zip(base, sg)]
        V |= {(v[0], v[1], v[2]), (v[1], v[2], v[0]), (v[2], v[0], v[1])}
V = sorted(V)
E = [(a, b) for a, b in combinations(V, 2) if abs(dist(a, b) - 2) < 1e-6]
nb = {v: [b if a == v else a for a, b in E if v in (a, b)] for v in V}
assert len(V) == 60 and len(E) == 90 and all(len(n) == 3 for n in nb.values())
# faces: the plane of two edges at a corner, all points of the ball on that plane
F = set()
for v in V:
    for a, b in combinations(nb[v], 2):
        x, y = [[q[i] - v[i] for i in range(3)] for q in (a, b)]
        n = (x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0])
        F.add(frozenset(w for w in V if abs(sum(n[i] * (w[i] - v[i]) for i in range(3))) < 1e-5))
sizes = [len(f) for f in F]
assert sizes.count(5) == 12 and sizes.count(6) == 20 and len(F) == 32
assert all(sum(a in f and b in f for f in F) == 2 for a, b in E) and all(sum(v in f for f in F) == 3 for v in V)
assert 12 * 5 == 60 and 20 * 6 == 120 and sum(sizes) == 180 and 180 // 2 == 90 and 180 // 3 == 60

# ex2: regular 9-gon (the drawn figure), crossings computed as real points
P = [(cos(2 * pi * k / 9), sin(2 * pi * k / 9)) for k in range(9)]
D = [(i, j) for i, j in combinations(range(9), 2) if j - i not in (1, 8)]
def meet(d, e):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = P[d[0]], P[d[1]], P[e[0]], P[e[1]]
    q = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
    if abs(q) < 1e-9:
        return None
    t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / q
    x, y = x1 + t * (x2 - x1), y1 + t * (y2 - y1)
    u = ((x - x3) * (x4 - x3) + (y - y3) * (y4 - y3)) / dist(P[e[0]], P[e[1]]) ** 2
    return (round(x, 7), round(y, 7)) if 1e-9 < t < 1 - 1e-9 and 1e-9 < u < 1 - 1e-9 else None
hits = [(d, e, meet(d, e)) for d, e in combinations(D, 2) if meet(d, e)]
assert len({h[2] for h in hits}) == len(hits) == 126  # no three meet at one point
assert {frozenset(d + e) for d, e, _ in hits} == {frozenset(c) for c in combinations(range(9), 4)}  # the match, both ways
assert comb(9, 4) == 126 and 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 == 24 and 3024 // 24 == 126
pairs = list(combinations(D, 2))
apart = [q for q in pairs if not set(q[0]) & set(q[1])]
per_diag = sum(sum(d in h[:2] for h in hits) for d in D)
ex2 = {"A": 126, "B": len(apart), "C": per_diag, "D": len(pairs), "E": 3 * comb(9, 4)}
assert len(D) == 27 and ex2 == {"A": 126, "B": 216, "C": 252, "D": 351, "E": 378}
assert len(pairs) - len(apart) == 135 and len(apart) - len(hits) == 90

# ex3: 6 kids, two unnamed nonempty teams, kids may sit out
teams = {}
for w in product("RB-", repeat=6):
    r, b = [frozenset(i for i in range(6) if w[i] == c) for c in "RB"]
    teams.setdefault(frozenset((r, b)), []).append((r, b))
named = [t for v in teams.values() for t in v]
good = {k: v for k, v in teams.items() if all(v[0])}
assert len(named) == 3 ** 6 == 729
assert sum(not r for r, b in named) == sum(not b for r, b in named) == 64 == 2 ** 6
assert sum(not r or not b for r, b in named) == 127 == 64 + 64 - 1
assert sum(map(len, good.values())) == 602 == 729 - 127 and {len(v) for v in good.values()} == {2}
everyone = {k for k in good if sum(map(len, k)) == 6}
ex3 = {"A": len(everyone), "B": 2 * len(everyone), "C": len(good), "D": len(teams), "E": 602}
assert ex3 == {"A": 31, "B": 62, "C": 301, "D": 365, "E": 602}
assert 2 ** 6 - 2 == 62 and (729 - 1) // 2 + 1 == 365

# trap 1: digits going down / up
down = [n for n in range(100, 1000) if n // 100 > n // 10 % 10 > n % 10]
up = [n for n in range(100, 1000) if n // 100 < n // 10 % 10 < n % 10]
assert len(down) == comb(10, 3) == 120 and len(up) == comb(9, 3) == 84

# trap 2: square corners, two colours, turns
orb = {}
for c in product("RB", repeat=4):
    orb.setdefault(min(c[i:] + c[:i] for i in range(4)), set()).add(c)
assert sum(map(len, orb.values())) == 16 and len(orb) == 6 and 16 // 4 == 4
assert {k.count("R"): len(v) for k, v in orb.items() if k.count("R") in (0, 1, 3, 4)} == {0: 1, 1: 4, 3: 4, 4: 1}
assert sorted(len(v) for k, v in orb.items() if k.count("R") == 2) == [2, 4]

# trap 3 (on screen): three-digit numbers with at least one 7
none = sum("7" not in str(n) for n in range(100, 1000))
assert none == 8 * 9 * 9 == 648 and 900 - none == 252 == sum("7" in str(n) for n in range(100, 1000))

# challenge: split 9 kids into three unnamed teams of 3
def split(left):
    if not left:
        return 1
    return sum(split([k for k in left[1:] if k not in c]) for c in combinations(left[1:], 2))
assert split(list(range(9))) == 280 and comb(9, 3) == 84 and comb(6, 3) == 20 and 84 * 20 == 1680 and 1680 // 6 == 280
assert (1680 // 3, 1680 // 2) == (560, 840)

print("count something easier: all checks pass")

# ---- the drawn figures (geo.ts, the same arrays the scenes draw): drawn count = spoken count
import json, subprocess
from pathlib import Path
JS = """import * as g from './geo.ts';
console.log(JSON.stringify({dots: g.DOTS, fall: g.FALL, champ: g.CHAMP, cube: g.CUBE_E, on: g.CUBE_E.map(g.facesOf), faces: g.FACES,
 bv: g.BV, be: g.BE, bf: g.BF, gon: g.GON, diag: g.DIAG, hits: g.HITS, paint: g.PAINT, spot: g.SPOT}))"""
G = json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", JS],
                              cwd=Path(__file__).resolve().parent, capture_output=True, text=True, check=True).stdout)
assert len({tuple(d) for d in G["dots"]}) == 100
assert sorted(G["fall"] + [G["champ"]]) == list(range(100)) and len(G["fall"]) == 99  # each player loses once, but the champion
assert len(G["faces"]) == 6 and len(G["cube"]) == 12 and all(len(o) == 2 for o in G["on"])  # each edge lights up twice
assert len(G["bv"]) == 60 and {tuple(round(x, 5) + 0.0 for x in v) for v in G["bv"]} == {tuple(round(x, 5) + 0.0 for x in v) for v in V}
assert len(G["be"]) == 90 and [len(f) for f in G["bf"]] == [5] * 12 + [6] * 20
sides = [frozenset((f[i], f[i - 1])) for f in G["bf"] for i in range(len(f))]
assert len(sides) == 180 and all(sides.count(frozenset(e)) == 2 for e in G["be"])  # panels in order, 2 sides a seam
assert all(sum(v in f for f in G["bf"]) == 3 for v in range(60))
# the brief's corners, 14 px lower (clear of the chapter chip)
BRIEF = [(620, 140), (832, 217), (945, 413), (906, 635), (733, 780), (507, 780), (334, 635), (295, 413), (408, 217)]
assert all(dist(q, (r[0], r[1] + 14)) < 1.5 for q, r in zip(G["gon"], BRIEF)) and len(G["gon"]) == 9
assert {tuple(d) for d in G["diag"]} == {tuple(sorted(d)) for d in D} and len(G["diag"]) == 27
pts = [h["p"] for h in G["hits"]]
assert len(pts) == 126 and min(dist(a, b) for a, b in combinations(pts, 2)) > 3  # 126 dots drawn, all apart
drawn = {frozenset(h["c"]): h["p"] for h in G["hits"]}
for d, e, (x, y) in hits:  # each dot sits where its two diagonals really cross (P counts from the right, geo from the top, clockwise)
    a, b, c, q = [G["gon"][i] for i in (*d, *e)]
    hx, hy = drawn[frozenset(d + e)]
    for s, t in ((a, b), (c, q)):
        assert abs((t[0] - s[0]) * (hy - s[1]) - (t[1] - s[1]) * (hx - s[0])) / dist(s, t) < 1e-6
assert [p["n"] for p in G["paint"]] == [1, 4, 4, 2, 4, 1] and sum(p["n"] for p in G["paint"]) == 16
assert {min(tuple("BR"[x] for x in p["c"][i:] + p["c"][:i]) for i in range(4)) for p in G["paint"]} == set(orb)
assert G["spot"].count(1) == G["spot"].count(2) == G["spot"].count(0) == 2
print("count something easier: the drawn figures match the voice")
