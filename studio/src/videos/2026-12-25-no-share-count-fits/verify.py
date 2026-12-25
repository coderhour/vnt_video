"""Checks every number in the script (brute force first, then each step of both solutions)."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import gcd, prod
from pathlib import Path

phi = lambda n: sum(gcd(k, n) == 1 for k in range(1, n + 1))
good = lambda n: n % phi(n) == 0
primes = lambda n: [p for p in range(2, n + 1) if n % p == 0 and all(p % q for q in range(2, p))]
ratio = lambda ps: prod((F(p, p - 1) for p in ps), start=F(1))
built = lambda n, ps: set(primes(n)) <= set(ps)

# Answer and variant
sols = [n for n in range(1, 101) if good(n)]
assert len(sols) == 16 and [15, 16, 17, 20, 25].index(16) == 1
twos = [2, 4, 8, 16, 32, 64]
both = [6, 12, 18, 24, 36, 48, 54, 72, 96]
assert sols == sorted([1] + twos + both) and 1 + 6 + 9 == 16
assert [k for k in range(1, 17) if built(k, [2, 3])] == [n // 6 for n in both] and 6 * 16 <= 100 < 6 * 17
assert [n for n in range(101, 201) if good(n)] == [108, 128, 144, 162, 192]

# Hook, asked, fair shares
assert (phi(31), phi(90)) == (30, 24) and F(90) * F(1, 2) * F(2, 3) * F(4, 5) == 24
assert [k for k in range(1, 13) if gcd(k, 12) == 1] == [1, 5, 7, 11]
odds = [k for k in range(1, 13) if k % 2]
assert len(odds) == 6 and [k for k in odds if k % 3 == 0] == [3, 9]
assert all(F(n, phi(n)) == ratio(primes(n)) for n in range(1, 201))

# Solution 1: which sets of primes give a whole ratio
P = [p for p in range(2, 200) if primes(p) == [p]]
assert [ps for r in range(4) for ps in combinations(P, r) if ratio(ps).denominator == 1] == [(), (2,), (2, 3)]
assert (ratio([]), ratio([2]), ratio([2, 3])) == (1, 2, 3)

# Solution 2: pairs, then the ratio is squeezed to 2 or 3
for n in range(3, 101):
    s = {k for k in range(1, n + 1) if gcd(k, n) == 1}
    assert {n - k for k in s} == s and phi(n) % 2 == 0 and not (n % 2 == 0 and n // 2 in s)
assert 2 * 3 * 5 * 7 == 210
assert max(F(n, phi(n)) for n in range(1, 101)) == ratio([2, 3, 5]) == F(15, 4) < 4
assert min(F(n, phi(n)) for n in range(2, 101, 2)) == 2
no3 = [ratio([p for p in primes(n) if p > 2]) for n in range(2, 101, 2) if n % 3]
assert max(no3) == ratio([5, 7]) == F(35, 24) < F(36, 24) == F(3, 2)
assert all(F(n, phi(n)) > 3 for n in range(6, 101, 6) if primes(n) != [2, 3])

# Traps
assert len(sols) - 1 == 15 and len([1] + [2**a for a in range(7)]) + 9 == 17
assert [phi(n) for n in (3, 9, 27, 81)] == [2, 6, 18, 54] and not any(map(good, (3, 9, 27, 81))) and 16 + 4 == 20
five = [n for n in range(2, 101, 2) if n % 5 == 0 and built(n, [2, 3, 5])]
assert five == [10, 20, 30, 40, 50, 60, 80, 90, 100] and 16 + len(five) == 25
assert phi(10) == 4 and not any(map(good, five))

# Script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in n["captions"])
print("ok", len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
