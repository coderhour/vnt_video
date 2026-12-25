"""Smallest N with 4x + 9y = N having exactly 5 positive solutions. Run from anywhere: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sols(a, b, n, lo=1):
    """All (x, y) with ax + by = n and x, y >= lo, most x first."""
    return [((n - b * y) // a, y) for y in range(lo, n // b + 1) if n - b * y >= a * lo and (n - b * y) % a == 0]


def first(a, b, k, lo=1):
    return next(n for n in range(1, 2000) if len(sols(a, b, n, lo)) == k)


CHOICES = [144, 148, 157, 170, 193]
assert first(4, 9, 5) == 157 == CHOICES[2]
assert [len(sols(4, 9, n)) for n in CHOICES] == [3, 4, 5, 5, 6]
assert sols(4, 9, 17) == [(2, 1)]                                     # the example in "asked"

# Solution 1: nine 4s = four 9s, nothing smaller trades; the chain for 157
assert 9 * 4 == 4 * 9 == 36 == next(n for n in range(1, 99) if n % 4 == 0 == n % 9)
assert sols(4, 9, 157) == [(37, 1), (28, 5), (19, 9), (10, 13), (1, 17)]
assert 4 * 9 + 1 == 37 and 37 * 4 == 148 and 148 + 9 == 157
for n in range(1, 600):                                               # every solution list is one chain of trades
    s = sols(4, 9, n)
    assert all(p[0] - q[0] == 9 and q[1] - p[1] == 4 for p, q in zip(s, s[1:]))
    if len(s) == 5:
        assert s[0][0] >= 37 and s[0][1] >= 1                         # the lower bound used in the script

# Solution 2: set one 4 and one 9 aside (13); the rest may use zeros
assert first(4, 9, 5, lo=0) == 144 == 16 * 9
assert sols(4, 9, 144, 0) == [(36, 0), (27, 4), (18, 8), (9, 12), (0, 16)]
assert [144 - 9 * y for y in (0, 4, 8, 12, 16)] == [144, 108, 72, 36, 0]
assert 20 * 9 == 180 > 144 and 144 + 13 == 157
assert all(len(sols(4, 9, n)) == len(sols(4, 9, n - 13, 0)) for n in range(14, 600))

# Traps
assert sols(4, 9, 144) == [(27, 4), (18, 8), (9, 12)]
assert 144 + 4 == 148 and sols(4, 9, 148) == [(28, 4), (19, 8), (10, 12), (1, 16)]
assert 144 + 13 + 13 == 170 and sols(4, 9, 170) == [(38, 2), (29, 6), (20, 10), (11, 14), (2, 18)]
assert 157 + 36 == 193 and sols(4, 9, 193) == [(46, 1), (37, 5), (28, 9), (19, 13), (10, 17), (1, 21)]

# Variant: 3- and 5-cent stamps, at least one of each, exactly 4 ways
assert first(3, 5, 4) == 53 == 16 * 3 + 5
assert sols(3, 5, 53) == [(16, 1), (11, 4), (6, 7), (1, 10)]
assert 5 * 3 == 3 * 5 == 15 and 3 * 5 + 1 == 16

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
assert sum("Vantee" in t for t in lines) == 1 and "Hi, I'm Vantee." in lines
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "157" not in json.dumps([m["title"], m["description"]])
print("ok:", len(lines), "lines; answer 157 = C; variant 53")
