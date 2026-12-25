"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
import os
from itertools import combinations, permutations
from math import factorial, gcd

HERE = os.path.dirname(os.path.abspath(__file__))


def good(row, bad=None):
    return all(gcd(a, b) == 1 if bad is None else {a, b} not in bad for a, b in zip(row, row[1:]))


# Question: straight brute force over all 7! orders
rows = [r for r in permutations(range(1, 8)) if good(r)]
choices = [864, 1008, 1152, 1440, 5040]
assert len(rows) == 864 == choices[0]
bad = [set(p) for p in combinations(range(1, 8), 2) if gcd(*p) > 1]
assert bad == [{2, 4}, {2, 6}, {3, 6}, {4, 6}]
assert not any({1, 5, 7} & b for b in bad)
assert gcd(4, 5) == 1 and gcd(4, 6) == 2
assert min(factorial(7) - c for c in choices[:4]) > 3000  # "thousands", true without giving the answer away

# Solution 1: place odds, then 6, 2, 4 into gaps, for every odd order
odd_orders = list(permutations((1, 3, 5, 7)))
assert len(odd_orders) == 24


def build(odds, where):
    """where: gap index -> even number; gap i is just before odds[i], the last gap is after the row."""
    out = []
    for i in range(len(odds) + 1):
        out += [where[i]] if i in where else []
        out += [odds[i]] if i < len(odds) else []
    return tuple(out)


built = []
for o in odd_orders:
    k = o.index(3)
    ok6 = [g for g in range(5) if g not in (k, k + 1)]
    assert len(ok6) == 3
    piles = {g: [build(o, {g: 6, a: 2, b: 4}) for a in range(5) for b in range(5) if len({g, a, b}) == 3] for g in range(5)}
    assert all(len(p) == 12 for p in piles.values())  # Solution 2: five equal piles, 60 rows
    assert all(all(good(r) for r in piles[g]) == (g in ok6) and any(good(r) for r in piles[g]) == (g in ok6) for g in range(5))
    built += [r for g in ok6 for r in piles[g]]
assert len(built) == len(set(built)) and set(built) == set(rows)
assert 24 * 3 == 72 and 4 * 3 == 12 and 72 * 12 == 864 == 24 * 3 * 4 * 3
assert 5 * 4 * 3 == 60 == 5 * 12 and 3 * 12 == 36 and 24 * 36 == 864
assert build((1, 3, 5, 7), {3: 6, 0: 2, 2: 4}) == (2, 1, 3, 4, 5, 6, 7) and good((2, 1, 3, 4, 5, 6, 7))

# Traps: rows per odd order = 42, 48, 60
assert factorial(7) == 5040
evens_only = [r for r in permutations(range(1, 8)) if good(r, [b for b in bad if b != {3, 6}])]
assert len(evens_only) == 1440 == 24 * 60
assert 24 * 4 * 12 == 1152 == 24 * 48
left_only = [r for r in evens_only if (6, 3) not in zip(r, r[1:])]
assert len(left_only) == 1152  # one side of 3 blocked
assert 1008 == 24 * 42 and 42 / 12 == 3.5

# Variant: 1 to 6
v = [r for r in permutations(range(1, 7)) if good(r)]
assert len(v) == 72 == 6 * 2 * 3 * 2 and 6 * 2 == 12 and 12 * 6 == 72
for o in permutations((1, 3, 5)):
    k = o.index(3)
    assert len([g for g in range(4) if g not in (k, k + 1)]) == 2
assert (6, 1, 2, 3, 4, 5) in v and build((1, 3, 5), {0: 6, 1: 2, 2: 4}) == (6, 1, 2, 3, 4, 5)

# Script shape
n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass: answer", len(rows), "| variant", len(v), "| lines", len(lines))
