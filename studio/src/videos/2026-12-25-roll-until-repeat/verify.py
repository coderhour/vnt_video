"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def stops(n):
    """Brute force: every sequence of n+1 rolls (n faces) -> chance the first repeat is on roll k."""
    c = Counter()
    for seq in product(range(n), repeat=n + 1):
        c[next(k for k in range(2, n + 2) if seq[k - 1] in seq[:k - 1])] += 1
    return {k: F(v, n ** (n + 1)) for k, v in sorted(c.items())}


def mean(p):
    return sum(k * v for k, v in p.items())


p = stops(4)
assert p == {2: F(1, 4), 3: F(3, 8), 4: F(9, 32), 5: F(3, 32)}
E = mean(p)
choices = [F(71, 32), F(103, 32), F(7, 2), F(15, 4), F(17, 4)]
assert E == F(103, 32) and choices.index(E) == 1
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-011":
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))["correct_index"] == 1

# hook: three rolls contain a repeat more often than not
assert F(sum(len(set(s)) < 3 for s in product(range(4), repeat=3)), 64) == F(5, 8)

# solution 1: 32 games
over = {k: v * 32 for k, v in p.items()}
assert over == {2: 8, 3: 12, 4: 9, 5: 3}
assert [k * v for k, v in over.items()] == [16, 36, 36, 15] and 16 + 36 + 36 + 15 == 103
assert F(32) * F(3, 4) == 24 and F(24) * F(2, 4) == 12 and F(12) * F(1, 4) == 3
# solution 2: rows of the dot chart (roll n happens = game not over before it)
rows = [sum(v for k, v in over.items() if k >= n) for n in range(1, 6)]
assert rows == [32, 32, 24, 12, 3] and sum(rows) == 103
assert [r / 32 for r in rows] == [1, 1, F(3, 4), F(3, 8), F(3, 32)]

# traps
assert E - 1 == choices[0]
assert F(2 + 3 + 4 + 5, 4) == choices[2]
assert over[2] + over[3] == 20 and 20 * 3 + 12 * 5 == 120 and F(120, 32) == choices[3] > E
assert choices[4] > choices[3]

# variant: three equal colors
q = stops(3)
assert mean(q) == F(26, 9) == 1 + 1 + F(2, 3) + F(2, 3) * F(1, 3)
assert F(2, 3) == F(6, 9) and mean(q) < 3

# script format
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
for l in lines:
    assert len(n["captions"].get(l, l)) <= 112, l
print("all checks pass;", len(lines), "lines; answer B =", E, "; variant =", mean(q))
