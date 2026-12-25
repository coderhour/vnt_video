"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from collections import Counter
from itertools import combinations, combinations_with_replacement, permutations
from math import comb, isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
P = [(x, y) for x in range(3) for y in range(3)]
d2 = lambda a, b: (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
area2 = lambda a, b, c: abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))
tag = lambda t: tuple(sorted(d2(a, b) for a, b in combinations(t, 2)))
tris = [t for t in combinations(P, 3) if area2(*t)]
T = Counter(map(tag, tris))

# main answer
SHAPES = {(1,1,2), (1,2,5), (1,4,5), (1,5,8), (2,2,4), (2,5,5), (4,4,8), (4,5,5)}
assert set(T) == SHAPES and len(T) == 8
assert {d2(a, b) for a, b in combinations(P, 2)} == {1, 2, 4, 5, 8}
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-105": return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert "8" in q["choices"][q["correct_index"]] and q["correct_index"] == 0

# independent check: congruence by actual rigid motion on a small set (translate + 8 grid symmetries
# is not enough in general, so also show tags separate/merge exactly the orbits here)
def canon(t):
    out = []
    for f in (lambda x, y: (x, y), lambda x, y: (-y, x), lambda x, y: (-x, -y), lambda x, y: (y, -x),
              lambda x, y: (-x, y), lambda x, y: (y, x), lambda x, y: (x, -y), lambda x, y: (-y, -x)):
        s = [f(*p) for p in t]; mx = min(p[0] for p in s); my = min(p[1] for p in s)
        out.append(tuple(sorted((x - mx, y - my) for x, y in s)))
    return min(out)
assert len({canon(t) for t in tris}) == 8

# solution 1: third dot for each fixed side; None = straight line
def third(a, b, smallest):
    r = {}
    for p in P:
        if p in (a, b): continue
        if not area2(a, b, p): r[p] = None
        elif tag((a, b, p))[0] == smallest: r[p] = tag((a, b, p))
    return r
assert third((0,0), (1,0), 1) == {(2,0): None, (0,1): (1,1,2), (1,1): (1,1,2), (2,1): (1,2,5),
                                (0,2): (1,4,5), (1,2): (1,4,5), (2,2): (1,5,8)}
assert set(third((1,0), (1,1), 1).values()) == {None, (1,1,2), (1,2,5)}
assert third((0,0), (1,1), 2) == {(2,2): None, (2,0): (2,2,4), (0,2): (2,2,4)}
assert third((1,0), (0,1), 2) == {(2,1): (2,2,4), (1,2): (2,2,4), (2,2): (2,5,5)}
assert third((0,0), (2,0), 4) == {(1,0): None, (0,2): (4,4,8), (2,2): (4,4,8), (1,2): (4,5,5)}
assert third((1,0), (1,2), 4) == {(1,1): None}
assert [sum(s[0] == k for s in T) for k in (1, 2, 4, 5, 8)] == [4, 2, 2, 0, 0]
for p in P:  # dots with d2 >= 5 from one dot are always closer than that to each other
    far = [q for q in P if d2(p, q) >= 5]
    assert all(d2(a, b) < 5 for a, b in combinations(far, 2))

# solution 2: smallest upright box
box = {}
for t in tris:
    xs, ys = zip(*t); w, h = max(xs) - min(xs), max(ys) - min(ys)
    box.setdefault(tuple(sorted((w, h), reverse=True)), set()).add(tag(t))
    assert any(p[0] in (min(xs), max(xs)) and p[1] in (min(ys), max(ys)) for p in t)
assert box == {(1,1): {(1,1,2)}, (2,1): {(1,2,5), (1,4,5), (2,2,4)},
               (2,2): {(4,4,8), (1,5,8), (4,5,5), (2,5,5)}}
O = (0, 0)
assert {tag((O, (2,2), p)) for p in P if area2(O, (2,2), p)} == {(4,4,8), (1,5,8)}
assert {tag((O, r, u)) for r in [(2,0), (2,1)] for u in [(0,2), (1,2)]} == {(4,4,8), (4,5,5), (2,5,5)}

# traps
assert comb(9, 3) == 84 and len(tris) == 76 and 84 - 76 == 8
assert T[(1,1,2)] == 16
assert len(list(combinations_with_replacement([1, 2, 4, 5, 8], 3))) == 35
assert 1 + 1 < sqrt(8)
scalene = {s for s in T if len(set(s)) == 3}
assert scalene == {(1,2,5), (1,4,5), (1,5,8)} and 8 + len(scalene) == 11

# variant: regular hexagon + center, squared distances S=1, M=3, L=4 (coords doubled/√3 scaled)
H = [(2,0), (1,1), (-1,1), (-2,0), (-1,-1), (1,-1), (0,0)]       # x in halves, y in √3/2
h2 = lambda a, b: ((a[0] - b[0]) ** 2 + 3 * (a[1] - b[1]) ** 2) // 4
V = Counter(tuple(sorted(h2(a, b) for a, b in combinations(t, 2))) for t in combinations(H, 3) if area2(*t))
assert set(V) == {(1,1,1), (1,1,3), (1,3,4), (3,3,3)} and len(V) == 4
C = lambda *i: tuple(sorted(h2(H[a], H[b]) for a, b in combinations(i, 2)))
assert C(6,0,1) == (1,1,1) and C(6,0,2) == (1,1,3) == C(0,1,2) and C(0,2,4) == (3,3,3) and C(0,1,3) == (1,3,4)
assert not area2(H[6], H[0], H[3])

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 125, (len(lines), max(lines, key=len))
print("ok:", len(lines), "lines; shapes", dict(T), "variant", dict(V))
