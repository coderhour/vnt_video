"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def rects(rows, cols):
    """(top, bottom, left, right) grid lines, top row first."""
    return [(t, b, l, r) for t, b in combinations(range(rows + 1), 2) for l, r in combinations(range(cols + 1), 2)]


def held(rec, rows, cols):
    t, b, l, r = rec
    return frozenset((y, x) for y in (0, rows - 1) for x in (0, cols - 1) if t <= y < b and l <= x < r)


def analyse(rows, cols):
    hs = [held(q, rows, cols) for q in rects(rows, cols)]
    corners = [(y, x) for y in (0, rows - 1) for x in (0, cols - 1)]
    sums = [[sum(set(g) <= h for h in hs) for g in combinations(corners, k)] for k in (1, 2, 3, 4)]
    exact = [sum(len(h) == k for h in hs) for k in range(5)]
    return len(hs), sums, exact


def touching(n):
    """blocks of consecutive rows among n: (all, staying inside, touching an outside row)"""
    bl = list(combinations(range(n + 1), 2))
    inside = [q for q in bl if q[0] > 0 and q[1] < n]
    return len(bl), len(inside), len(bl) - len(inside)


# main question
total, (one, two, three, four), exact = analyse(4, 4)
assert total == 100 and 4 + 3 + 2 + 1 == 10
assert one == [16] * 4 and sum(one) == 64
assert sorted(two) == [1, 1, 4, 4, 4, 4] and sum(two) == 18 and 64 - 18 == 46
assert three == [1] * 4 and four == [1]
assert 46 + 4 - 1 == 49 == total - exact[0] and exact[0] == 51
assert exact == [51, 36, 12, 0, 1]
assert 4 - 6 == -2 and 4 - 6 + 4 - 1 == 1  # whole grid counted once
assert touching(4) == (10, 3, 7) and 7 * 7 == 49
# catches a corner <=> row block AND column block both touch the outside
for R, C in ((4, 4), (3, 5)):
    for q in rects(R, C):
        assert bool(held(q, R, C)) == ((q[0] == 0 or q[1] == R) and (q[2] == 0 or q[3] == C))

# traps, over 100
traps = {"A": 100 - 64, "B": 46 + 1, "C": 49, "D": 64 - 12, "E": 64}
assert traps["A"] == exact[1] == 4 * 9 and exact[2] == 4 * (4 - 1) and 52 - 3 == 49 and 46 + 3 == 49
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json").read_text())


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c1-354" and "prompt" in x:
            return x
        x = list(x.values())
    if isinstance(x, list):
        for v in x:
            if (hit := find(v)):
                return hit


q = find(bank)
choices = [F(*map(int, c.split("frac{")[1].split("}\\)")[0].split("}{"))) for c in q["choices"]]
assert choices == [F(traps[k], 100) for k in "ABCDE"]
assert q["correct_index"] == 2 and choices[2] == F(total - exact[0], total)

# variant: 3 rows, 5 columns
vt, vs, ve = analyse(3, 5)
assert touching(3) == (6, 1, 5) and touching(5) == (15, 6, 9)
assert 3 + 2 + 1 == 6 and 5 + 4 + 3 + 2 + 1 == 15
assert vt == 90 == 6 * 15 and vt - ve[0] == 45 == 5 * 9 and F(45, 90) == F(1, 2)
s1, s2, s3, s4 = map(sum, vs)
assert (s1, s2, s3, s4) == (60, 18, 4, 1) and s1 - s2 + s3 - s4 == 45

# script size
nar = HERE / "narration.json"
if nar.exists():
    d = json.loads(nar.read_text())
    lines = [l for s in d["scenes"] for l in s["lines"]]
    assert len(lines) <= 60, len(lines)
    assert set(d["captions"]) <= set(lines)  # overrides are keyed by exact line text
    assert max(len(d["captions"].get(l, l)) for l in lines) <= 105
    print(len(lines), "lines")
meta = ROOT / "videos" / HERE.name / "meta.json"
if meta.exists():
    assert len(json.loads(meta.read_text())["title"]) <= 60
print("all checks passed: 49/100, variant 1/2")
