"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# corners in walking order: front left, front right, back right, back left; bottom 0-3, top 4-7 (i + 4 is above i)
XYZ = [(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0), (0, 0, 1), (1, 0, 1), (1, 1, 1), (0, 1, 1)]
BOTTOM, TOP, FRONT, RIGHT, BACK, LEFT = [0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 4, 5], [1, 2, 5, 6], [2, 3, 6, 7], [3, 0, 7, 4]
FACES = [BOTTOM, FRONT, RIGHT, BACK, LEFT, TOP]
assert sorted(map(sorted, FACES)) == sorted([i for i in range(8) if XYZ[i][ax] == v] for ax in range(3) for v in (0, 1))
EDGES = [e for e in combinations(range(8), 2) if sum(a != b for a, b in zip(XYZ[e[0]], XYZ[e[1]])) == 1]
assert len(EDGES) == 12
even = lambda p, fs: all(sum(p[i] for i in f) % 2 == 0 for f in fs)
ALL = list(product((0, 1), repeat=8))
good = [p for p in ALL if even(p, FACES)]
assert len(ALL) == 256 and len(good) == 16

# solution 1: 8 bottoms, each with exactly its copy and its flip; left and top never cut anything
bottoms = [b for b in product((0, 1), repeat=4) if sum(b) % 2 == 0]
flip = lambda b: tuple(1 - x for x in b)
assert len(bottoms) == 8
assert set(good) == {b + t for b in bottoms for t in (b, flip(b))}
assert [sum(even(p, FACES[:k]) for p in ALL) for k in range(7)] == [256, 128, 64, 32, 16, 16, 16]
EX = (1, 0, 0, 1)
assert EX in bottoms and flip(EX) == (0, 1, 1, 0)

# solution 2: by number of ones
by = {k: [p for p in good if sum(p) == k] for k in range(9)}
assert {k: len(v) for k, v in by.items() if v} == {0: 1, 4: 14, 8: 1}
for a, b in combinations(range(8), 2):  # any two corners: some face holds exactly one of them
    assert any((a in f) != (b in f) for f in FACES)
for pair in [(0, 1), (0, 5), (0, 6)]:  # the 3 drawn pairs: always the right face
    assert sum(i in RIGHT for i in pair) == 1
assert sum(i not in (0, 1) for i in RIGHT) == 3  # six ones, zeros at front-bottom edge
full = [p for p in by[4] if any(all(p[i] for i in f) for f in FACES)]
edge = [p for p in by[4] if p not in full and any(p[a] and p[b] for a, b in EDGES)]
check = [p for p in by[4] if not any(p[a] and p[b] for a, b in EDGES)]
assert (len(full), len(edge), len(check)) == (6, 6, 2) and 1 + 1 + 6 + 6 + 2 == 16
for p in edge:  # exactly two edges of ones, opposite through the centre
    es = [e for e in EDGES if p[e[0]] and p[e[1]]]
    assert len(es) == 2 and {tuple(1 - c for c in XYZ[i]) for i in es[0]} == {XYZ[i] for i in es[1]}
assert EX + EX in full and EX + flip(EX) in edge
assert [sum((EX + EX)[i] for i in f) for f in (BOTTOM, FRONT, RIGHT, BACK, LEFT, TOP)] == [2, 2, 0, 2, 4, 2]
assert all(sum(p[i] for i in f) == 2 for p in edge + check for f in FACES)

# traps: A all equal, B six halvings, C bottom only, E a second free top corner
assert sum(len(set(p)) == 1 for p in good) == 2
assert 256 // 2 ** 6 == 4 and len(bottoms) == 8 and len(bottoms) * 2 * 2 == 32

# variant: triangular prism
PF = [[0, 1, 2], [3, 4, 5], [0, 1, 3, 4], [1, 2, 4, 5], [2, 0, 5, 3]]
sides = [p for p in product((0, 1), repeat=6) if even(p, [PF[0]] + PF[2:])]
V = [p for p in sides if even(p, [PF[1]])]
assert len(V) == 4 and len(sides) == 8 and all(p[3:] == p[:3] for p in V)
assert all(sum(p[3:]) % 2 for p in sides if p[3:] != p[:3])
assert {p[:3] for p in V} == {(0, 0, 0), (1, 1, 0), (1, 0, 1), (0, 1, 1)}

# figures: no label disc (r 40) touches another disc or an edge it isn't on
def clear(pts, edges, r=40):
    for i, (x, y) in enumerate(pts):
        assert all(((x - a) ** 2 + (y - b) ** 2) ** .5 > 2 * r + 20 for j, (a, b) in enumerate(pts) if j != i)
        for a, b in edges:
            if i in (a, b):
                continue
            (x1, y1), (x2, y2) = pts[a], pts[b]
            t = max(0, min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)))
            assert ((x - x1 - t * (x2 - x1)) ** 2 + (y - y1 - t * (y2 - y1)) ** 2) ** .5 > r + 10, (i, a, b)
clear([(300 + 340 * x + 170 * y, 760 - 130 * y - 340 * z) for x, y, z in XYZ], EDGES)
clear([(300, 760), (700, 760), (560, 630), (300, 420), (700, 420), (560, 290)],
      [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5), (0, 3), (1, 4), (2, 5)])

# bank, script, meta
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-010":
                return o
            o = list(o.values())
        return next((x for x in map(find, o) if x), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == "\\(16\\)" and "vertices of a cube" in q["prompt"]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 105
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "16" not in meta["title"] and "\n0:00 The question\n" in meta["description"]
print("all checks passed:", len(lines), "lines")
