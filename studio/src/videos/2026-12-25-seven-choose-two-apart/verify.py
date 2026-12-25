"""Every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations
from math import comb, factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# Solution 1: row 7, products two apart
row = [sum(1 for _ in combinations(range(7), k)) for k in range(8)]
assert row == [1, 7, 21, 35, 35, 21, 7, 1] == [comb(7, k) for k in range(8)]
assert 7 * 6 // 2 == 21 and 7 * 6 * 5 // 6 == 35
terms = [row[k] * row[k + 2] for k in range(6)]
assert terms == [21, 245, 735, 735, 245, 21]
assert sum(terms[:3]) == 1001 and sum(terms) == 2002

# Solution 2: every 5-subset of 14 kids (0-6 green, 7-13 purple), sorted by greens
by_green = Counter(sum(i < 7 for i in g) for g in combinations(range(14), 5))
assert [by_green[k] for k in range(6)] == terms and set(by_green) == set(range(6))
assert all(comb(7, k + 2) == comb(7, 5 - k) for k in range(6))
assert [k + k + 2 for k in range(6)] == [2, 4, 6, 8, 10, 12]  # group sizes before the flip
assert comb(14, 5) == 2002 == 14 * 13 * 11 == 14 * 13 * 12 * 11 * 10 // 120
assert factorial(5) == 120 == 12 * 10

# Traps
assert comb(14, 7) == 3432 == sum(v * v for v in row)
assert comb(14, 6) == 3003 == sum(row[k] * row[k + 1] for k in range(7))
assert 2002 // 2 == 1001 and 2 * 2002 == 4004

# Variant: row 6, two apart
r6 = [comb(6, k) for k in range(7)]
v = [r6[k] * r6[k + 2] for k in range(5)]
v_green = Counter(sum(i < 6 for i in g) for g in combinations(range(12), 4))
assert v == [15, 120, 225, 120, 15] == [v_green[k] for k in range(5)]
assert sum(v) == 495 == comb(12, 4) == 12 * 11 * 10 * 9 // 24 and factorial(4) == 24

# Bank answer
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-582":
                return o
            o = list(o.values())
        return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == [1001, 2002, 3003, 3432, 4004]
    assert q["correct_index"] == 1

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(l.replace("<short pause> ", "")) <= 108 for l in lines), [l for l in lines if len(l) > 108]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "2002" not in meta["title"] + meta["description"]
print("ok", len(lines), "lines")
