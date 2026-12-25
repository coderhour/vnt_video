"""Checks for 2026-12-24-lcm-360-gcd-1-triples (amc_practice_amc10_mock_test_template:c2-049)."""
import json
from collections import Counter
from itertools import product
from math import gcd, lcm
from pathlib import Path


def triples(L, G):
    divs = [d for d in range(1, L + 1) if L % d == 0]
    return [t for t in product(divs, repeat=3) if lcm(*t) == L and gcd(*t) == G]


good = triples(360, 1)
choices = [660, 1296, 1728, 2916, 4921]
assert choices.index(len(good)) == 1  # bank correct_index
assert len(good) > 1000               # the hook

# Example on screen, and its reordering
assert (40, 9, 18) in good and (9, 40, 18) in good and gcd(9, 18) == 9
assert 2**3 * 3**2 * 5 == 360
twos, threes, fives = (3, 0, 1), (0, 2, 2), (1, 0, 0)
assert tuple(2**x * 3**y * 5**z for x, y, z in zip(twos, threes, fives)) == (40, 9, 18)


def pats(lo, hi):
    return [p for p in product(range(lo, hi + 1), repeat=3) if max(p) == hi and min(p) == lo]


def shapes(lo, hi):
    return Counter(tuple(sorted(p, reverse=True)) for p in pats(lo, hi))


# Solution 1
assert shapes(0, 3) == {(3, 1, 0): 6, (3, 2, 0): 6, (3, 3, 0): 3, (3, 0, 0): 3}
assert shapes(0, 2) == {(2, 1, 0): 6, (2, 2, 0): 3, (2, 0, 0): 3}
assert shapes(0, 1) == {(1, 1, 0): 3, (1, 0, 0): 3}
assert [len(pats(0, e)) for e in (3, 2, 1)] == [18, 12, 6]
assert 18 * 12 == 216 and 216 * 6 == 1296

# Solution 2: all, no top, no zero, neither
rows = {}
for e in (3, 2, 1):
    al = list(product(range(e + 1), repeat=3))
    rows[e] = (len(al), sum(e not in p for p in al), sum(0 not in p for p in al),
               sum(e not in p and 0 not in p for p in al))
assert rows == {3: (64, 27, 27, 8), 2: (27, 8, 8, 1), 1: (8, 1, 1, 0)}
assert [a - b - c + d for a, b, c, d in rows.values()] == [18, 12, 6]

# Traps
divs = [d for d in range(1, 361) if 360 % d == 0]
assert sum(lcm(*t) == 360 for t in product(divs, repeat=3)) == 4921
assert [a - b for a, b, _, _ in rows.values()] == [37, 19, 7] and 37 * 19 * 7 == 4921
assert [a - b - c for a, b, c, _ in rows.values()] == [10, 11, 6] and 10 * 11 * 6 == 660
assert 18 * 12 * 8 == 1728
assert 18 * 27 * 6 == 2916

# Variant
assert 2**3 * 5**2 == 200
assert len(triples(200, 5)) == 108 == 18 * 6
assert shapes(1, 2) == {(2, 2, 1): 3, (2, 1, 1): 3}

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
print("all checks pass")
