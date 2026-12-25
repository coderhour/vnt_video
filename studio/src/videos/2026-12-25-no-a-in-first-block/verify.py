"""Checks every number in the script by brute force. Run from anywhere."""
import json, re
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def rows(n):
    """All rows of n A, n B, n C: no A in block 1, no B in block 2, no C in block 3."""
    out = []
    for a in combinations(range(3 * n), n):
        rest = [i for i in range(3 * n) if i not in a]
        for b in combinations(rest, n):
            r = "".join("A" if i in a else "B" if i in b else "C" for i in range(3 * n))
            if "A" not in r[:n] and "B" not in r[n:2 * n] and "C" not in r[2 * n:]:
                out.append(r)
    assert len(set(out)) == len(out)
    return out


R = rows(3)
CHOICES = [2, 20, 27, 54, 56]
assert len(R) == 56 == CHOICES[4]

# Solution 1: x = B tiles in block 1 fixes the letters of every block
assert Counter(r[:3].count("B") for r in R) == {0: 1, 1: 27, 2: 27, 3: 1}
CONTENT = {0: ("CCC", "AAA", "BBB"), 1: ("BCC", "AAC", "ABB"), 2: ("BBC", "ACC", "AAB"), 3: ("BBB", "CCC", "AAA")}
for r in R:
    blocks = tuple("".join(sorted(r[i:i + 3])) for i in (0, 3, 6))
    assert blocks == CONTENT[r[:3].count("B")]

# Solution 2: place A first (20 ways); 2 ways give 1 row, 18 ways give 3 rows
by_a = Counter(tuple(i for i, c in enumerate(r) if c == "A") for r in R)
assert len(by_a) == 20 == comb(6, 3) == 6 * 5 * 4 // 6
assert Counter(by_a.values()) == {1: 2, 3: 18}
assert all((n == 1) == (a in [(3, 4, 5), (6, 7, 8)]) for a, n in by_a.items())
assert 18 * 3 + 2 == 56
# the picture used in sol2-fill / sol2-split
assert {r for r in R if r[3:] == "ACCABA"} == {"BBCACCABA", "BCBACCABA", "CBBACCABA"}

# Traps
assert sum(all(len(set(r[i:i + 3])) == 1 for i in (0, 3, 6)) for r in R) == 2  # A: single-letter blocks
assert sum(r[:3].count("B") == 1 for r in R) == 27                            # C
assert sum(r[:3].count("B") in (1, 2) for r in R) == 54                       # D

# Variant: four of each
V = rows(4)
assert Counter(r[:4].count("B") for r in V) == {0: 1, 1: 64, 2: 216, 3: 64, 4: 1}
assert len(V) == 346 and comb(4, 2) == 6

# Script and packaging limits
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
for l in lines:
    assert len(re.sub(r"<[^>]+>\s*", "", l)) <= 100, l
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00" in meta["description"]
print("ok", len(lines), "lines")
