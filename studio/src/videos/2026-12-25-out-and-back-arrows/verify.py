"""Checks every number in narration.json / brief.md by listing all functions."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]


def functions(n):
    for t in product(range(1, n + 1), repeat=n):
        yield dict(enumerate(t, 1))


def good(f):
    return [x for x in f if f[f[x]] == x]


fs = list(functions(4))
assert len(fs) == 4**4 == 256
marks = sum(len(good(f)) for f in fs)
assert marks == 448 and F(marks, 256) == F(7, 4)

# Solution 1: each number is good with chance 7/16
for x in range(1, 5):
    assert F(sum(f[x] == x for f in fs), 256) == F(1, 4)
    assert F(sum(f[x] != x and f[f[x]] == x for f in fs), 256) == F(3, 4) * F(1, 4) == F(3, 16)
    assert F(sum(x in good(f) for f in fs), 256) == F(7, 16)
assert 4 * F(7, 16) == F(28, 16) == F(7, 4)
# 4x4 square: row = target a of 1, column = "next stop" (row 1 is all home)
assert sum(a == 1 or c == 1 for a in range(1, 5) for c in range(1, 5)) == 7

# Solution 2: marks over all 256 functions
assert sum(f[1] == 1 for f in fs) == 4 * 4 * 4 == 64
assert sum(f[x] == x for f in fs for x in f) == 4 * 64 == 256
pairs = [(a, b) for a in range(1, 5) for b in range(a + 1, 5)]
assert len(pairs) == 6
for a, b in pairs:
    assert sum(f[a] == b and f[b] == a for f in fs) == 4 * 4 == 16
assert 6 * 16 * 2 == 192 and 256 + 192 == 448 and (448 // 64, 256 // 64) == (7, 4)

# The example picture: 1<->2, 3 stays, 4 -> 1
ex = {1: 2, 2: 1, 3: 3, 4: 1}
assert good(ex) == [1, 2, 3] and ex[ex[4]] == 2

# Wrong choices
assert 4 * F(1, 4) == 1                                    # A: only f(x) = x
assert 4 * (F(1, 4) + F(1, 4) * F(1, 4)) == F(5, 4)        # B: only one partner
assert 4 * (F(1, 4) + F(2, 4) * F(1, 4)) == F(3, 2)        # C: only two partners
assert 4 * (F(1, 4) + F(3, 4) * F(1, 3)) == 2              # E: targets can't be shared

# Variant: five numbers
g = [len(good(f)) for f in functions(5)]
assert len(g) == 3125 and F(sum(g), len(g)) == F(9, 5)
assert F(1, 5) + F(4, 5) * F(1, 5) == F(5, 25) + F(4, 25) == F(9, 25) and 5 * F(9, 25) == F(9, 5)
assert 2 - F(1, 4) == F(7, 4) and 2 - F(1, 5) == F(9, 5)

# Bank answer (skipped if the vnt repo is not there)
bank = REPO.parent / "vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-668":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)):
                return r


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(\frac{7}{4}\)"

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass;", len(lines), "lines")
