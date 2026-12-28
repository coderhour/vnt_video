"""Checks for 2026-12-28-lcm-72-gcd-1-triples (amc_practice_amc10_counting_template:c5-052)."""
import json
from collections import Counter
from itertools import product
from math import gcd, lcm
from pathlib import Path


def triples(L, G):
    divs = [d for d in range(1, L + 1) if L % d == 0]
    return [t for t in product(divs, repeat=3) if lcm(*t) == L and gcd(*t) == G]


good = triples(72, 1)
choices = [110, 162, 216, 288, 703]
assert choices.index(len(good)) == 2  # bank correct_index
assert len(good) > 200                # the hook

# Example on screen, and its reordering
assert (8, 9, 18) in good and (9, 8, 18) in good and gcd(9, 18) == 9
assert 2**3 * 3**2 == 72
twos, threes = (3, 0, 1), (0, 2, 2)
assert tuple(2**x * 3**y for x, y in zip(twos, threes)) == (8, 9, 18)


def pats(lo, hi):
    return [p for p in product(range(lo, hi + 1), repeat=3) if max(p) == hi and min(p) == lo]


def shapes(lo, hi):
    return Counter(tuple(sorted(p, reverse=True)) for p in pats(lo, hi))


# Solution 1
assert shapes(0, 3) == {(3, 1, 0): 6, (3, 2, 0): 6, (3, 3, 0): 3, (3, 0, 0): 3}
assert shapes(0, 2) == {(2, 1, 0): 6, (2, 2, 0): 3, (2, 0, 0): 3}
assert [len(pats(0, e)) for e in (3, 2)] == [18, 12] and 18 * 12 == 216

# Solution 2: all, no top, no zero, neither
rows = {}
for e in (3, 2):
    al = list(product(range(e + 1), repeat=3))
    rows[e] = (len(al), sum(e not in p for p in al), sum(0 not in p for p in al),
               sum(e not in p and 0 not in p for p in al))
assert rows == {3: (64, 27, 27, 8), 2: (27, 8, 8, 1)}
assert [a - b - c + d for a, b, c, d in rows.values()] == [18, 12]

# Traps
divs = [d for d in range(1, 73) if 72 % d == 0]
assert sum(lcm(*t) == 72 for t in product(divs, repeat=3)) == 703                        # E
assert [a - b for a, b, _, _ in rows.values()] == [37, 19] and 37 * 19 == 703
assert [a - b - c for a, b, c, _ in rows.values()] == [10, 11] and 10 * 11 == 110         # A
assert 6 + 3 == 9 and 18 * 9 == 162                                                      # B
over = Counter()                                                                         # D
for i, j in product(range(3), repeat=2):
    if i != j:
        for last in range(4):
            p = [last] * 3
            p[i], p[j] = 3, 0
            over[tuple(p)] += 1
assert sum(over.values()) == 3 * 2 * 4 == 24 and 24 * 12 == 288
assert {p for p, n in over.items() if n == 2} == {p for p in pats(0, 3) if len(set(p)) == 2}
assert set(over) == set(pats(0, 3)) and max(over.values()) == 2

# Variant: lcm 72, gcd 2
assert shapes(1, 3) == {(3, 2, 1): 6, (3, 3, 1): 3, (3, 1, 1): 3}
assert len(triples(72, 2)) == 144 == 12 * 12

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(n["captions"]) <= set(lines)
long = [x for x in lines if len(n["captions"].get(x, x)) > 97]  # one 97-char line is the parent clip
assert not long, long
print("all checks pass,", len(lines), "lines")
