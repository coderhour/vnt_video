"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# Main question: all 7! shuffles of 7 distinct cards (0-3 red, 4-6 blue; 4 = the star).
stops, left, star, pats, n = 0, 0, 0, Counter(), 0
for p in permutations(range(7)):
    stop = max(p.index(r) for r in range(4)) + 1
    stops += stop
    left += 7 - stop
    star += p.index(4) >= stop
    pats["".join("R" if c < 4 else "B" for c in p)] += 1
    n += 1
assert F(stops, n) == F(32, 5) == 7 - F(3, 5)
assert F(left, n) == F(3, 5) and F(star, n) == F(1, 5)
assert len(pats) == 35 and set(pats.values()) == {144}  # every pattern equally likely

# Solution 1: patterns by position of the last red
by = Counter(s.rindex("R") + 1 for s in pats)
assert by == {4: 1, 5: 4, 6: 10, 7: 20}
assert 5 * 4 // 2 == 10 and 6 * 5 * 4 == 120 and 120 // 6 == 20
assert [k * v for k, v in sorted(by.items())] == [4, 20, 60, 140] and 4 + 20 + 60 + 140 == 224
assert F(224, 35) == F(32, 5) and 6 < F(32, 5) < F(13, 2)
assert 3 * 1 + 2 * 4 + 1 * 10 == 3 + 8 + 10 == 21 and F(21, 35) == F(3, 5)

# Wrong choices: the stories told in the traps scene
assert 7 - 7 * F(1, 5) == F(28, 5)
assert 7 - F(1, 5) == F(34, 5)
assert 4 + F(4, 5) == F(24, 5) and 4 + 3 * F(4, 5) == F(32, 5)
assert 7 - 1 == 6

# Variant: 3 red among 9 (4 blue, 2 green), stop at the last red
v = [max(s) for s in combinations(range(1, 10), 3)]
assert F(sum(v), len(v)) == F(15, 2) == 9 - 6 * F(1, 4) and F(6, 4) == F(3, 2)
assert 9 - 4 * F(1, 4) == 8  # greens forgotten

# Sample rows drawn on screen (brief)
assert "RRBRRBB".rindex("R") + 1 == 5 and "RRBRRBB" in pats
assert "BRGRBBRGB".rindex("R") + 1 == 7 and Counter("BRGRBBRGB") == {"R": 3, "B": 4, "G": 2}


def find(o, qid):
    if isinstance(o, dict):
        if o.get("id") == qid:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            if r := find(x, qid):
                return r


bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
q = find(json.loads(bank.read_text()), "c4-018")
assert q["correct_index"] == 3 and q["choices"][3] == r"\(\frac{32}{5}\)"

nar = json.loads((HERE / "narration.json").read_text())
lines = [x for s in nar["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == nar["title"] and len(meta["title"]) <= 60
print("all checks pass;", len(lines), "lines")
