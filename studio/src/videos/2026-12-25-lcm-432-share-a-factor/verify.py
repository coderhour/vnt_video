"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from math import gcd, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
QUESTION = "amc_practice_amc10_number_theory_template:c1-169"


def pairs(L):
    d = [n for n in range(1, L + 1) if L % n == 0]
    return [(a, b) for a in d for b in d if lcm(a, b) == L]


def ways(top):
    """(a's count, b's count) of one prime, at least one of them holding all `top`."""
    return [(x, y) for x in range(top + 1) for y in range(top + 1) if max(x, y) == top]


# The question
assert 432 == 16 * 27 == 2**4 * 3**3
allp = pairs(432)
good = [p for p in allp if gcd(*p) > 1]
bad = [p for p in allp if gcd(*p) == 1]
assert (len(allp), len(good)) == (63, 59)
assert sorted(bad) == [(1, 432), (16, 27), (27, 16), (432, 1)]
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (QUESTION.split(":")[0] + ".json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-169")
    assert q["choices"][q["correct_index"]] == r"\(59\)"

# Intro and "asked"
assert lcm(48, 54) == lcm(1, 432) == 432 and gcd(48, 54) == 6 and gcd(1, 432) == 1
assert 48 == 2**4 * 3 and 54 == 2 * 3**3

# Solution 1
tw, th = ways(4), ways(3)
assert sum(x == 4 for x, _ in tw) == 5 and sum(x < 4 for x, _ in tw) == 4 and len(tw) == 9
assert sum(x == 3 for x, _ in th) == 4 and sum(x < 3 for x, _ in th) == 3 and len(th) == 7
assert [w for w in tw if min(w) == 0] == [(0, 4), (4, 0)] and [w for w in th if min(w) == 0] == [(0, 3), (3, 0)]

# Solution 2: the board, in the row / column order used in brief.md
ROWS = [(4, 4), (4, 3), (4, 2), (4, 1), (3, 4), (2, 4), (1, 4), (4, 0), (0, 4)]
COLS = [(3, 3), (3, 2), (3, 1), (2, 3), (1, 3), (3, 0), (0, 3)]
assert sorted(ROWS) == sorted(tw) and sorted(COLS) == sorted(th)
cell = lambda r, c: (2 ** r[0] * 3 ** c[0], 2 ** r[1] * 3 ** c[1])
assert sorted(cell(r, c) for r in ROWS for c in COLS) == sorted(allp)
assert all(gcd(*cell(r, c)) > 1 for r in ROWS[:7] for c in COLS) and 7 * 7 == 49
assert all(gcd(*cell(r, c)) > 1 for r in ROWS[7:] for c in COLS[:5]) and 2 * 5 == 10
assert [[cell(r, c) for c in COLS[5:]] for r in ROWS[7:]] == [[(432, 1), (16, 27)], [(27, 16), (1, 432)]]
assert cell(ROWS[3], COLS[4]) == (48, 54) and cell(ROWS[6], COLS[2]) == (54, 48)

# Traps
assert 63 - 2 == 61 and 63 - 3 == 60 and 63 - 1 == 62
assert all((b, a) in good for a, b in good) and [p for p in good if p[0] == p[1]] == [(432, 432)]

# Variant: lcm 180
v = pairs(180)
assert 180 == 2**2 * 3**2 * 5 and [len(ways(t)) for t in (2, 2, 1)] == [5, 5, 3]
vbad = [p for p in v if gcd(*p) == 1]
assert len(v) == 75 and len(vbad) == 8 and 75 - 8 == 67
assert sorted(vbad) == [(1, 180), (4, 45), (5, 36), (9, 20), (20, 9), (36, 5), (45, 4), (180, 1)]

# Script and package
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 110, (len(lines), max(lines, key=len))
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["question_id"] == QUESTION
print("all checks pass;", len(lines), "lines, title", len(meta["title"]), "chars")
