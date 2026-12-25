"""Brute-force checks for AABBCC with exactly one touching pair (36, C) and the TOMATO variant (72)."""
import json
import re
from collections import Counter
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def words(w):
    return {"".join(p) for p in permutations(w)}


def touching(w):
    return {a for a, b in zip(w, w[1:]) if a == b}


def slide(row, block):
    return [row[:i] + block + row[i:] for i in range(len(row) + 1)]


# main question
rows = words("AABBCC")
by = Counter(len(touching(w)) for w in rows)
assert len(rows) == 90 and by == {0: 30, 1: 36, 2: 18, 3: 6}

# solution 1: AA block into the six B/C rows
six = words("BBCC")
assert six == {"BCBC", "CBCB", "BCCB", "CBBC", "BBCC", "CCBB"}
good = {r: [w for w in slide(r, "AA") if touching(w) == {"A"}] for r in six}
assert {r: len(g) for r, g in good.items()} == {"BCBC": 5, "CBCB": 5, "BCCB": 1, "CBBC": 1, "BBCC": 0, "CCBB": 0}
assert good["BCCB"] == ["BCAACB"] and good["CBBC"] == ["CBAABC"]
flat = [w for g in good.values() for w in g]
assert len(flat) == len(set(flat)) == 12 and set(flat) == {w for w in rows if touching(w) == {"A"}}
assert all(sum(touching(w) == {x} for w in rows) == 12 for x in "ABC")

# solution 2: glue and take away
a = {w for w in rows if "A" in touching(w)}
ab, ac = ({w for w in a if x in touching(w)} for x in "BC")
assert (len(a), len(ab), len(ac), len(ab & ac)) == (30, 12, 12, 6)
assert 120 // 2 // 2 == 30 and 24 // 2 == 12 and 30 - 12 - 12 + 6 == 12 and 3 * 12 == 36

# rows drawn on screen
for w, t in (("AABBCC", "ABC"), ("ABBCAC", "B"), ("AABCCB", "AC"), ("BCBAAC", "A"), ("BBAACC", "ABC"), ("BAABCC", "AC"),
             ("CAABBC", "AB"), ("BBAACC", "ABC"),
             ("BAACCB", "AC"), ("BCAACB", "A"), ("CBAABC", "A"), ("BBCAAC", "AB")):
    assert w in rows and touching(w) == set(t), w

# wrong choices
s1 = sum(x * 2 in w for w in rows for x in "ABC")
assert s1 == 3 * 30 == 90 and 3 * len(ab) == 36
assert 30 - 12 == 18 and 90 - 36 == 54 == by[1] + by[2] and 54 - 6 == 48 == 90 - 36 - 6

# variant
v = words("TOMATO")
assert len(v) == 180 and sum(len(touching(w)) == 1 for w in v) == 72
r12 = words("OOMA")
apart = {r for r in r12 if not touching(r)}
assert len(r12) == 12 and len(apart) == 6
assert all(sum(touching(w) == {"T"} for w in slide(r, "TT")) == (5 if r in apart else 1) for r in r12)
assert all(sum(touching(w) == {x} for w in v) == 36 for x in "TO")
assert touching("TOMATO") == set() and "OMTTOA" in slide("OMOA", "TT") and touching("OMTTOA") == {"T"}
assert touching("OTTOMA") == {"T"}

# open-row coordinates in brief.md: the 220 px block fits every gap between 110 px tiles, inside the frame
letters, gaps = [450, 790, 1130, 1470], [280, 620, 960, 1300, 1640]
assert all(b - a - 110 >= 220 for a, b in zip(letters, letters[1:])) and gaps[1:4] == [(a + b) // 2 for a, b in zip(letters, letters[1:])]
assert gaps[0] >= 110 and gaps[-1] + 110 <= 1920 and gaps[0] + 110 <= letters[0] - 55 and gaps[-1] - 110 >= letters[-1] + 55

# bank answer, script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == "c1-188")
    assert re.findall(r"\d+", " ".join(q["choices"])) == ["18", "30", "36", "48", "54"] and q["correct_index"] == 2
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print(f"all checks pass: 36 (C), variant 72, {len(lines)} lines")
