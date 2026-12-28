"""Every number in narration.json / brief.md for 2026-12-28-six-toys-ann-tops-bob. Runs from any directory."""
import json
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def ways(n, least=1):
    """(Ann, Bob, Cy) pile sizes, one entry per way of giving out n different toys."""
    out = [tuple(w.count(k) for k in "ABC") for w in product("ABC", repeat=n)]
    return [c for c in out if min(c) >= least]


def ties(w):
    return {k: t for k in range(8) if (t := sum(c[0] == c[1] == k for c in w))}


w6, all6 = ways(6), ways(6, 0)
more = [c for c in w6 if c[0] > c[1]]
assert len(more) == sum(c[0] < c[1] for c in w6) == 210

# Solution 1: the four cases (Ann, Bob, Cy)
assert {c: more.count(c) for c in set(more)} == {(2, 1, 3): 60, (3, 1, 2): 60, (4, 1, 1): 30, (3, 2, 1): 60}
assert [comb(5, k) for k in (2, 3, 4)] == [5 * 4 // 2, 10, 5] and [6 * k for k in (10, 10, 5)] == [60, 60, 30]
assert 6 * 5 // 2 == comb(6, 2) == 15 and comb(4, 3) == 4 and 15 * 4 == 60
assert 3 * 60 == 180 and 180 + 30 == 210 and 3 + 4 == 7 > 6

# Solution 2: all ways, ties, half
assert len(all6) == 3**6 == 729 and sum(c[0] == 0 for c in all6) == 2**6 == 64 and 3 * 64 == 192
assert sum(c.count(0) == 2 for c in all6) == 3 and len(w6) == 729 - 192 + 3 == 540
assert ties(w6) == {1: 30, 2: 90} and 6 * 5 == 30 and 4 * 3 // 2 == 6 and 15 * 6 == 90 and 30 + 90 == 120
assert 540 - 120 == 420 and 420 // 2 == 210

# Traps: C, B, D, E
assert 540 // 2 == 270
assert (540 - 90) // 2 == 225 == 210 + 30 // 2
assert ties(all6) == {0: 1, 1: 30, 2: 90, 3: 20} and 6 * 5 * 4 // 6 == 20 and 1 + 120 + 20 == 141
assert 729 - 141 == 588 and 588 // 2 == 294 == sum(c[0] > c[1] for c in all6)
assert 210 + 210 == 420

# Variant: five toys
w5 = ways(5)
assert 3**5 == 243 and 3 * 2**5 == 3 * 32 == 96 and len(w5) == 243 - 96 + 3 == 150
assert ties(w5) == {1: 20, 2: 30} and 5 * 4 == 20 and 5 * 4 // 2 == 10 and 3 * 2 // 2 == 3 and 10 * 3 == 30
assert sum(c[0] > c[1] for c in w5) == (150 - 50) // 2 == 50

# The example toy sets in brief.md: every toy used exactly once
for s in ("123 4 56", "125 4 36", "1256 3 4", "3 1256 4", "15 26 34", "26 15 34"):
    assert sorted(s.replace(" ", "")) == list("123456")

# Bank key and script shape
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-136":
                return o
            o = list(o.values())
        return next((r for v in o if isinstance(v, (dict, list)) and (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == [210, 225, 270, 294, 420] and q["correct_index"] == 0
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("ok:", len(lines), "lines, answer 210, variant 50")
