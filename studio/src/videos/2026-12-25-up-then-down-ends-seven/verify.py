"""Asserts every number in narration.json / brief.md by brute force. Run from any directory."""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_counting_template:c3-016"


def seqs(total):
    return [s for s in product(range(1, 7), repeat=5)
            if s[0] <= s[1] <= s[2] and s[2] >= s[3] >= s[4] and s[0] + s[4] == total]


def ways(m, a, e):  # second roll a..m, fourth roll e..m
    return (m - a + 1) * (m - e + 1)


def count(S, m=None, ends=None):
    return sum((m is None or s[2] == m) and (ends is None or (s[0], s[4]) == ends) for s in S)


# The question
S = seqs(7)
assert len(S) == 80
assert {s[2] for s in S} == {4, 5, 6}

# Solution 1: by middle roll, first roll in order
table = {4: {(3, 4): 2, (4, 3): 2},
         5: {(2, 5): 4, (3, 4): 6, (4, 3): 6, (5, 2): 4},
         6: {(1, 6): 6, (2, 5): 10, (3, 4): 12, (4, 3): 12, (5, 2): 10, (6, 1): 6}}
for m, row in table.items():
    for (a, e), n in row.items():
        assert count(S, m, (a, e)) == n == ways(m, a, e)
    assert count(S, m) == sum(row.values())
assert [count(S, m) for m in (4, 5, 6)] == [4, 20, 56]

# Solution 2: mirror twins, then by pair of ends
assert {s[::-1] for s in S} == set(S) and all(s != s[::-1] for s in S)
assert [count(S, ends=p) for p in ((1, 6), (2, 5), (3, 4))] == [6, 14, 20]
assert 6 * 1 == 6 and 4 * 1 + 5 * 2 == 14 and 2 * 1 + 3 * 2 + 4 * 3 == 20
assert sum(s[0] < s[4] for s in S) == 40

# Wrong choices
off = {m: sum((m - a) * (m - (7 - a)) for a in range(7 - m, m + 1)) for m in (4, 5, 6)}
assert off == {4: 0, 5: 4, 6: 20} and sum(off.values()) == 24   # A: steps, not numbers
assert 80 // 2 == 40                                            # B: one order only
assert count(S, 6) == 56                                        # C: top 6 only
assert 20 + 56 == 76                                            # D: skipped middle 4

# Example trails on screen
for s in ((2, 4, 6, 5, 5), (5, 5, 6, 4, 2), (3, 4, 4, 4, 4), (3, 3, 4, 4, 4), (4, 4, 4, 4, 3), (4, 4, 4, 3, 3)):
    assert s in S

# Variant: ends add to 8
V = seqs(8)
assert len(V) == 46
assert [count(V, ends=p) for p in ((2, 6), (3, 5), (4, 4))] == [5, 11, 14]
assert 5 * 1 == 5 and 3 * 1 + 4 * 2 == 11 and 1 + 2 * 2 + 3 * 3 == 14 and 2 * (5 + 11) + 14 == 46
assert [count(V, m, (4, 4)) for m in (4, 5, 6)] == [1, 4, 9]

# Bank answer (skipped where the vnt repo is absent) and script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if bank.exists():
    def find(x):
        kids = x.values() if isinstance(x, dict) else x if isinstance(x, list) else ()
        if isinstance(x, dict) and x.get("id") == QID.split(":")[1] and "choices" in x:
            return x
        return next((r for r in map(find, kids) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(80\)"
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
