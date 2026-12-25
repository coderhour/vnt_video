"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sols(k, end, hole):
    # Outside [min(k, end), max(k, end)] both factors share a sign, so +-200 covers every solution for |k| <= 100.
    return [x for x in range(-200, 201) if x != hole and F((x - k) * (x - end), (x - hole) ** 2) <= 0]


KS = range(-100, 101)

# Main question
assert [k for k in KS if len(sols(k, 12, 6)) == 5] == [8, 16]
assert sols(8, 12, 6) == [8, 9, 10, 11, 12] and sols(16, 12, 6) == [12, 13, 14, 15, 16]
assert [len(sols(k, 12, 6)) for k in (12, 9, 7, 6, 5, 4)] == [1, 4, 6, 6, 7, 8]
for k in KS:  # "from k to 12, both ends, skip 6" and Solution 2's d + 1 (minus the hole)
    lo, hi = min(k, 12), max(k, 12)
    assert sols(k, 12, 6) == [x for x in range(lo, hi + 1) if x != 6]
    assert len(sols(k, 12, 6)) == abs(k - 12) + 1 - (lo <= 6 <= hi)
left = [len(sols(k, 12, 6)) for k in range(5, -101, -1)]
assert all(b == a + 1 for a, b in zip(left, left[1:])) and left[0] == 7
assert all(6 not in range(min(k, 12), max(k, 12) + 1) for k in (7, 17, 8, 16))
# Trap sums
assert 8 + 12 == 20 and 8 + 16 + 7 == 31

# Variant
assert [k for k in KS if len(sols(k, 10, 7)) == 4] == [6, 13]
assert sols(6, 10, 7) == [6, 8, 9, 10] and sols(13, 10, 7) == [10, 11, 12, 13]
assert len(sols(7, 10, 7)) == len(sols(8, 10, 7)) == 3 and 6 + 13 == 19 and 7 + 13 == 20

# Bank
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-652":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(24\)"

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass,", len(lines), "lines")
