"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from decimal import Decimal as D, getcontext
from pathlib import Path

getcontext().prec = 60
EPS = D(10) ** -20


def root(v):
    assert v > -EPS  # tiny negatives are rounding only: the inside is a perfect square
    return max(v, D(0)).sqrt()


def main_eq(x):
    s = root(D(x) - 1)
    return root(x + 3 - 4 * s) + root(x + 8 - 6 * s)


def variant_eq(x):
    s = root(D(x) - 2)
    return root(x - 1 - 2 * s) + root(x + 7 - 6 * s)


def near(a, b):
    return abs(a - b) < EPS


# Main question: brute force (past t = 3 the total only grows)
sols = [x for x in range(1, 5000) if near(main_eq(x), 1)]
assert sols == [5, 6, 7, 8, 9, 10]
CHOICES = [2, 5, 6, 7, 10]
assert CHOICES[2] == len(sols) == 10 - 5 + 1

# Substitution identities, with x = t^2 + 1 (quadratics agreeing at more than 3 points are equal)
for t in range(-10, 11):
    x = t * t + 1
    assert x + 3 - 4 * t == t * t - 4 * t + 4 == (t - 2) ** 2
    assert x + 8 - 6 * t == t * t - 6 * t + 9 == (t - 3) ** 2

# Distances / zones, on a fine grid of t (hundredths, exact integers)
for h in range(0, 1001):
    f = abs(h - 200) + abs(h - 300)
    assert (f == 100) == (200 <= h <= 300)
    if h < 200:
        assert f == 500 - 2 * h > 100
    if h > 300:
        assert f == 2 * h - 500 > 100

# "Endlessly many solutions": non-integers between 5 and 10 work too
assert all(near(main_eq(D(5) + D(k) / 100), 1) for k in range(501))
# Check with x = 7
r6 = D(6).sqrt()
assert 2 < r6 < 3 and near(root(10 - 4 * r6), r6 - 2) and near(root(15 - 6 * r6), 3 - r6) and near(main_eq(7), 1)

# Traps
assert [x for x in sols if round((x - 1) ** 0.5) ** 2 == x - 1] == [5, 10]  # A 2
assert 10 - 5 == 5  # B 5
assert D(10).sqrt() > 3 and main_eq(11) > 1 and main_eq(4) > 1  # D 7
assert (3 - 2) + (3 - 3) == 1 and 3 * 3 + 1 == 10  # E 10: bars dropped, 2t - 5 = 1

# Variant
for t in range(-10, 11):
    x = t * t + 2
    assert x - 1 - 2 * t == t * t - 2 * t + 1 == (t - 1) ** 2
    assert x + 7 - 6 * t == t * t - 6 * t + 9 == (t - 3) ** 2
vs = [x for x in range(2, 5000) if near(variant_eq(x), 2)]
assert vs == list(range(3, 12)) and len(vs) == 9

# Script format
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 100 for l in lines)
print("all checks pass:", len(sols), "| variant", len(vs), "|", len(lines), "lines")
