"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def signed(n):
    return sum((-1) ** isqrt(k) * k for k in range(1, n + 1))


answer = signed(100)
assert answer == -890

# Bank key (skipped when the vnt repo is not there)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-091" and "choices" in o:
                return o
            o = list(o.values())
        return next((f for f in map(find, o) if f), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 1 and q["choices"] == [f"\\({v}\\)" for v in (-990, -890, -790, 720, 890)]

# Signs: flips happen exactly at the perfect squares; k = 7 is the example
assert [k for k in range(2, 101) if isqrt(k) % 2 != isqrt(k - 1) % 2] == [m * m for m in range(2, 11)]
assert isqrt(7) == 2 and all(isqrt(k) == 1 for k in (1, 2, 3))

# Blocks
B = {m: [k for k in range(1, 101) if isqrt(k) == m] for m in range(1, 11)}
assert B[10] == [100] and B[9][-1] == 99
table = {1: (3, 2, 6), 2: (5, 6, 30), 3: (7, 12, 84), 4: (9, 20, 180), 5: (11, 30, 330),
         6: (13, 42, 546), 7: (15, 56, 840), 8: (17, 72, 1224), 9: (19, 90, 1710)}
for m, (count, middle, total) in table.items():
    b = B[m]
    assert b == list(range(m * m, m * m + 2 * m + 1)) and (m + 1) ** 2 - m * m == count == len(b) == 2 * m + 1
    assert b[m] == middle == m * (m + 1) and sum(b) == total == count * middle
assert 9 + 15 == 10 + 14 == 11 + 13 == 24 == 2 * 12

# Solution 1
pairs = [sum(B[m + 1]) - sum(B[m]) for m in (1, 3, 5, 7)]
assert pairs == [24, 96, 216, 384] and sum(pairs) == 720 == signed(80)
assert 720 - 1710 == -990 == signed(99) and -990 + 100 == answer

# Solution 2: block m minus the block before it is 6m^2 (block 0 = {0} would give block 1)
assert [b - a for a, b in zip(B[2], B[3][1:-1])] == [6] * 5 and 5 * 6 + 9 + 15 == 54 == 6 * 3**2
for m in range(2, 10):
    diffs = [b - a for a, b in zip(B[m - 1], B[m][1:-1])]
    assert len(B[m - 1]) == 2 * m - 1 and diffs == [2 * m] * (2 * m - 1)
    assert (2 * m - 1) * 2 * m + m * m + (m * m + 2 * m) == 6 * m * m == sum(B[m]) - sum(B[m - 1])
assert sum(B[1]) == 6 and 1 + 9 + 25 + 49 + 81 == 165 and -6 * 165 == -990
assert [6 * m * m for m in (3, 5, 7, 9)] == [54, 150, 294, 486]

# Traps: A no 100, C 100 twice, D blocks 1 to 8 only, E all signs flipped
assert (signed(99), answer + 100, signed(80), -answer) == (-990, -790, 720, 890)

# Variant: k stops at 40
assert signed(35) == -6 * (1 + 9 + 25) == -210 and sum(range(36, 41)) == 5 * 38 == 190
assert signed(40) == -210 + 190 == -20

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("ok:", answer, "variant", signed(40), "|", len(lines), "lines,", sum(len(l.split()) for l in lines), "words, title", len(meta["title"]))
