"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def gaps(spots, n):
    p = (0, *spots, n + 1)
    return [b - a - 1 for a, b in zip(p, p[1:])]


# Every one of the C(52,4) equally likely sets of ace positions (270725).
total, sums, one = 0, [0] * 5, 0
for s in combinations(range(1, 53), 4):
    total += s[0]
    for i, g in enumerate(gaps(s, 52)):
        sums[i] += g
N = comb(52, 4)
assert F(total, N) == F(53, 5)
assert all(F(x, N) == F(48, 5) for x in sums)
assert F(48, 5) + F(5, 5) == F(53, 5) == F(52 + 1, 4 + 1)
assert F(21, 2) < F(53, 5) < 11  # "just over ten and a half"

# Bank
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"))


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-850":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if r := find(v):
                return r


q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(\frac{53}{5}\)" and q["correct_index"] == 2

# Tiny deck: 2 aces, 2 others
tiny = [gaps(s, 4) for s in combinations(range(1, 5), 2)]
assert tiny == [[0, 0, 2], [0, 1, 1], [0, 2, 0], [1, 0, 1], [1, 1, 0], [2, 0, 0]]
assert [sum(c) for c in zip(*tiny)] == [4, 4, 4]

# Example row, its swap, and the circle jumps
row = (4, 15, 27, 45)
assert gaps(row, 52) == [3, 10, 11, 17, 7] and sum(gaps(row, 52)) == 48
assert gaps((11, 15, 27, 45), 52) == [10, 3, 11, 17, 7]
jumps = [b - a for a, b in zip((0, *row), (*row, 53))]
assert jumps == [4, 11, 12, 18, 8] and sum(jumps) == 53

# One card against four aces: first with chance 1/5 (position 1 of 5)
assert 48 * F(1, 5) + 1 == F(53, 5)

# Traps
assert F(52, 5) == F(48, 5) + F(4, 5)            # B: shares the aces too
assert F(52, 4) == 13 == F(48, 4) + 1            # 13: no gap after the last ace
assert F(48 + 1, 4) == F(49, 4) and F(52 + 1, 4) == F(53, 4)  # D, E

# Variant: 3 red, 7 blue, second red
pos = [s[1] for s in combinations(range(1, 11), 3)]
assert F(sum(pos), len(pos)) == 2 * F(7, 4) + 2 == F(7, 2) + F(4, 2) == F(11, 2) == F(1 + 10, 2)

n = json.load(open(HERE / "narration.json"))
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
