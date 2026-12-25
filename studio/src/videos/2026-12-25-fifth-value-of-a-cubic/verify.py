"""Checks for amc_practice_amc10_mock_test_template:c4-126. Run from any directory."""
import json
from fractions import Fraction as F
from itertools import product
from math import prod
from pathlib import Path


def P(vals, x):
    """Lagrange: the polynomial of degree < len(vals) through (0, vals[0]), (1, vals[1]), ..."""
    n = range(len(vals))
    return sum(F(vals[i] * prod(x - j for j in n if j != i), prod(i - j for j in n if j != i)) for i in n)


def diffs(row):
    return [b - a for a, b in zip(row, row[1:])]


# Main question
S = list(product((0, 1), repeat=4))
val = {s: P(s, 4) for s in S}
assert sorted(set(val.values())) == [-7, -6, -3, -2, -1, 0, 1, 2, 3, 4, 7, 8]
for s, v in val.items():
    assert v == 4 * s[3] - 6 * s[2] + 4 * s[1] - s[0]
    d3 = diffs(diffs(diffs([*s, v])))
    assert d3[0] == d3[1]
choices = [6, 8, 9, 12, 16]
assert choices.index(len(set(val.values()))) == 3

# Solution 1: warm-up table and the 3 x 4 grid
cubes = [x**3 for x in range(5)]
assert diffs(cubes) == [1, 7, 19, 37] and diffs(diffs(cubes)) == [6, 12, 18] and diffs(diffs(diffs(cubes))) == [6, 6]
base = [0, -1, -6, -7]
assert [b + 4 for b in base] == [4, 3, -2, -3] and [b + 8 for b in base] == [8, 7, 2, 1]
assert {b + k for b in base for k in (0, 4, 8)} == set(val.values())

# Solution 2: block weights, twins, no other repeats
assert [P([int(i == j) for j in range(4)], 4) for i in range(4)] == [-1, 4, -6, 4]
pairs = [(s, t) for s in S for t in S if s < t and val[s] == val[t]]
assert len(pairs) == 4 and all((s[1], s[3]) == (0, 1) and (t[1], t[3]) == (1, 0) and s[::2] == t[::2] for s, t in pairs)
assert not any(abs(a - b) in (4, 8) for a in base for b in base)

# Traps
assert sorted({3 * d - 3 * c + b for a, b, c, d in S}) == [-3, -2, 0, 1, 3, 4]  # A: 6
assert max(val.values()) == 8                                                   # B
assert sorted({a + 3 * b + 3 * c + d for a, b, c, d in S}) == list(range(9))     # C: 9
assert len(S) == 16                                                             # E

# Variant: degree <= 2, values in {0, 1, 2}
assert sorted({P(s, 3) for s in product(range(3), repeat=3)}) == list(range(-6, 9))
assert all(P(s, 3) == 3 * s[2] - 3 * s[1] + s[0] for s in product(range(3), repeat=3))
assert len(range(-6, 9)) == 15

# Hook curve (1, 0, 1, 0 -> -7) and its closed form in the brief
hook = lambda x: -(x - 1) * (x - 3) * (2 * x - 1) / F(3)
assert all(P((1, 0, 1, 0), F(k, 50)) == hook(F(k, 50)) for k in range(201)) and hook(F(4)) == -7
ys = [float(hook(F(k, 50))) for k in range(201)]
if __name__ == "__main__":
    print("hook curve on [0,4]: min %.3f max %.3f" % (min(ys), max(ys)))
    every = [float(P(s, F(k, 50))) for s in S for k in range(151)]
    print("all 16 curves on [0,3]: min %.3f max %.3f" % (min(every), max(every)))

n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60 and len(n["title"]) <= 60
print("all checks pass")
