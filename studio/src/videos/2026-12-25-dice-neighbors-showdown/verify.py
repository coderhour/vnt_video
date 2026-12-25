"""Verify every number in 2026-12-25-dice-neighbors-showdown (amc_practice_amc10_counting_template:c1-448)."""
import json
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path


def near(a, b, d=1):
    return abs(a - b) == d


def quiet(r, d=1):
    return not any(near(a, b, d) for a, b in combinations(r, 2))


def by_kind(faces, d=1):
    q = [r for r in product(range(1, faces + 1), repeat=3) if quiet(r, d)]
    return [sum(len(set(r)) == k for r in q) for k in (1, 2, 3)]


rolls = list(product(range(1, 7), repeat=3))
assert len(rolls) == 216
hits = [r for r in rolls if not quiet(r)]
P = F(len(hits), 216)
choices = [F(5, 12), F(1, 2), F(5, 9), F(7, 12), F(25, 36)]
assert len(hits) == 126 and P == F(7, 12) and choices.index(P) == 3 and P > F(1, 2)  # D
assert (126 // 18, 216 // 18) == (7, 12) and 126 % 18 == 216 % 18 == 0

# solution 1
assert by_kind(6) == [6, 60, 24] and 216 - (6 + 60 + 24) == 126
pairs = list(combinations(range(1, 7), 2))
nb = [p for p in pairs if near(*p)]
assert len(pairs) == 15 and nb == [(1, 2), (2, 3), (3, 4), (4, 5), (5, 6)] and len(pairs) - len(nb) == 10
two_five = [r for r in rolls if set(r) <= {2, 5}]
assert len(two_five) == 8 and sum(len(set(r)) == 2 for r in two_five) == 6
assert [t for t in combinations(range(1, 7), 3) if quiet(t)] == [(1, 3, 5), (1, 3, 6), (1, 4, 6), (2, 4, 6)]

# solution 2: dice in the order red, blue, green
which = [[near(r[i], r[j]) for i, j in ((0, 1), (0, 2), (1, 2))] for r in rolls]
assert sum(near(a, b) for a, b in product(range(1, 7), repeat=2)) == 10
assert [sum(w[k] for w in which) for k in range(3)] == [60, 60, 60]
assert [sum(near(r, b) and near(b, g) for r, g in product(range(1, 7), repeat=2)) for b in range(1, 7)] == [1, 4, 4, 4, 4, 1]
assert sum(sum(w) == 2 for w in which) == 54 == 3 * 18
assert not any(all(w) for w in which)
assert 180 - 54 == 126
assert near(3, 4) and near(4, 3) and not near(3, 3) and not near(6, 1)

# traps
assert F(90, 216) == choices[0]                                        # A: quiet rolls
assert 6 + 60 == 66 and 216 - 66 == 150 and F(150, 216) == choices[4]  # E: trios forgotten
assert F(sum(not quiet(r, 2) for r in rolls), 216) == choices[1]       # B: differ by exactly 2
assert F(sum(len(set(r)) == 3 for r in rolls), 216) == F(120, 216) == choices[2]  # C: all different
assert quiet((1, 3, 5)) and not quiet((3, 3, 4))

# variant: numbers 1 to 5, three draws with replacement
assert by_kind(5) == [5, 36, 6]
assert sum(near(*p) for p in combinations(range(1, 6), 2)) == 4 and len(list(combinations(range(1, 6), 2))) == 10
assert [t for t in combinations(range(1, 6), 3) if quiet(t)] == [(1, 3, 5)]
v = sum(not quiet(r) for r in product(range(1, 6), repeat=3))
assert v == 125 - 47 == 78 and F(v, 125) == F(78, 125)

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks passed:", P, "variant", F(v, 125), "lines", len(lines))
