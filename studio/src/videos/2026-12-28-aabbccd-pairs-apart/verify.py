"""Verify 2026-12-28-aabbccd-pairs-apart (amc_practice_amc10_counting_template:c1-181).

Distinct arrangements of A,A,B,B,C,C,D with no two identical letters adjacent.
Answer 246 (choice C). Variant: BALLAD -> 84.
"""
import json
from itertools import permutations
from math import comb, factorial as F
from pathlib import Path


def rows(s):
    return {"".join(p) for p in permutations(s)}


def touches(r):
    return sum(a == b for a, b in zip(r, r[1:]))


ALL = rows("AABBCCD")
assert len(ALL) == 630 == F(7) // 8 and F(7) == 5040
ANSWER = sum(touches(r) == 0 for r in ALL)
assert ANSWER == 246
choices = [90, 222, 246, 270, 450]
assert choices.index(ANSWER) == 2
assert ANSWER * 2 < 630                          # "fewer than half of all the rows"
assert "ABACBDC" in ALL and touches("ABACBDC") == 0

# Solution 1: inclusion-exclusion, every glued count by brute force
assert F(6) == 720 and 720 // 4 == 180 and F(5) // 2 == 60 and F(4) == 24
for pairs, n in [("A", 180), ("B", 180), ("C", 180), ("AB", 60), ("AC", 60), ("BC", 60), ("ABC", 24)]:
    assert sum(all(p * 2 in r for p in pairs) for r in ALL) == n, pairs
assert comb(3, 1) == comb(3, 2) == 3             # taken away 3 times, added back 3 times
assert 3 * 180 == 540 and 3 * 60 == 180
running = [630, 630 - 540, 630 - 540 + 180, 630 - 540 + 180 - 24]
assert running == [630, 90, 270, 246]
# brief's example rows
assert touches("AABBCDC") == 2 and "CC" not in "AABBCDC"
assert touches("AABBDCC") == 3

# Solution 2: six-tile rows by touches, then drop in the D
SIX = rows("AABBCC")
assert len(SIX) == 90
one_aa = [r for r in SIX if touches(r) == 1 and "AA" in r]


def by_base(rs):
    out = {}
    for r in rs:
        k = r.replace("A", "")
        out[k] = out.get(k, 0) + 1
    return out


assert rows("BBCC") == {"BCBC", "CBCB", "BCCB", "CBBC", "BBCC", "CCBB"}
assert by_base(one_aa) == {"BCBC": 5, "CBCB": 5, "BCCB": 1, "CBBC": 1}      # 10 + 2 = 12
assert "BCAACB" in one_aa and "CBAABC" in one_aa  # glued tile in the middle
assert sum(touches(r) == 1 for r in SIX) == 36 == 3 * 12
none = [r for r in SIX if touches(r) == 0]
assert comb(5, 2) == 10
assert by_base(none) == {"BCBC": 10, "CBCB": 10, "BCCB": 4, "CBBC": 4, "BBCC": 1, "CCBB": 1}
assert len(none) == 30 == 20 + 8 + 2
for r in SIX:
    good = sum(touches(r[:i] + "D" + r[i:]) == 0 for i in range(7))
    assert good == {0: 7, 1: 1}.get(touches(r), 0), r
assert 30 * 7 == 210 and 210 + 36 == ANSWER

# Wrong choices
assert running[1] == choices[0]                  # A: never adds the overlaps back
assert running[2] - 24 - 24 == choices[1]        # B: takes the 24 away twice
assert running[2] == choices[3]                  # D: forgets the last take-away
assert 630 - 180 == choices[4]                   # E: takes away one pair's rows only

# Variant
V = rows("BALLAD")
assert len(V) == 180 == F(6) // 4
assert sum("AA" in r for r in V) == sum("LL" in r for r in V) == 60 == F(5) // 2
assert sum("AA" in r and "LL" in r for r in V) == 24 == F(4)
assert 2 * 60 == 120
VARIANT = sum(touches(r) == 0 for r in V)
assert VARIANT == 180 - 120 + 24 == 84
assert touches("BALLAD") == 1                    # the word itself is a bad row

# Thumb row has exactly one touching pair
assert "ABACCDB" in ALL and touches("ABACCDB") == 1 and "CC" in "ABACCDB"

# Script limits
lines = [l for s in json.loads((Path(__file__).with_name("narration.json")).read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)

print("answer", ANSWER, "variant", VARIANT, "lines", len(lines), "all checks pass")
