"""Brute-force checks for every number in narration.json. Run from anywhere."""
import json
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def ways(balls, cap, boxes=4):
    return [t for t in product(range(cap + 1), repeat=boxes) if sum(t) == balls]


# question
fit = ways(10, 4)
ties = [t for t in fit if t[0] == t[1]]
wins = [t for t in fit if t[0] > t[1]]
assert (len(fit), len(ties), len(wins)) == (68, 12, 28)
assert (4, 1, 2, 3) in wins

# solution 1: first team's total -> (box 1 ahead, other team's splits)
table = {}
for s in range(11):
    a = [p for p in ways(s, 4, 2) if p[0] > p[1]]
    if ways(s, 4, 2) and ways(10 - s, 4, 2):
        table[s] = (a, ways(10 - s, 4, 2))
assert {s: (len(a), len(b)) for s, (a, b) in table.items()} == {
    2: (1, 1), 3: (2, 2), 4: (2, 3), 5: (2, 4), 6: (1, 5), 7: (1, 4), 8: (0, 3)}
assert sorted(table[4][0]) == [(3, 1), (4, 0)] and sorted(table[4][1]) == [(2, 4), (3, 3), (4, 2)]
assert [len(a) * len(b) for a, b in table.values()] == [1, 4, 6, 8, 5, 4, 0]
assert 1 + 4 + 6 + 8 + 5 + 4 == 28

# solution 2: share the 6 empties, drop boxes with 5+
free = [t for t in product(range(7), repeat=4) if sum(t) == 6]
assert len(free) == comb(9, 3) == 9 * 8 * 7 // 6 == 84
for i in range(4):
    assert sum(t[i] >= 5 for t in free) == 4
assert not any(sum(e >= 5 for e in t) > 1 for t in free)
assert 84 - 4 * 4 == 68
assert [sum(t[0] == k for t in ties) for k in range(5)] == [0, 1, 3, 5, 3]
assert (68 - 12) // 2 == 28
assert sorted((b, a, c, d) for a, b, c, d in wins) == sorted(t for t in fit if t[0] < t[1])

# traps
assert (68 // 2, 28 + 12, 68 - 12, len(fit)) == (34, 40, 56, 68)

# variant: 8 balls, at most 3 each
v = ways(8, 3)
vt = [t for t in v if t[0] == t[1]]
free = [t for t in product(range(5), repeat=4) if sum(t) == 4]
assert len(free) == comb(7, 3) == 35 and sum(max(t) >= 4 for t in free) == 4
assert len(v) == 31 and [sum(t[0] == k for t in vt) for k in range(4)] == [0, 1, 3, 3]
assert sum(t[0] > t[1] for t in v) == (31 - 7) // 2 == 12

# script limits
n = json.loads((HERE / "narration.json").read_text())
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(n["title"]) <= 60 and n["title"] == meta["title"]
assert set(n["captions"]) <= set(lines)

# the bank, when this machine has it
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        kids = o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()
        if isinstance(o, dict) and o.get("id") == "c2-046" and "prompt" in o:
            return o
        return next((r for r in map(find, kids) if r), None)
    q = find(json.loads(bank.read_text()))
    assert "28" in q["choices"][q["correct_index"]]
print("ok", len(lines), "lines")
