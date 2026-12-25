"""Every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations
from math import comb
from pathlib import Path


def columns(n):
    """All paths (0,0)->(n,n), each as its up steps per x-value (n+1 columns)."""
    out = []
    for ups in combinations(range(2 * n), n):
        cols = [0] * (n + 1)
        x = 0
        for i in range(2 * n):
            if i in ups:
                cols[x] += 1
            else:
                x += 1
        out.append(tuple(cols))
    assert len(set(out)) == len(out)  # the up-counts name the path uniquely
    return out


allp = columns(5)
good = [c for c in allp if max(c) <= 2]
bad = [c for c in allp if max(c) >= 3]
assert len(allp) == comb(10, 5) == 252
assert len(good) == 126 and len(bad) == 126 == 6 * 21

# Solution 1: by number of columns with 2 ups
assert Counter(c.count(2) for c in good) == {0: 6, 1: 60, 2: 60}
assert 6 * comb(5, 2) == 60 and comb(6, 2) == 15 and 15 * 4 == 60

# Solution 2: remove 3 ups from the tall column <-> (column, any path to (5,2))
assert all(sum(v >= 3 for v in c) == 1 for c in bad)
lifted = {(i, tuple(v - 3 * (j == i) for j, v in enumerate(c))) for c in bad for i in range(6) if c[i] >= 3}
assert len(lifted) == 126 and all(sum(s) == 2 for _, s in lifted)
assert comb(7, 2) == 21 == len({s for _, s in lifted})
assert Counter(next(i for i, v in enumerate(c) if v >= 3) for c in bad) == {i: 21 for i in range(6)}

# Example paths drawn in the brief
assert (1, 0, 2, 1, 1, 0) in good and (0, 3, 0, 1, 1, 0) in bad and (0, 1, 3, 1, 0, 0) in bad
assert (2, (0, 1, 0, 1, 0, 0)) in lifted
assert all(c in good for c in [(1, 1, 1, 0, 1, 1), (2, 1, 0, 1, 1, 0), (2, 0, 2, 0, 1, 0)])

# Traps
assert comb(10, 4) == 210 and 252 - 6 == 246 and 126 + 10 == 136

# Variant: (4,4)
v = columns(4)
vg = [c for c in v if max(c) <= 2]
assert len(v) == comb(8, 4) == 70 and len(v) - len(vg) == 25 == 5 * comb(5, 1) and len(vg) == 45
assert Counter(c.count(2) for c in vg) == {0: 5, 1: 30, 2: 10}

# Bank answer
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-470":
                return o
            o = list(o.values())
        return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "126" in q["choices"][q["correct_index"]] and q["correct_index"] == 0

lines = [l for s in json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l.replace("<short pause> ", "")) <= 100 for l in lines), [l for l in lines if len(l) > 100]
print("ok", len(lines), "lines")
