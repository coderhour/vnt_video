"""Checks for 2026-12-28-four-dice-gap-exactly-three (amc_practice_amc10_mixed_template:c4-113).

Four dice; P(max - min = 3) = 55/216 (choice B). Run: python3 verify.py
"""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path

CHOICES = {"A": F(47, 216), "B": F(55, 216), "C": F(101, 216), "D": F(16, 27), "E": F(85, 108)}


def rolls(n):
    return list(product(range(1, 7), repeat=n))


def gap(r):
    return max(r) - min(r)


ALL = rolls(4)
W = [r for r in ALL if gap(r) == 3]
assert len(ALL) == 6**4 == 1296 and len(W) == 3 * 110 == 330
assert F(330, 1296) == CHOICES["B"] and (330 // 6, 1296 // 6) == (55, 216)
assert (2, 5, 3, 5) in W and gap((3, 5, 4, 5)) == 2

# Three windows (sorted by smallest number), the same count in each
assert Counter((min(r), max(r)) for r in W) == {(1, 4): 110, (2, 5): 110, (3, 6): 110}

# Solution 1: window 2 to 5
inside = [r for r in ALL if set(r) <= {2, 3, 4, 5}]
no5 = [r for r in inside if 5 not in r]
no2 = [r for r in inside if 2 not in r]
both = [r for r in no5 if 2 not in r]
assert (len(inside), len(no5), len(no2), len(both)) == (4**4, 3**4, 3**4, 2**4) == (256, 81, 81, 16)
assert (3, 4, 4, 3) in both and 256 - 81 - 81 + 16 == 110

# Solution 2: the same window by number of middle numbers (3 or 4)
w25 = [r for r in W if min(r) == 2]
assert [sum(sum(x in (3, 4) for x in r) == k for r in w25) for k in range(5)] == [14, 48, 48, 0, 0]
assert 2**4 - 2 == 14 and 4 * 2 * (2**3 - 2) == 48 and 6 * (2 * 2) * 2 == 48 and 14 + 48 + 48 == 110
for sample, k in [((2, 5, 5, 2), 0), ((5, 3, 2, 5), 1), ((3, 2, 4, 5), 2)]:  # dice drawn in the brief
    assert sample in w25 and sum(x in (3, 4) for x in sample) == k

# Traps
assert 3 * 256 == 768 and F(768, 1296) == CHOICES["D"]
assert 256 - 81 - 81 == 94 and 3 * 94 == 282 and F(282, 1296) == CHOICES["A"]
by_gap = Counter(map(gap, ALL))
assert [by_gap[g] for g in range(6)] == [6, 70, 200, 330, 388, 302]
assert 6 + 70 + 200 + 330 == 606 and F(606, 1296) == CHOICES["C"]
assert 330 + 388 + 302 == 1020 and F(1020, 1296) == CHOICES["E"]

# Variant: three dice, gap exactly 2
V = [r for r in rolls(3) if gap(r) == 2]
assert Counter(min(r) for r in V) == {1: 12, 2: 12, 3: 12, 4: 12}
v24 = [r for r in rolls(3) if set(r) <= {2, 3, 4}]
assert len(v24) == 27 and sum(4 not in r for r in v24) == sum(2 not in r for r in v24) == 8
assert [r for r in v24 if 2 not in r and 4 not in r] == [(3, 3, 3)]
assert 27 - 8 - 8 + 1 == 12 and len(V) == 48 and len(rolls(3)) == 216 and F(48, 216) == F(2, 9)

# The bank agrees (skipped if the vnt repo is not next door)
bank = Path(__file__).resolve().parents[5] / "vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-113":
                return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "ABCDE"[q["correct_index"]] == "B" and "55}{216" in q["choices"][1]
else:
    print("bank not found, skipped")
print("all checks pass")
