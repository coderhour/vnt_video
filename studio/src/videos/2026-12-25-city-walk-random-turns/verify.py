"""Checks every number in 2026-12-25-city-walk-random-turns by brute force. Run: python3 verify.py"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def rows(r, u):
    n = r + u
    for ups in combinations(range(n), u):
        yield "".join("U" if i in ups else "R" for i in range(n))


turns = lambda p: sum(a != b for a, b in zip(p, p[1:]))
avg = lambda ps: F(sum(map(turns, ps)), len(ps))

# the question
P = list(rows(6, 4))
assert len(P) == 210 and avg(P) == F(24, 5)
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json").read_text())
def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c1-317":
            return x
        x = list(x.values())
    return next((h for v in x if (h := find(v))), None) if isinstance(x, list) else None
q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(\frac{24}{5}\)" and q["correct_index"] == 2
assert (min(map(turns, P)), max(map(turns, P))) == (1, 8)
assert turns("RRRUURRRUU") == 3 and turns("RRRRRRUUUU") == 1 and turns("RURURURURR") == 8
assert all(p in P for p in ("RRRUURRRUU", "RRRRRRUUUU", "RURURURURR"))

# tiny map
T = list(rows(2, 1))
assert sorted(T) == ["RRU", "RUR", "URR"] and [turns(p) for p in ("RRU", "RUR", "URR")] == [1, 2, 1]
assert avg(T) == F(4, 3) == F(2, 3) + F(2, 3)
for i in (0, 1):
    assert sum(p[i] != p[i + 1] for p in T) == 2
assert sum(turns(p) == 2 for p in T) != F(2, 3) ** 2 * 3  # the two checkpoints do affect each other

# solution 1: the same chance at each of the nine checkpoints
for i in range(9):
    assert F(sum(p[i:i + 2] == "RU" for p in P), 210) == F(6, 10) * F(4, 9) == F(24, 90)
    assert F(sum(p[i:i + 2] == "UR" for p in P), 210) == F(4, 10) * F(6, 9) == F(24, 90)
assert F(48, 90) == F(8, 15) and 9 * F(8, 15) == F(72, 15) == F(24, 5) < 5

# solution 2: named cards
places = list(combinations(range(10), 2))
assert len(places) == 45 == 10 * 9 // 2 and sum(b - a == 1 for a, b in places) == 9
assert F(9, 45) == F(1, 5) and 6 * 4 * F(1, 5) == F(24, 5)
# the same idea on every order of 2+1 named cards
o = list(permutations(["R1", "R2", "U1"]))
assert F(sum(abs(p.index("R1") - p.index("U1")) == 1 for p in o), len(o)) * 2 == F(4, 3)

# wrong choices
assert 9 * F(24, 90) == F(12, 5)                                   # A: only right then up
assert 9 * 2 * F(6, 10) * F(4, 10) == F(108, 25) == 9 * F(48, 100)  # B: second card ignores the first
assert 10 * F(8, 15) == F(16, 3)                                   # D: ten checkpoints
assert 2 * F(24, 5) == F(48, 5) > 9                                # E: double, more than nine

# variant: 5 red (R), 3 blue (U)
V = list(rows(5, 3))
assert len(V) == comb(8, 3) and avg(V) == F(15, 4) < 4
assert F(5, 8) * F(3, 7) == F(3, 8) * F(5, 7) == F(15, 56) and 2 * F(15, 56) == F(15, 28) and 7 * F(15, 28) == F(15, 4)
assert F(7, 28) == F(1, 4) and 15 * F(1, 4) == F(15, 4)
assert turns("RURRRUUR") == 4 and "RURRRUUR" in V                    # example row drawn on the variant card

# script and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert all(k in lines for k in n["captions"]), [k for k in n["captions"] if k not in lines]
assert all(len(n["captions"].get(l, l)) <= 115 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 115]
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"] and "\n0:00 The question\n" in m["description"]
print("all checks pass:", len(lines), "lines")
