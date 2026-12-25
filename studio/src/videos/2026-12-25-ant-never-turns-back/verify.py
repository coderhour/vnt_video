"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# cube: corners as 3-bit numbers, B/D/E next to A, G opposite A
CUBE = dict(zip("ABDCEFHG", range(8)))
cube = {p: [q for q in CUBE if bin(CUBE[p] ^ CUBE[q]).count("1") == 1] for p in CUBE}
prism = {"P": "QRS", "Q": "PRT", "R": "PQU", "S": "TUP", "T": "SUQ", "U": "STR"}


def walks(g, n, s):
    r = [s]
    for _ in range(n):
        r = [p + q for p in r for q in g[p[-1]] if len(p) < 2 or q != p[-2]]
    return r


W = [w for w in walks(cube, 6, "A") if w[-1] == "A"]
assert len(W) == 30
assert all("A" not in w[1:-1] for w in W)  # never home early

# Solution 1
diff = [w for w in W if w[1] != w[-2]]
same = [w for w in W if w[1] == w[-2]]
assert len(diff) == 24 and len(same) == 6
assert set(Counter((w[1], w[-2]) for w in diff).values()) == {4}
assert len({(w[1], w[-2]) for w in diff}) == 6
assert {w[1:-1] for w in diff if w[1] == "B" and w[-2] == "D"} == {"BCGHD", "BFEHD", "BFGHD", "BFGCD"}
assert {w for w in same if w[1] == "B"} == {"ABCGFBA", "ABFGCBA"}
assert all(len(set(w[:-1])) == 6 for w in diff)  # case one = the loops that repeat no corner
assert not any(w[:4] == "ABCD" and w[-2] in "BD" for w in W)  # C then D is dead for these two endings
assert {frozenset(cube["B"]) & frozenset(cube["D"])} == {frozenset("AC")}

# Solution 2
H = walks(cube, 3, "A")
assert len(H) == 12
assert Counter(h[-1] for h in H) == {"G": 6, "B": 2, "D": 2, "E": 2}
assert Counter(w[-1] for w in walks(cube, 2, "A")) == {"C": 2, "F": 2, "H": 2}
assert Counter(h[-2] for h in H if h[-1] == "G") == {"C": 2, "F": 2, "H": 2}
pairs = [(p, q) for p in H for q in H if p[-1] == q[-1] and p[-2] != q[-2]]
assert Counter(p[-1] for p, _ in pairs) == {"G": 24, "B": 2, "D": 2, "E": 2}
assert {p + q[-2::-1] for p, q in pairs} == set(W)
assert all(w[3] == "G" for w in same)
assert {h for h in H if h[-1] == "B"} == {"ADCB", "AEFB"}

# choices: A 12, B 18, C 24, D 30, E 36
loops = {frozenset(frozenset(e) for e in zip(w, w[1:])) for w in diff}
assert (len(loops), len(loops) + len(same), len(diff), len(W), 6 * 6) == (12, 18, 24, 30, 36)
bank = ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-059":
                return o
            o = o.values()
        elif not isinstance(o, list):
            return None
        return next((f for f in map(find, o) if f), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(30\)"

# variant
V = [w for w in walks(prism, 5, "P") if w[-1] == "P"]
vd = [w for w in V if w[1] != w[-2]]
assert len(V) == 12 and len(vd) == 10
assert set(V) - set(vd) == {"PSTUSP", "PSUTSP"}
by = lambda a, b: {w[1:-1] for w in vd if (w[1], w[-2]) == (a, b)}
assert by("Q", "R") == {"QTUR"}
assert by("Q", "S") == {"QTUS", "QRUS"}
assert by("R", "S") == {"RUTS", "RQTS"}

# figures: no corner on another corner, or on an edge that isn't its own
cs = {n: (180 + 400 * (x + .42 * y), 720 - 400 * (z + .3 * y))
      for n, v in CUBE.items() for x, y, z in [(v & 1, v >> 1 & 1, v >> 2 & 1)]}
ps = {"P": (520, 700), "Q": (920, 700), "R": (760, 560), "S": (520, 360), "T": (920, 360), "U": (760, 220)}


def dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.dist(p, (a[0] + t * dx, a[1] + t * dy))


for g, s in ((cube, cs), (prism, ps)):
    for a in g:
        for b in g[a]:
            assert all(dist(s[c], s[a], s[b]) > 40 for c in g if c not in (a, b)), (a, b)

# script shape and title
sc = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for s in sc for l in s["lines"]]
assert len(lines) <= 60
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print(f"all checks pass: answer 30 (D), variant 12, {len(lines)} lines, title {len(meta['title'])} chars")
