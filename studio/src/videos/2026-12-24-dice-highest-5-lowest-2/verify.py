"""Checks for 2026-12-24-dice-highest-5-lowest-2 (amc_practice_amc10_counting_template:c1-843).

Four rolls; P(max = 5 and min = 2) = 55/648 (choice B). Run: python3 verify.py
"""
import json
from fractions import Fraction as F
from itertools import permutations, product
from pathlib import Path

CHOICES = {"A": F(47, 648), "B": F(55, 648), "C": F(175, 1296), "D": F(4, 27), "E": F(16, 81)}


def rolls(n):
    return list(product(range(1, 7), repeat=n))


def wins(n, lo, hi):
    return [r for r in rolls(n) if max(r) == hi and min(r) == lo]


W = wins(4, 2, 5)
assert len(rolls(4)) == 1296 and len(W) == 110
assert F(110, 1296) == CHOICES["B"]
assert (2, 5, 3, 5) in W and (3, 5, 4, 5) not in W

# Solution 1: inside the range, minus each miss, plus the overlap
inside = [r for r in rolls(4) if set(r) <= {2, 3, 4, 5}]
no5 = [r for r in inside if 5 not in r]
no2 = [r for r in inside if 2 not in r]
both = [r for r in no5 if 2 not in r]
assert (len(inside), len(no5), len(no2), len(both)) == (256, 81, 81, 16)
assert (3, 4, 4, 3) in both and 256 - 81 - 81 + 16 == 110

# Solution 2: by number of middle numbers (3 or 4)
by_middle = [sum(1 for r in W if sum(x in (3, 4) for x in r) == k) for k in range(5)]
assert by_middle == [14, 48, 48, 0, 0]
assert 2**4 - 2 == 14 and 4 * 2 * (2**3 - 2) == 48 and 6 * 2 * 2 * 2 == 48

# Traps
assert F(256, 1296) == CHOICES["E"]
assert F(256 - 81, 1296) == CHOICES["C"]
assert 256 - 81 - 81 == 94 and F(94, 1296) == CHOICES["A"]
placed = [(i, j, r) for r in W for i, j in permutations(range(4), 2) if r[i] == 2 and r[j] == 5]
assert len(placed) == 4 * 3 * 4 * 4 == 192 and F(192, 1296) == CHOICES["D"]
assert sum(r == (2, 5, 5, 3) for _, _, r in placed) == 2

# Variant: three rolls, max 6, min 2
V = wins(3, 2, 6)
assert len(V) == 125 - 64 - 64 + 27 == 24 and F(24, 6**3) == F(1, 9)
assert {(2, 4, 6), (2, 2, 6)} <= set(V)

# The bank agrees (skipped if the vnt repo is not next door)
bank = Path(__file__).resolve().parents[5] / "vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-843":
                return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "ABCDE"[q["correct_index"]] == "B" and "55}{648" in q["choices"][1]
else:
    print("bank not found, skipped")
print("all checks pass")
