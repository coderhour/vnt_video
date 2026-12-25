"""Checks every number in narration.json / brief.md. Runs from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
S = lambda n: sum(map(int, str(n)))
T = lambda a, b: sum(map(S, range(a, b + 1)))
col = lambda a, b, p: sum(n // p % 10 for n in range(a, b + 1))  # one column's total

# Question
assert T(1, 2026) == 28189
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-688" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(BANK.read_text()))
    assert "28{,}189" in q["choices"][q["correct_index"]] and q["correct_index"] == 2

# asked: small example and padding
assert S(2026) == 10 and [S(n) for n in (7, 58, 1999)] == [7, 13, 28]

# Solution 1: columns
assert sum(range(10)) == 45
for p in (1, 10, 100):
    ds = [n // p % 10 for n in range(1000)]
    assert all(ds.count(d) == 100 for d in range(10)) and sum(ds) == 4500
assert T(0, 999) == 13500 and T(1000, 1999) == 14500 and T(0, 1999) == 28000
assert len(range(2000, 2027)) == 27 and col(2000, 2026, 1000) == 54
assert col(2000, 2026, 1) == 45 + 45 + 21 == 111 and sum(range(7)) == 21
assert col(2000, 2026, 10) == 10 * 1 + 7 * 2 == 24 and col(2000, 2026, 100) == 0
assert T(2000, 2026) == 54 + 111 + 24 == 189 and 111 + 24 == 135
# hook: ones beats hundreds by 111, tied through 1999
assert col(0, 1999, 1) == col(0, 1999, 100) == 9000
assert (col(1, 2026, 1), col(1, 2026, 100), col(1, 2026, 10), col(1, 2026, 1000)) == (9111, 9000, 9024, 1054)

# Solution 2: pairs
assert all(S(n) + S(1999 - n) == 28 for n in range(1000))
assert 1999 - 358 == 1641 and S(358) == 16 and S(1641) == 12
assert 1000 * 28 == 28000
assert all(S(n) + S(19 - n) == 10 for n in range(10)) and T(0, 19) == 100
assert [S(n) for n in range(20, 27)] == [2, 3, 4, 5, 6, 7, 8] and T(20, 26) == 35
assert 54 + 100 + 35 == 189

# Traps
assert 28000 + 54 == 28054                      # A: tail counts only the front 2s
assert 28000 + 135 == 28135                     # B: tail leaves out the front 2s
assert 28000 + 3 * 27 + 135 == 28216            # D: front digit counted as 3
assert 28189 + 1000 == 29189                    # E: the 1000 front 1s added twice

# Variant: 1 to 312
assert all(S(n) + S(299 - n) == 20 for n in range(150)) and T(0, 299) == 150 * 20 == 3000
assert len(range(300, 313)) == 13 and 3 * 13 == 39 and T(0, 9) == 45 and T(10, 12) == 1 + 2 + 3 == 6
assert T(1, 312) == 3000 + 39 + 45 + 6 == 3090

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
print("all checks pass;", len(lines), "lines")
