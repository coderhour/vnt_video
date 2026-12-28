"""Checks for 2026-12-28-geometric-triples-to-100 (amc_practice_amc10_mock_test_template:c1-268).
Three different integers from 1 to 100 forming a geometric sequence, smallest to largest.  Answer 105 (choice C)."""
import json
from collections import Counter, defaultdict
from fractions import Fraction
from itertools import combinations
from math import gcd, isqrt
from pathlib import Path

CHOICES = [53, 96, 105, 114, 210]
CORRECT_INDEX = 2


def brute(limit):
    return [t for t in combinations(range(1, limit + 1), 3) if t[1] ** 2 == t[0] * t[2]]


def leftover(n):
    return n // max(d * d for d in range(1, isqrt(n) + 1) if n % (d * d) == 0)


def coprime(p):
    return [q for q in range(1, p) if gcd(p, q) == 1]


def families(limit):
    f = defaultdict(list)
    for n in range(1, limit + 1):
        f[leftover(n)].append(n)
    return {s: ns for s, ns in f.items() if len(ns) > 1}


T = brute(100)
assert len(T) == CHOICES[CORRECT_INDEX] == 105
assert (2, 6, 18) in T and (4, 6, 9) in T and (8, 12, 18) in T
ratio = {t: Fraction(t[1], t[0]) for t in T}

# solution 1: whole ratios
fits = [100 // p ** 2 for p in range(2, 11)]
assert fits == [25, 11, 6, 4, 2, 2, 1, 1, 1] and sum(fits) == 53 and 11 ** 2 == 121 > 100
assert sum(r.denominator == 1 for r in ratio.values()) == 53
# fractions: first term k q^2, middle k p q, last term k p^2
for (a, b, c), r in ratio.items():
    p, q = r.numerator, r.denominator
    k = a // q ** 2
    assert (a, b, c) == (k * q * q, k * p * q, k * p * p)
qs = [coprime(p) for p in range(2, 11)]
assert qs == [[1], [1, 2], [1, 3], [1, 2, 3, 4], [1, 5], [1, 2, 3, 4, 5, 6], [1, 3, 5, 7], [1, 2, 4, 5, 7, 8], [1, 3, 7, 9]]
for p, q_list, n in zip(range(2, 11), qs, fits):
    assert all(sum(r == Fraction(p, q) for r in ratio.values()) == n for q in q_list)
parts = [len(q) * n for q, n in zip(qs, fits)]
assert parts == [25, 22, 12, 16, 4, 12, 4, 6, 4] and sum(parts) == 105

# solution 2: families by leftover
fam = families(100)
assert leftover(8) == leftover(18) == 2 and 8 * 18 == 12 ** 2
for a, c in combinations(range(1, 101), 2):
    assert (isqrt(a * c) ** 2 == a * c) == (leftover(a) == leftover(c))
assert fam[1] == [n * n for n in range(1, 11)]
assert fam[2] == [2, 8, 18, 32, 50, 72, 98] and fam[3] == [3, 12, 27, 48, 75]
assert fam[5] == [5, 20, 45, 80] and fam[6] == [6, 24, 54, 96]
assert fam[7] == [7, 28, 63] and fam[10] == [10, 40, 90] and fam[11] == [11, 44, 99]
assert [s for s in sorted(fam) if len(fam[s]) == 2] == [13, 14, 15, 17, 19, 21, 22, 23]
assert len(fam) == 16
pairs = {s: len(v) * (len(v) - 1) // 2 for s, v in fam.items()}
assert [pairs[s] for s in (1, 2, 3, 5, 6, 7, 10, 11)] == [45, 21, 10, 6, 6, 3, 3, 3]
assert 45 + 21 + 10 + 2 * 6 + 3 * 3 + 8 == sum(pairs.values()) == 105

# traps
ones = [t for t in T if t[0] == 1]
assert ones == [(1, n, n * n) for n in range(2, 11)] and len(ones) == 9
assert CHOICES == [sum(fits), 105 - 9, 105, 105 + 9, 105 * 2]

# variant: 1 to 40 -> 28
V = brute(40)
vfits = [40 // p ** 2 for p in range(2, 7)]
assert len(V) == 28 and vfits == [10, 4, 2, 1, 1] and 7 ** 2 > 40
assert [len(coprime(p)) for p in range(2, 7)] == [1, 2, 2, 4, 2]
assert [len(coprime(p)) * n for p, n in zip(range(2, 7), vfits)] == [10, 8, 4, 4, 2]
assert Counter(Fraction(b, a).numerator for a, b, _ in V) == {2: 10, 3: 8, 4: 4, 5: 4, 6: 2}
assert {s: len(v) for s, v in families(40).items()} == {1: 6, 2: 4, 3: 3, 5: 2, 6: 2, 7: 2, 10: 2}
assert 15 + 6 + 3 + 4 == 28

# script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and all(k in lines for k in n["captions"])

print(f"all checks pass: 105 (C); variant 28; {len(lines)} lines")
