"""Verify 2026-12-24-three-digits-never-fall: three-digit numbers whose digits never decrease = 165 (C). Variant: 126."""
import json, subprocess, os
from math import comb, prod, pi, hypot
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def nums(q):
    return [c.replace(r"\(", "").replace(r"\)", "") for c in q["choices"]]

q = bank("amc_practice_amc8_number_theory_template:c1-792")
CH = [int(x) for x in nums(q)]
nd = lambda s: all(a <= b for a, b in zip(s, s[1:]))
good = [str(n) for n in range(100, 1000) if nd(str(n))]
assert CH == [84, 120, 165, 220, 729] and len(good) == CH[q["correct_index"]] == 165 and q["correct_index"] == 2
assert "113" in good and "259" in good and "132" not in good
assert not any("0" in s for s in good)

# solution 1: table by length and first digit
row = {k: [sum(nd(str(n)) and str(n)[0] == str(d) for n in range(10 ** (k - 1), 10 ** k)) for d in range(1, 10)] for k in (1, 2, 3)}
assert row[1] == [1] * 9 and row[2] == [9, 8, 7, 6, 5, 4, 3, 2, 1] and sum(row[2]) == 45
assert row[2][6:] == [3, 2, 1] and row[3][6] == 6
for k in (2, 3):
    assert row[k] == [sum(row[k - 1][d:]) for d in range(9)]
assert row[3][::-1] == [1, 3, 6, 10, 15, 21, 28, 36, 45]
assert 1 + 3 + 6 + 10 == 20 and 20 + 15 + 21 == 56 and 28 + 36 + 45 == 109 and 109 + 56 == sum(row[3]) == 165

# solution 2: 3 dots, 8 dividers, rows <-> numbers one to one
def rows(dots, boxes):
    out = set()
    for spots in combinations(range(dots + boxes - 1), dots):
        out.add("".join(str(s - i + 1) for i, s in enumerate(spots)))   # box number = dividers before the dot + 1
    return out
assert rows(3, 9) == set(good) and 3 + 8 == 11
assert 11 * 10 * 9 == 990 and 3 * 2 * 1 == 6 and 990 // 6 == 165 == comb(11, 3)
assert ["113".count(str(d)) for d in range(1, 10)] == [2, 0, 1, 0, 0, 0, 0, 0, 0]
assert [p for p in {a + b + c for a in "925" for b in "925" for c in "925" if len({a, b, c}) == 3} if nd(p)] == ["259"]

# traps, each done as spoken
strict = lambda digits: len(list(combinations(digits, 3)))
assert strict("123456789") == 9 * 8 * 7 // 6 == CH[0]                       # A no repeats
assert strict("0123456789") == 10 * 9 * 8 // 6 == CH[1]                     # B no repeats, zero allowed
z = [f"{n:03d}" for n in range(1000) if nd(f"{n:03d}")]
assert len(z) == 12 * 11 * 10 // 6 == CH[3] and "013" in z and 3 + 9 == 12   # D repeats + zero
assert sum("0" not in str(n) for n in range(100, 1000)) == 9 * 9 * 9 == CH[4]  # E any order

# variant: four digits, each 1-6, never decreasing
v = {"".join(t) for t in product("123456", repeat=4) if nd("".join(t))}
assert len(v) == 126 and rows(4, 6) == v and 4 + 5 == 9
assert 9 * 8 * 7 * 6 // (4 * 3 * 2 * 1) == 9 * 7 * 2 == 126 and 8 == 4 * 2 and 6 // 3 == 2
assert 126 not in CH
print("ok: 165 (C); variant 126")
