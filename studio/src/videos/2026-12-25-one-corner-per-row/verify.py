"""Checks for 2026-12-25-one-corner-per-row (amc_practice_amc10_counting_template:c2-055). Run from anywhere."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def area(p, q, r):
    return F(abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])), 2)


def cut(a, b, d):
    """Length of the middle-row cut: bottom dot a, middle dot b, top dot d."""
    return abs(F(a + d, 2) - b)


def count(n):
    areas = {t: area((t[0], 0), (t[1], 1), (t[2], 2)) for t in product(range(n), repeat=3)}
    assert all(v == cut(*t) for t, v in areas.items())  # area = cut, always
    good = sum(v > 0 and v.denominator == 1 for v in areas.values())
    flat = sum(v == 0 for v in areas.values())
    half = sum(v.denominator == 2 for v in areas.values())
    pairs = sum((a + d) % 2 == 0 for a, d in product(range(n), repeat=2))
    return good, flat, half, pairs


assert count(6) == (90, 18, 108, 18)
assert 18 * 5 == 108 - 18 == 90 and 6**3 - 18 == 198 and 198 // 2 == 99 and 18 * 4 == 72 and 108 + 90 == 198
assert count(5) == (52, 13, 60, 13) and 13 * 4 == 52

# Drawn examples (bottom, middle, top)
assert cut(0, 4, 2) == 3 and cut(0, 4, 3) == F(5, 2)
# Solution 2: bottom 1, middle 3, top dot slides 0..5
assert [cut(1, 3, d) for d in range(6)] == [F(5, 2), 2, F(3, 2), 1, F(1, 2), 0]
assert all(sum(cut(a, b, d).denominator == 1 for d in range(6)) == 3 for a, b in product(range(6), repeat=2))
# Flat lines by step across per row
assert Counter(b - a for a, b, d in product(range(6), repeat=3) if cut(a, b, d) == 0) == {0: 6, 1: 4, -1: 4, 2: 2, -2: 2}
# Flat example and thumb
assert cut(0, 1, 2) == 0 and cut(1, 0, 4) == F(5, 2) and cut(1, 4, 0) == F(7, 2)

# Bank (skipped if the vnt repo is not here)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-055" and "prompt" in o:
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(90\)"

nar = json.loads((HERE / "narration.json").read_text())
assert sum(len(s["lines"]) for s in nar["scenes"]) <= 60
print("ok")
