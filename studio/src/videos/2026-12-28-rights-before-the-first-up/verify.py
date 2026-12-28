"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def gaps(spots, n):
    """Sizes of the gaps that the cutting steps (at 1-based spots) leave in n steps."""
    p = (0, *spots, n + 1)
    return tuple(b - a - 1 for a, b in zip(p, p[1:]))


# All 84 paths: 3 ups among 9 steps
paths = [gaps(s, 9) for s in combinations(range(1, 10), 3)]
N = len(paths)
assert N == comb(9, 3) == 9 * 8 * 7 // 6 == 84
for i in range(4):
    assert F(sum(g[i] for g in paths), N) == F(6, 4) == F(3, 2)

# Bank
q = json.loads((HERE.parents[4] / "vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-311":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if r := find(v):
                return r


q = find(q)
assert q["choices"] == [r"\(1\)", r"\(\frac{6}{5}\)", r"\(\frac{3}{2}\)", r"\(2\)", r"\(3\)"] and q["correct_index"] == 2

# Example paths
where = lambda s, ch="U": [i + 1 for i, c in enumerate(s) if c == ch]
assert gaps(where("RRRRRUURU"), 9)[0] == 5 and gaps(where("URRURRRUR"), 9)[0] == 0
row, swapped = "RURRRUURR", "RRRURUURR"
assert gaps(where(row), 9) == (1, 3, 0, 2) and gaps(where(swapped), 9) == (3, 1, 0, 2)
for p in (row, swapped, "RRRRRUURU", "URRURRRUR"):
    assert p.count("R") == 6 and p.count("U") == 3
# Swapping any two neighbouring gaps maps the set of paths onto itself
for i in range(3):
    assert {g[:i] + (g[i + 1], g[i]) + g[i + 2:] for g in paths} == set(paths)

# Tiny paths: 2 ups, 2 rights (same order as the table)
tiny = [gaps(s, 4) for s in combinations(range(1, 5), 2)]
assert tiny == [(0, 0, 2), (0, 1, 1), (0, 2, 0), (1, 0, 1), (1, 1, 0), (2, 0, 0)]
assert [sum(c) for c in zip(*tiny)] == [4, 4, 4]

# Solution 2: one painted right step (6 rights numbered) before all ups, chance 1/4
hits = sum(r < s[0] for s in combinations(range(1, 10), 3) for r in range(1, 10) if r not in s)
assert F(hits, 6 * N) == F(1, 4) and 6 * F(1, 4) == F(3, 2)

# Solution 3: paths by number of starting rights
table = [sum(g[0] == k for g in paths) for k in range(7)]
assert table == [28, 21, 15, 10, 6, 3, 1] == [comb(8 - k, 2) for k in range(7)] and sum(table) == 84
products = [k * t for k, t in enumerate(table)]
assert products == [0, 21, 30, 30, 24, 15, 6] and sum(products) == 126 and F(126, 84) == F(3, 2)

# Traps
assert F(6, 3) == 2                                # D: no gap after the last up
ends_up = [g for g in paths if g[3] == 0]
assert F(sum(g[0] for g in ends_up), len(ends_up)) == 2  # true only when a path ends with an up
assert F(6, 3 + 2) == F(6, 5)                      # B: five gaps
assert int(F(3, 2)) == 1                           # A: rounded down
assert row.count("U") == 3                         # E: number of ups

# Variant: (0,0) to (4,7), ups after the last right step
v = [gaps(s, 11) for s in combinations(range(1, 12), 4)]
assert len(v) == 330 and all(len(g) == 5 and sum(g) == 7 for g in v)
assert F(sum(g[-1] for g in v), len(v)) == F(7, 5) != F(7, 4)
assert gaps(where("URUURUUURRU", "R"), 11) == (1, 2, 3, 0, 1)

n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
