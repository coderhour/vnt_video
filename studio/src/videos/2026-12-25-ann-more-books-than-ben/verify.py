"""Every number in narration.json / brief.md for 2026-12-25-ann-more-books-than-ben. Runs from any directory."""
import json
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def ways(n):
    """All (books of Ann, Ben, Cy) counts, one per way of giving n different books, nobody left out."""
    out = []
    for w in product("ABC", repeat=n):
        c = tuple(w.count(k) for k in "ABC")
        if min(c) >= 1:
            out.append(c)
    return out


w7 = ways(7)
more = [c for c in w7 if c[0] > c[1]]
less = [c for c in w7 if c[0] < c[1]]
assert len(w7) == 3**7 - 3 * 2**7 + 3 == 2187 - 384 + 3 == 1806
assert len(more) == len(less) == 707

# Solution 1: the six cases (Ann, Ben, Cy)
cases = {(2, 1, 4): 105, (3, 1, 3): 140, (4, 1, 2): 105, (5, 1, 1): 42, (3, 2, 2): 210, (4, 2, 1): 105}
assert {c: more.count(c) for c in set(more)} == cases
assert [7 * comb(6, k) for k in (2, 3, 4, 5)] == [7 * 15, 7 * 20, 7 * 15, 7 * 6] == [105, 140, 105, 42]
assert 6 * 5 // 2 == 15 and 6 * 5 * 4 // 6 == 20 and 7 * 6 // 2 == 21 and 5 * 4 // 2 == 10
assert (21 * 10, 21 * 5) == (210, 105)
assert (3 * 105, 315 + 140, 455 + 42, 497 + 210) == (315, 455, 497, 707)

# Solution 2: the ties
ties = {k: sum(c[0] == c[1] == k for c in w7) for k in range(1, 8)}
assert ties == {1: 42, 2: 210, 3: 140, 4: 0, 5: 0, 6: 0, 7: 0}
assert 7 * 6 * 5 // 6 == 35 and 35 * comb(4, 3) == 140 and 42 + 210 + 140 == 392
assert 1806 - 392 == 1414 and 1414 // 2 == 707
# the ways that leave a kid out: 128 per kid, and the 3 "one kid takes all" ways counted twice
allw = [tuple(w.count(k) for k in "ABC") for w in product("ABC", repeat=7)]
assert sum(c[0] == 0 for c in allw) == 128 and sum(c.count(0) == 2 for c in allw) == 3

# Traps
assert 1806 // 2 == 903 and (1806 - 42 - 210) // 2 == 777 == 707 + 140 // 2 and 707 + 707 == 1414

# Variant: six books
w6 = ways(6)
assert len(w6) == 729 - 3 * 64 + 3 == 540
t6 = {k: sum(c[0] == c[1] == k for c in w6) for k in (1, 2, 3)}
assert t6 == {1: 30, 2: 90, 3: 0} and comb(6, 2) * comb(4, 2) == 15 * 6 == 90
assert sum(c[0] > c[1] for c in w6) == (540 - 120) // 2 == 210

# Bank key and script shape
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-094":
                return o
            o = list(o.values())
        return next((r for v in o if isinstance(v, (dict, list)) and (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "707" in q["choices"][q["correct_index"]]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok:", len(lines), "lines, answer 707, variant 210")
