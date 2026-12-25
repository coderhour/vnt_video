"""Checks for 2026-12-25-every-line-adds-to-three (amc_practice_amc10_counting_template:c5-143).
3x3 grids of whole numbers >= 0, every row and column adds to 3.  Answer 55 (choice C); no-3 variant 31."""
import json
from collections import Counter
from itertools import combinations, combinations_with_replacement, permutations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [6, 21, 55, 100, 1000]


def brute(s, top=None):
    """All 3x3 grids with line sum s, tried square by square with no forcing."""
    top = s if top is None else top
    return {g for g in product(range(top + 1), repeat=9)
            if all(sum(g[3 * i:3 * i + 3]) == s and sum(g[i::3]) == s for i in range(3))}


grids = brute(3)
assert len(grids) == 55 == CHOICES[2]
assert (2, 1, 0, 0, 1, 2, 1, 1, 1) in grids  # example grid

# Solution 1
rows = [r for r in product(range(4), repeat=3) if sum(r) == 3]
assert Counter(tuple(sorted(r)) for r in rows) == {(0, 0, 3): 3, (0, 1, 2): 6, (1, 1, 1): 1}


def seconds(a):
    return [b for b in rows if all(x + y <= 3 for x, y in zip(a, b))]


assert seconds((3, 0, 0)) == [(0, 0, 3), (0, 1, 2), (0, 2, 1), (0, 3, 0)]
assert seconds((2, 1, 0)) == [(0, 0, 3), (0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 1, 1), (1, 2, 0)]
assert set(seconds((1, 1, 1))) == {r for r in rows if 3 not in r} and len(seconds((1, 1, 1))) == 7
for a in rows:
    assert len(seconds(a)) == {3: 4, 2: 6, 1: 7}[max(a)]
    for b in rows:
        assert sum(3 - x - y for x, y in zip(a, b)) == 3  # last row adds up on its own
assert (2 + 2, 3 - 4) == (4, -1) and (2, 0, 1) not in seconds((2, 1, 0))
assert 3 * 4 + 6 * 6 + 1 * 7 == 12 + 36 + 7 == 55

# Solution 2: layers as sets of squares 0..8
layers = [frozenset(3 * r + c for r, c in enumerate(p)) for p in permutations(range(3))]
green = [frozenset(3 * r + (k + r) % 3 for r in range(3)) for k in range(3)]
purple = [frozenset(3 * r + (k - r) % 3 for r in range(3)) for k in range(3)]
assert len(layers) == 6 and set(layers) == set(green) | set(purple) and not set(green) & set(purple)
for g in green:
    assert all(len(g & p) == 1 for p in purple)
stacks = list(combinations_with_replacement(layers, 3))
assert Counter(len(set(s)) for s in stacks) == {1: 6, 2: 30, 3: 20} and len(stacks) == 56
made = Counter(tuple(sum(q in l for l in s) for q in range(9)) for s in stacks)
assert set(made) == grids and [g for g, n in made.items() if n > 1] == [(1,) * 9] and made[(1,) * 9] == 2
# zeros block all six layers exactly when they contain a full line or a 2-rows-by-2-columns block
lines = [{3 * i + j for j in range(3)} for i in range(3)] + [{i + 3 * j for j in range(3)} for i in range(3)]
blocks = [{3 * r + c for r in rr for c in cc} for rr in combinations(range(3), 2) for cc in combinations(range(3), 2)]
for m in range(512):
    z = {q for q in range(9) if m >> q & 1}
    assert all(l & z for l in layers) == any(b <= z for b in lines + blocks)
G1, G2, P3 = {0, 4, 8}, {1, 5, 6}, {1, 3, 8}
assert [sum(q in l for l in (G1, G2, P3)) for q in range(9)] == [1, 2, 0, 1, 1, 1, 1, 0, 2]  # stack example
# peel example in the brief: 210/012/111
peel = [(2, 1, 0, 0, 1, 2, 1, 1, 1), (1, 1, 0, 0, 0, 2, 1, 1, 0), (0, 1, 0, 0, 0, 1, 1, 0, 0), (0,) * 9]
for u, v in zip(peel, peel[1:]):
    assert frozenset(q for q in range(9) if u[q] - v[q] == 1) in layers and all(x - y in (0, 1) for x, y in zip(u, v))

# traps
assert sum(all(3 in g[3 * i:3 * i + 3] for i in range(3)) for g in grids) == 6
assert len(brute(2)) == 21
assert len(rows) ** 2 == 100 and 100 - 55 == 45 and len(rows) ** 3 == 1000

# variant: no square holds a 3
assert len(brute(3, top=2)) == 31 == 6 * 4 + 7
keep = [b for b in seconds((2, 1, 0)) if 3 not in b and 3 not in [3 - x - y for x, y in zip((2, 1, 0), b)]]
assert keep == [(0, 1, 2), (0, 2, 1), (1, 0, 2), (1, 1, 1)]
assert all(3 not in [2 - y for y in b] for b in seconds((1, 1, 1)))

# script and metadata
n = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60
root = HERE.parents[3]
meta = json.loads((root / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "55" not in meta["title"]
print("all checks pass")
