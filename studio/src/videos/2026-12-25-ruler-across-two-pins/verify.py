"""Brute-force every number in the script. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations, product
from math import gcd
from pathlib import Path


def lines(w, h):
    """All lines through >= 2 dots of a w x h grid: {frozenset of dots: direction (dx, dy)}."""
    pts, out = list(product(range(w), range(h))), {}
    for (a, b), (c, d) in combinations(pts, 2):
        on = frozenset(p for p in pts if (c - a) * (p[1] - b) == (d - b) * (p[0] - a))
        g = gcd(c - a, d - b)
        dx, dy = (c - a) // g, (d - b) // g
        out[on] = (dx, dy) if dx > 0 or (dx == 0 and dy > 0) else (-dx, -dy)
    return out


L = lines(4, 4)
size = Counter(map(len, L))
assert len(L) == 62 and size == {4: 10, 3: 4, 2: 48}

# --- solution 1
assert 16 * 15 // 2 == 120 and 3 + 2 + 1 == 6 and 2 + 1 == 3
assert 10 * 6 + 4 * 3 + 48 == 120
assert 120 - 10 * 5 == 70 and 70 - 4 * 2 == 62
crowded = {s: d for s, d in L.items() if len(s) >= 3}
assert all(abs(x) <= 1 and abs(y) <= 1 for x, y in crowded.values())
assert Counter((len(s), d) for s, d in crowded.items()) == {
    (4, (1, 0)): 4, (4, (0, 1)): 4, (4, (1, 1)): 1, (4, (1, -1)): 1, (3, (1, 1)): 2, (3, (1, -1)): 2}

# --- solution 2: by slant
by = Counter(L.values())
assert by == {(1, 0): 4, (0, 1): 4, (1, 1): 5, (1, -1): 5,
              (2, 1): 6, (2, -1): 6, (1, 2): 6, (1, -2): 6,
              (3, 1): 3, (3, -1): 3, (1, 3): 3, (1, -3): 3,
              (3, 2): 2, (3, -2): 2, (2, 3): 2, (2, -3): 2}
assert sorted(len(s) for s, d in L.items() if d == (1, 1)) == [2, 2, 3, 3, 4]
assert {min(s) for s, d in L.items() if d == (2, 1)} == set(product(range(2), range(3)))
assert {min(s) for s, d in L.items() if d == (3, 1)} == set(product(range(1), range(3)))
assert {min(s) for s, d in L.items() if d == (3, 2)} == set(product(range(1), range(2)))
assert all(len(s) == 2 for s, d in L.items() if max(map(abs, d)) >= 2)
assert 8 + 10 + 24 + 12 + 8 == 62

# --- traps
assert 120 - 50 - 4 * 3 == 58 and 120 - 50 == 70 and 120 - 8 * 5 == 80 and 80 - 8 == 72
assert (62 - 4, 62 + 8, 62 + 2 * 5) == (58, 70, 72)

# --- variant: 4 across, 3 tall
V = lines(4, 3)
assert len(V) == 35 and Counter(map(len, V)) == {4: 3, 3: 8, 2: 24}
assert Counter(d for s, d in V.items() if len(s) == 3) == {(0, 1): 4, (1, 1): 2, (1, -1): 2}
assert 12 * 11 // 2 == 66 and 66 - 3 * 5 - 8 * 2 == 35 and 66 - 15 == 51

# --- brief: lines drawn in intro/asked/thumb hit exactly these dots
for line in ({(0, 1), (2, 2)}, {(0, 0), (1, 2)}, {(1, 0), (2, 3)}, {(0, 3), (3, 2)}):
    assert frozenset(line) in L

# --- bank key (skipped if the vnt repo is not here) and script shape
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-117":
                return o
            o = list(o.values())
        return next(filter(None, map(find, o)), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert "62" in q["choices"][q["correct_index"]] and q["correct_index"] == 1

n = json.loads((Path(__file__).parent / "narration.json").read_text())
all_lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(all_lines) <= 60 and set(n["captions"]) <= set(all_lines)
print("ok: 62, variant 35,", len(all_lines), "lines")
