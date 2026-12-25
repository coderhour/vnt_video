"""Checks for 2026-12-25-seven-inside-three-dice (amc_practice_amc10_counting_template:c5-036).

Three dice, given some two add to 7: P(all different) = 4/5 (choice D). Variant: 8-sided dice, sum 9: 6/7.
"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path

CHOICES = [F(1, 3), F(2, 3), F(3, 4), F(4, 5), F(5, 6)]


def split(sides, target):
    kept = [r for r in product(range(1, sides + 1), repeat=3) if any(a + b == target for a, b in combinations(r, 2))]
    return kept, [r for r in kept if len(set(r)) == 3], [r for r in kept if len(set(r)) < 3]


kept, diff, copy = split(6, 7)
assert (len(kept), len(diff), len(copy)) == (90, 72, 18)
assert F(72, 90) == CHOICES[3] and 72 / 18 == 4 and 90 / 18 == 5
assert (1, 6, 4) in diff and (1, 2, 3) not in kept and (1, 1, 6) in copy

# Solution 1
assert len({frozenset(r) for r in diff}) == 3 * 4 == 12 and 12 * 6 == 72
assert all(sorted(r) in [sorted((x, x, 7 - x)) for x in range(1, 7)] for r in copy) and 6 * 3 == 18
assert len(set(permutations((1, 6, 4)))) == 6 and len(set(permutations((1, 1, 6)))) == 3

# The guess: no clue 5/9 (about 56%), with the clue 80%
allrolls = list(product(range(1, 7), repeat=3))
alldiff = [r for r in allrolls if len(set(r)) == 3]
assert len(allrolls) == 216 and len(alldiff) == 6 * 5 * 4 == 120 and round(100 * 120 / 216) == 56
assert F(4, 5) == F(80, 100) > F(120, 216)

# Solution 2: three separate groups of 30, each 24 + 6
groups = [[r for r in kept if {a, 7 - a} <= set(r)] for a in (1, 2, 3)]
assert all(len(g) == 30 and sum(len(set(r)) == 3 for r in g) == 24 for g in groups)
assert sum(map(len, groups)) == len(set().union(*map(set, groups))) == 90

# Traps
assert F(72, 216) == CHOICES[0]                                               # A: divides by all rolls
assert F(sum(x not in (1, 6) for x in range(1, 7)), 6) == CHOICES[1]          # B: third number treated as equally likely
assert F(sum(x != 1 for x in range(1, 7)), 6) == CHOICES[4]                   # E: differs from one partner only
assert CHOICES[2] * 90 == F(135, 2)                                           # C: 67.5 rolls

# Variant
k, d, c = split(8, 9)
assert (len(k), len(d), len(c)) == (168, 4 * 6 * 6, 8 * 3) == (168, 144, 24) and F(144, 168) == F(6, 7)

here = Path(__file__).resolve()
n = json.loads((here.parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60

# The bank agrees (skipped if the vnt repo is not next door)
bank = here.parents[5] / "vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-036":
                return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 3 and "frac{4}{5}" in q["choices"][3]
else:
    print("bank not found, skipped")
print("all checks pass; lines", len(lines))
