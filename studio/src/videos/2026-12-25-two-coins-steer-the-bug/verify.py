"""Checks every number in 2026-12-25-two-coins-steer-the-bug by brute force. Run: python3 verify.py"""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
STEP = {"N": (0, 1), "S": (0, -1), "E": (1, 0), "W": (-1, 0)}


def end(route):
    return tuple(sum(STEP[s][k] for s in route) for k in (0, 1))


# the question: all 4^8 routes
R = list(product("NSEW", repeat=8))
ends = Counter(map(end, R))
home = [r for r in R if end(r) == (0, 0)]
assert len(R) == 4**8 == 65536 and len(home) == 4900 == 70 * 70
ANS = F(4900, 65536)
assert ANS == F(1225, 16384)
def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c2-081":
            return x
        x = list(x.values())
    return next((h for v in x if (h := find(v))), None) if isinstance(x, list) else None
q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text()))
assert q["correct_index"] == 1 and "1225}{16384" in q["choices"][1]

# hook: home is the single most likely spot; the runners-up are the four diagonal neighbours
top = ends.most_common(6)
assert top[0] == ((0, 0), 4900) and {p for p, n in top[1:5]} == {(1, 1), (1, -1), (-1, 1), (-1, -1)}
assert [n for _, n in top[1:]] == [3920] * 4 + [3136]
assert all((x + y) % 2 == 0 and abs(x) + abs(y) <= 8 for x, y in ends) and len(ends) == 81

# solution 1: cases by the number of north-south pairs
cases = Counter(r.count("N") for r in home)
assert [cases[k] for k in range(5)] == [70, 1120, 2520, 1120, 70]
assert 8 * 7 * 6 * 5 == 1680 and 1680 // 24 == 70 == comb(8, 4)
assert 8 * 7 == 56 and 6 * 5 * 4 // 6 == 20 == comb(6, 3) and 56 * 20 == 1120
assert 4 * 3 // 2 == 6 == comb(4, 2) and 70 * 6 * 6 == 2520

# solution 2: blue half move (NE + / SW -) and orange half move (NW + / SE -)
h = F(1, 2)
BLUE = {1: (h, h), -1: (-h, -h)}
ORANGE = {1: (-h, h), -1: (h, -h)}
SPLIT = {"N": (1, 1), "E": (1, -1), "S": (-1, -1), "W": (-1, 1)}
assert len(set(SPLIT.values())) == 4
for s, (b, o) in SPLIT.items():
    assert tuple(BLUE[b][k] + ORANGE[o][k] for k in (0, 1)) == STEP[s]
for r in R:
    b, o = (sum(SPLIT[s][k] for s in r) for k in (0, 1))
    assert (b == 0 and o == 0) == (end(r) == (0, 0))
assert sum(sum(f) == 0 for f in product((1, -1), repeat=8)) == 70 and 2**8 == 256
assert F(70, 256) == F(35, 128) and F(35, 128) ** 2 == ANS
assert max(comb(8, k) for k in range(9)) == 70 > comb(8, 3)  # an even split is the likeliest

# wrong choices
assert F(35, 128) * F(1, 4) == F(35, 512) and F(35, 128) > F(1, 4)   # A
assert F(35, 128) * F(comb(6, 3), 2**6) == F(175, 2048)              # C
assert 2 * ANS == F(1225, 8192)                                      # D
assert F(70, 256) == F(35, 128)                                      # E

# variant: 4 steps, end two units east
V = [r for r in product("NSEW", repeat=4) if end(r) == (2, 0)]
assert len(V) == 16 and F(16, 256) == F(1, 16) == F(comb(4, 1), 2**4) ** 2
assert all(sum(SPLIT[s][0] == 1 for s in r) == 3 and sum(SPLIT[s][1] == -1 for s in r) == 3 for r in V)

# example routes drawn in the brief
assert end("ENNWWSSE") == (0, 0) and end("ENES") == (2, 0)
assert [SPLIT[s][0] for s in "ENNWWSSE"] == [1, 1, 1, -1, -1, -1, -1, 1]
assert [SPLIT[s][1] for s in "ENNWWSSE"] == [-1, 1, 1, 1, 1, -1, -1, -1]
assert end("EEEEWWWW") == end("NSEENWWS") == end("NS") == (0, 0) and end("NENES") == (2, 1)

# script and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert all(k in lines for k in n["captions"])
assert all(len(n["captions"].get(l, l)) <= 110 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 110]
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and "\n0:00 The question\n" in m["description"]
print("all checks pass:", len(lines), "lines,", len(m["title"]), "title chars")
