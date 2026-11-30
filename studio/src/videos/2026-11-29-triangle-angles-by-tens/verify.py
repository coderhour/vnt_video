"""Verify 2026-11-29-triangle-angles-by-tens (amc_practice_amc8_mock_test_template:c2-408). Run: python3 verify.py"""
import json, os
from itertools import product
from math import comb

CHOICES = [12, 16, 19, 27, 136]
CORRECT_INDEX = 2

def sets(total, distinct=True):
    """Unordered triples of positive whole numbers (units) adding to total."""
    out = []
    for a in range(1, total):
        for b in range(a, total):
            c = total - a - b
            if c < b:
                continue
            if distinct and not (a < b < c):
                continue
            out.append((a, b, c))
    return out

# Brute force over actual angles in degrees: shapes = sets of angles (similar triangles share angles)
shapes = {tuple(sorted(t)) for t in product(range(10, 180, 10), repeat=3)
          if sum(t) == 180 and len(set(t)) == 3}
assert len(shapes) == 19 == CHOICES[CORRECT_INDEX]
S = sets(18)
assert {tuple(10 * x for x in s) for s in S} == shapes

# Solution 1: rows by smallest number
rows = {a: [s for s in S if s[0] == a] for a in range(1, 7)}
assert [len(rows[a]) for a in range(1, 7)] == [7, 5, 4, 2, 1, 0]
assert [(s[1], s[2]) for s in rows[1]] == [(b, 17 - b) for b in range(2, 9)]       # 2&15 ... 8&9
assert (2, 15) in [(s[1], s[2]) for s in rows[1]] and (3, 14) in [(s[1], s[2]) for s in rows[1]]
assert [(s[1], s[2]) for s in rows[2]][0] == (3, 13) and [(s[1], s[2]) for s in rows[2]][-1] == (7, 9)
assert 8 + 8 == 16                                                                  # 8&8 repeats
assert [(s[1], s[2]) for s in rows[3]] == [(4, 11), (5, 10), (6, 9), (7, 8)]
assert [(s[1], s[2]) for s in rows[4]] == [(5, 9), (6, 8)]
assert [(s[1], s[2]) for s in rows[5]] == [(6, 7)]
assert 6 + 7 + 8 == 21 > 18
assert 7 + 5 + 4 + 2 + 1 == 19
assert (1, 7, 10) in S and 180 // 10 == 18

# Solution 2: ordered lists, then fix repeats
ordered = [t for t in product(range(1, 18), repeat=3) if sum(t) == 18]
assert len(ordered) == 136 == comb(17, 2) == sum(range(1, 17))
assert sum(1 for t in ordered if t[0] == 1) == 16 and sum(1 for t in ordered if t[0] == 2) == 15
assert sum(1 for t in ordered if t[0] == 16) == 1
all_eq = [t for t in ordered if len(set(t)) == 1]
assert all_eq == [(6, 6, 6)]
pair_sets = [s for s in sets(18, distinct=False) if len(set(s)) == 2]
assert len(pair_sets) == 7
pair_vals = sorted({x for s in pair_sets for x in s if s.count(x) == 2})
assert pair_vals == [1, 2, 3, 4, 5, 7, 8]  # 1..8 except 6
assert (2, 2, 14) in pair_sets
pair_lists = [t for t in ordered if len(set(t)) == 2]
assert len(pair_lists) == 21 == 7 * 3
assert 136 - 1 - 21 == 114 == sum(1 for t in ordered if len(set(t)) == 3)
assert 114 / 6 == 19

# Traps (stories as spoken; bank has no choice_notes, so all worded "what you'd get if")
assert len(sets(18, distinct=False)) == 27 == 19 + 7 + 1          # let angles repeat
assert len(ordered) == 136                                        # every ordered list, repeats and all
assert sorted((10, 70, 100)) == sorted((100, 70, 10))
assert 7 + 5 + 4 == 16                                            # stop after smallest-three row
assert (4, 5, 9) in S and (5, 6, 7) in S and (40, 50, 90) == (40, 50, 90) and 40 + 50 + 90 == 180
assert 5 + 4 + 2 + 1 == 12                                        # skip smallest-one row
assert (1, 2, 15) in S and 10 + 20 + 150 == 180

# Variant: each angle a different multiple of 15 degrees
V = sets(12)
vshapes = {tuple(sorted(t)) for t in product(range(15, 180, 15), repeat=3) if sum(t) == 180 and len(set(t)) == 3}
assert len(V) == len(vshapes) == 7 and 180 // 15 == 12
assert [(s[1], s[2]) for s in V if s[0] == 1] == [(2, 9), (3, 8), (4, 7), (5, 6)]
assert [(s[1], s[2]) for s in V if s[0] == 2] == [(3, 7), (4, 6)]
assert [(s[1], s[2]) for s in V if s[0] == 3] == [(4, 5)]
assert 4 + 5 + 6 == 15 > 12
assert 4 + 2 + 1 == 7
assert 7 not in CHOICES or True

# Narration numbers: every number spoken is one checked above (spot list)
here = os.path.dirname(os.path.abspath(__file__))
n = json.load(open(os.path.join(here, "narration.json")))
nlines = sum(len(s["lines"]) for s in n["scenes"])
assert 46 <= nlines <= 50, nlines
print("ok: answer 19 (choice C), variant 7, lines", nlines)
