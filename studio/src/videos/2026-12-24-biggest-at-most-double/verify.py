"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from itertools import combinations
from pathlib import Path


def sets(n, k):
    """Nonempty subsets of 1..n with largest <= k * smallest (brute force)."""
    return [c for r in range(1, n + 1) for c in combinations(range(1, n + 1), r) if c[-1] <= k * c[0]]


def by(ss, i, n):
    return [sum(s[i] == v for s in ss) for v in range(1, n + 1)]


S = sets(12, 2)
assert len(S) == 189
assert 2**12 == 4096 and len(S) < 200  # intro

# Solution 1: by smallest
low = by(S, 0, 12)
assert low == [2, 4, 8, 16, 32, 64, 32, 16, 8, 4, 2, 1]
for a in range(1, 13):
    joiners = range(a + 1, min(2 * a, 12) + 1)
    assert low[a - 1] == 2 ** len(joiners)
assert sum(low[:6]) == 126 and sum(low[6:]) == 63

# Solution 2: by largest
high = by(S, -1, 12)
assert high == [1, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32, 64]
for b in range(1, 13):
    joiners = [x for x in range(1, b) if 2 * x >= b]
    assert high[b - 1] == 2 ** len(joiners)
assert [x for x in range(1, 10) if 2 * x >= 10] == [5, 6, 7, 8, 9]
assert [x for x in range(1, 11) if 2 * x >= 11] == [6, 7, 8, 9, 10]
assert 2 + 4 + 8 + 16 + 32 == 62 and 2 * 62 + 1 + 64 == 189

# Examples
assert (4, 5, 8) in S and (4, 5, 9) not in S and (5,) in S and (12,) in S

# Wrong choices
assert sum(s[0] >= 7 for s in S) == 63          # A
assert sum(s[0] <= 6 for s in S) == 126         # B
assert sum(len(s) > 1 for s in S) == 177        # C
assert len([s for s in S if s != (12,)]) == 188  # D

# Variant: 1..8, largest at most three times smallest
V = sets(8, 3)
assert by(V, 0, 8) == [4, 16, 32, 16, 8, 4, 2, 1] and len(V) == 83
assert by(V, -1, 8) == [1, 2, 4, 4, 8, 16, 16, 32]

# Script contract
here = Path(__file__).resolve().parent
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 100 for l in lines), [l for l in lines if len(l) > 100]
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass;", len(lines), "lines; title", len(meta["title"]), "chars")
