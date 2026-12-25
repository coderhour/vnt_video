"""Checks for 2026-12-24-no-empty-row-or-column (amc_practice_amc10_mixed_template:c4-137)."""
import json
from collections import Counter
from itertools import product
from pathlib import Path

CHOICES = [174, 216, 262, 264, 265]
CORRECT_INDEX = 4


def empty_cols(g):
    return tuple(j for j, col in enumerate(zip(*g)) if not any(col))


def count(rows, cols):
    pats = list(product((0, 1), repeat=cols))
    return sum(all(map(any, g)) and not empty_cols(g) for g in product(pats, repeat=rows))


# question, by brute force over all 512 fillings
assert count(3, 3) == CHOICES[CORRECT_INDEX] == 265

# solution 1
PATS = [p for p in product((0, 1), repeat=3) if any(p)]
assert len(PATS) == 7
ROWS_OK = list(product(PATS, repeat=3))
assert len(ROWS_OK) == 343
for j in range(3):
    assert sum(j in empty_cols(g) for g in ROWS_OK) == 27
    assert sum(p[j] == 0 for p in PATS) == 3
two_empty = [g for g in ROWS_OK if len(empty_cols(g)) == 2]
assert len(two_empty) == 3 and all(g[0] == g[1] == g[2] and sum(g[0]) == 1 for g in two_empty)
assert not any(len(empty_cols(g)) == 3 for g in ROWS_OK)
assert 343 - 3 * 27 + 3 == 265

# solution 2: columns reached by the top two rows
pairs, ways, fills = Counter(), {}, Counter()
for a, b in product(PATS, repeat=2):
    reach = tuple(x | y for x, y in zip(a, b))
    k = sum(reach)
    w = sum(all(x | y for x, y in zip(reach, c)) for c in PATS)
    assert ways.setdefault(k, w) == w
    pairs[k] += 1
    fills[k] += w
assert pairs == {1: 3, 2: 21, 3: 25} and sum(pairs.values()) == 49
assert ways == {1: 2, 2: 4, 3: 7}
assert fills == {1: 6, 2: 84, 3: 175} and sum(fills.values()) == 265

# traps
ALL = list(product(product((0, 1), repeat=3), repeat=3))
bad_row = {g for g in ALL if not all(map(any, g))}
bad_col = {g for g in ALL if empty_cols(g)}
assert (len(ALL), len(bad_row), len(bad_col), len(bad_row & bad_col)) == (512, 169, 169, 91)
assert [512 - 169 - 169, 6**3, 343 - 81, 343 - 81 + 3 - 1] == CHOICES[:4]
assert 174 + 91 == 265

# variant: 4 kids (rows), 3 clubs (columns)
assert count(4, 3) == 7**4 - 3 * 3**4 + 3 == 2401 - 243 + 3 == 2161

# example grids named in brief.md
G = lambda s: [tuple(map(int, r)) for r in s.split("/")]
ok = lambda g: all(map(any, g)) and not empty_cols(g)
assert ok(G("110/001/100")) and ok(G("110/001/100/011"))
assert empty_cols(G("011/010/001")) == (0,) and all(map(any, G("011/010/001")))
assert empty_cols(G("001/001/001")) == (0, 1)
assert ok(G("100/100/011")) and ok(G("100/110/001")) and ok(G("110/011/100"))
assert empty_cols(G("011/001/000")) == (0,) and not all(map(any, G("011/001/000")))

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("ok", len(lines), "lines; longest", max(map(len, lines)))
