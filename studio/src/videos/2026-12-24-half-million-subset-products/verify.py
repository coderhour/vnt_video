"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import prod
from pathlib import Path


def brute(ks, t):
    """Sum of products over all nonempty subsets, by listing them."""
    return sum(prod((t(k) for k in c), start=F(1)) for r in range(1, len(ks) + 1) for c in combinations(ks, r))


def grow(ks, t):
    """Same sum, one new number at a time: old + alone + joined to every old subset."""
    total, count = F(0), 0
    for k in ks:
        total, count = total + t(k) + total * t(k), 2 * count + 1
    return total, count


t = lambda k: F(1, k * k - 1)
main = range(2, 21)
total, count = grow(main, t)
assert count == 2**19 - 1 == 524287 and total == F(19, 21)

# Full enumeration of all 524,287 subsets, exact, over the common denominator D
D = prod(k * k - 1 for k in main)
prods = [D]
for k in main:
    prods += [p // (k * k - 1) for p in prods]
assert len(prods) == 2**19 and F(sum(prods[1:]), D) == F(19, 21)

choices = [F(10, 21), F(19, 21), F(19, 20), F(20, 21), F(40, 21)]
assert choices.index(total) == 1

# Solution 1: small lists, and the pattern (n - 1)/(n + 1)
assert [t(k) for k in (2, 3, 4)] == [F(1, 3), F(1, 8), F(1, 15)]
assert t(2) * t(3) == F(1, 24)
assert brute([2], t) == F(1, 3)
assert brute([2, 3], t) == F(8 + 3 + 1, 24) == F(12, 24) == F(1, 2) == F(2, 4)
assert F(1, 2) * F(1, 15) == F(1, 30)
assert brute([2, 3, 4], t) == F(15 + 2 + 1, 30) == F(18, 30) == F(3, 5)
for n in range(2, 13):
    assert brute(range(2, n + 1), t) == F(n - 1, n + 1)

# Solution 2: brackets, squares over neighbors, two chains
assert (1 + t(2)) * (1 + t(3)) == 1 + t(2) + t(3) + t(2) * t(3)
assert [1 + t(k) for k in (2, 3, 4)] == [F(4, 3), F(9, 8), F(16, 15)]
for k in main:
    assert 1 + t(k) == F(k * k, (k - 1) * (k + 1)) == F(k, k - 1) * F(k, k + 1)
assert prod(F(k, k - 1) for k in main) == 20
assert 19 * 21 == 20**2 - 1 == 399
assert prod(F(k, k + 1) for k in main) == F(2, 21)
assert prod(1 + t(k) for k in main) == F(40, 21) and F(40, 21) - 1 == F(19, 21)

# Wrong choices
assert choices[4] == total + 1                       # E: empty set kept
assert (F(20 - 1, 20), F(2 - 1, 2)) == (choices[2], F(1, 2))   # C: last number on the bottom
assert (F(20, 20 + 1), F(2, 2 + 1)) == (choices[3], F(2, 3))   # D: last number on top
assert choices[0] < F(1, 2) == brute([2, 3], t) < total        # A: too small

# Variant: 1/k for k = 2..9
u = lambda k: F(1, k)
assert brute(range(2, 10), u) == 4 and prod(1 + u(k) for k in range(2, 10)) == F(10, 2) == 5

# Script contract
here = Path(__file__).resolve().parent
nar = json.loads((here / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(nar["captions"].get(l, l)) > 105]
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == nar["title"]
print("all checks pass;", len(lines), "lines")
