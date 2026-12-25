"""Checks for amc_practice_amc10_counting_template:c5-078 (strings of 7 letters from ABC containing ABA)."""
import json
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def strings(letters, n):
    return ["".join(p) for p in product(letters, repeat=n)]


def starts(s, key):  # 1-based starting spots
    return [i + 1 for i in range(len(s) - len(key) + 1) if s[i:i + len(key)] == key]


ALL = strings("ABC", 7)
HITS = {s: starts(s, "ABA") for s in ALL}
answer = sum(bool(v) for v in HITS.values())
assert len(ALL) == 3**7 == 2187 and answer == 370

# bank
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c5-078" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert q["correct_index"] == 2 and "370" in q["choices"][2]

# Solution 1: count and fix
assert [sum(k in v for v in HITS.values()) for k in range(1, 6)] == [81] * 5
pair = {p: sum(set(p) <= set(v) for v in HITS.values()) for p in combinations(range(1, 6), 2)}
assert {p: c for p, c in pair.items() if c} == {(1, 3): 9, (2, 4): 9, (3, 5): 9, (1, 4): 3, (2, 5): 3, (1, 5): 3}
assert [s for s, v in HITS.items() if len(v) >= 3] == ["ABABABA"] and HITS["ABABABA"] == [1, 3, 5]
assert HITS["ABABACC"] == [1, 3]
assert 5 * 81 == 405 and 27 + 9 == 36 and 405 - 36 == 369 and 369 + 1 == 370

# Solution 2: sort by the first key
assert [sum(v[:1] == [k] for v in HITS.values()) for k in range(1, 6)] == [81, 81, 72, 69, 67]
assert 81 + 81 + 72 + 69 + 67 == 370
assert (9 - 1) * 9 == 72 and (27 - 4) * 3 == 69 and 81 - 14 == 67
bad3 = [s for s in strings("ABC", 3) if s == "ABA" or s.endswith("AB")]
assert sorted(bad3) == ["AAB", "ABA", "BAB", "CAB"]
f4 = strings("ABC", 4)
ends, front, back = ({s for s in f4 if t(s)} for t in (
    lambda s: s.endswith("AB"), lambda s: s.startswith("ABA"), lambda s: s.endswith("ABA")))
assert (len(ends), len(front), len(back)) == (9, 3, 3)
assert ends & front == {"ABAB"} and not ends & back and not front & back
assert len(ends | front | back) == 9 + 3 + 3 - 1 == 14

# Traps
assert 405 - 27 - 27 - 9 + 1 == 343
assert 2187 - 370 == 1817

# Variant: 6 flips containing HTH
V = {s: starts(s, "HTH") for s in strings("HT", 6)}
assert len(V) == 64 and sum(bool(v) for v in V.values()) == 27 == 32 - 4 - 1
assert [sum(k in v for v in V.values()) for k in range(1, 5)] == [8] * 4
vp = {p: [s for s, v in V.items() if set(p) <= set(v)] for p in combinations(range(1, 5), 2)}
assert {p: c for p, c in vp.items() if c} == {
    (1, 3): ["HTHTHH", "HTHTHT"], (2, 4): ["HHTHTH", "THTHTH"], (1, 4): ["HTHHTH"]}
assert max(map(len, V.values())) == 2

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
for l in lines:
    assert len(l) <= 112, (len(l), l)
print("all checks pass:", answer, "variant 27,", len(lines), "lines, longest", max(map(len, lines)))
