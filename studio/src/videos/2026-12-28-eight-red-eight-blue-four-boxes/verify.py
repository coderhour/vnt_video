"""verify.py for amc_practice_amc10_counting_template:c1-287 (2026-12-28-eight-red-eight-blue-four-boxes).

8 identical red + 8 identical blue balls into 4 different boxes, exactly 4 per box: 85 (choice B, index 1).
Variant: 6 red + 10 blue -> 68. Every number the narration states is checked below.
"""
import json, subprocess
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
q = json.loads(subprocess.run(
    ["python3", str(ROOT / ".claude/skills/math-explainer/scripts/pick_question.py"), "--show",
     "amc_practice_amc10_counting_template:c1-287"], capture_output=True, text=True, cwd=ROOT, check=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [35, 85, 91, 125, 165] and q["correct_index"] == 1


def fills(red, blue, boxes=4, each=4):
    """Brute force: (reds per box, blues per box), both colors chosen independently, then every condition tested."""
    reds = [r for r in product(range(each + 1), repeat=boxes) if sum(r) == red]
    blues = [b for b in product(range(each + 1), repeat=boxes) if sum(b) == blue]
    return [(r, b) for r in reds for b in blues if all(x + y == each for x, y in zip(r, b))]


def free(red, boxes=4):
    """Red splits with no limit per box."""
    return [r for r in product(range(red + 1), repeat=boxes) if sum(r) == red]


ways = fills(8, 8)
assert len(ways) == 85 == choices[1]

# asked / sol1-forced / sol1-limit
assert 4 * 4 == 16 == 8 + 8 and 16 - 8 == 8 and 4 - 1 == 3 and 4 - 5 == -1
assert len({r for r, _ in ways}) == 85 and all(b == tuple(4 - x for x in r) for r, b in ways)

# sol1-pair: ways for one pair of boxes to hold s reds
pair = {s: [(a, s - a) for a in range(5) if 0 <= s - a <= 4] for s in range(9)}
p = [len(pair[s]) for s in range(9)]
assert p == [1, 2, 3, 4, 5, 4, 3, 2, 1] == p[::-1]
assert pair[1] == [(0, 1), (1, 0)] and pair[2] == [(0, 2), (1, 1), (2, 0)]
assert pair[4][0] == (0, 4) and pair[4][-1] == (4, 0)
assert pair[5][0] == (1, 4) and pair[5][-1] == (4, 1) and pair[8] == [(4, 4)]

# sol1-join: left pair s, right pair 8 - s
assert 8 - 3 == 5 and p[3] * p[5] == 16 == sum(r[0] + r[1] == 3 for r, _ in ways)
squares = [p[s] * p[8 - s] for s in range(9)]
assert squares == [1, 4, 9, 16, 25, 16, 9, 4, 1]
assert sum(squares[:4]) == 30 == sum(squares[5:]) and 30 + 25 + 30 == 85

# sol2
allr = free(8)
assert 8 + 3 == 11 and 11 * 10 * 9 // 6 == comb(11, 3) == len(allr) == 165 and 3 * 2 * 1 == 6
for i in range(4):
    assert sum(r[i] >= 5 for r in allr) == 20 == comb(6, 3)
assert 8 - 5 == 3 and 3 + 3 == 6 and 6 * 5 * 4 // 6 == 20 and len(free(3)) == 20
assert not any(sum(x >= 5 for x in r) >= 2 for r in allr) and 5 + 5 == 10 > 8
assert 4 * 20 == 80 == sum(max(r) >= 5 for r in allr) and 165 - 80 == 85

# traps
assert (8, 0, 0, 0) in allr and 4 - 8 == -4              # 165
assert 165 - 2 * 20 == 125                               # bad ways of only two boxes removed (bank note)
assert comb(4, 2) == 6 and 165 - 80 + 6 == 91            # adds back one per pair of boxes
assert sum(min(r) >= 1 for r in allr) == 35 == comb(7, 3)  # no limit, every box at least one red

# variant: 6 red + 10 blue
v = fills(6, 10)
assert len(v) == 68 and 6 + 10 == 16
v6 = free(6)
assert 6 + 3 == 9 and comb(9, 3) == 84 == len(v6)
for i in range(4):
    assert sum(r[i] >= 5 for r in v6) == 4 == len(free(1))
assert 6 - 5 == 1 and 4 * 4 == 16 == sum(max(r) >= 5 for r in v6) and 84 - 16 == 68
assert sum(p[s] * p[6 - s] for s in range(7)) == 68      # pair method agrees
assert 68 not in choices

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)

print("all checks pass: answer 85 (choice B), variant 68,", len(lines), "lines")
