import json, os
from itertools import combinations
from sympy import sqrt, Rational as F, simplify, expand, Matrix, cos, sin, pi, symbols, solve
BANK = "/home/brad/code/vnt/priv/quiz_banks/%s.json"
def bank(name, qid):
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    return next(walk(json.load(open(BANK % name))))
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SAID = " ".join(N["captions"].get(l, l) for s in N["scenes"] for l in s["lines"])
def said(*xs):
    for x in xs: assert x in SAID, x
def eq(a, b): assert simplify(expand(a - b)) == 0, (a, b)
def dist(p, q): return sqrt(sum((a - b) ** 2 for a, b in zip(p, q)))
def nearest(x, vals): return min(range(len(vals)), key=lambda i: abs(float(vals[i]) - float(x)))
q = bank("amc_practice_amc8_counting_template", "c1-515")
CH = [18, 24, 26, 28, 30]
assert q["choices"] == [rf"\({c}\)" for c in CH]
def count(n):
    """Brute force: every 3 lattice points of the rhombus (basis e1, e2 at 60 degrees) that form an equilateral triangle with
    sides along drawn directions. Returns {(size, 'up'|'down'): number} and the triangles."""
    pts = [(a, b) for a in range(n+1) for b in range(n+1)]
    out, tri = {}, []
    for t in combinations(pts, 3):
        ds = [(q_[0]-p[0], q_[1]-p[1]) for p, q_ in combinations(t, 2)]
        if not all(d[0] == 0 or d[1] == 0 or d[0] + d[1] == 0 for d in ds): continue
        L = {d[0]**2 + d[0]*d[1] + d[1]**2 for d in ds}
        if len(L) != 1: continue
        k = max(abs(c) for d in ds for c in d); bs = sorted(p[1] for p in t)
        way = "up" if bs[0] == bs[1] else "down"
        out[k, way] = out.get((k, way), 0) + 1; tri.append((t, k, way))
    return out, tri
c, tri = count(3)
assert c == {(1, "up"): 9, (1, "down"): 9, (2, "up"): 4, (2, "down"): 4, (3, "up"): 1, (3, "down"): 1}
assert sum(c.values()) == 28 == CH[q["correct_index"]] == 18 + 8 + 2
# three up and three down in each row; side-two ups sit on the bottom line or the next, two spots on each
for r in range(3):
    for w in ("up", "down"): assert sum(1 for t, k, y in tri if k == 1 and y == w and min(p[1] for p in t) == r) == 3
low = [min(p[1] for p in t) for t, k, y in tri if (k, y) == (2, "up")]; assert sorted(low) == [0, 0, 1, 1]
# half a turn swaps ups and downs
S = {(frozenset(t), k, y) for t, k, y in tri}
assert {(frozenset((3-a, 3-b) for a, b in t), k, {"up": "down", "down": "up"}[y]) for t, k, y in S} == S
# solution 2: each triangle lies in exactly one same-size leaning rhombus, one up + one down in each
box = {}
for t, k, y in tri: box.setdefault((k, min(p[0] for p in t), min(p[1] for p in t)), []).append(y)
assert all(sorted(v) == ["down", "up"] for v in box.values())
assert [sum(1 for b in box if b[0] == k) for k in (1, 2, 3)] == [9, 4, 1] and len(box) == 14
# traps
assert c[1, "up"] + c[1, "down"] == 18; assert 28 - 2 == 26; assert 18 + c[2, "up"] + 2 == 24; assert 30 // 2 == 15 > 14
# variant
v, _ = count(4); assert v[1, "up"] + v[1, "down"] == 32
assert [v[k, "up"] for k in (1, 2, 3, 4)] == [16, 9, 4, 1] and sum(v.values()) == 60
said("Twenty-eight triangles!", "Sixty triangles!", "That's choice D")
print("ok")
