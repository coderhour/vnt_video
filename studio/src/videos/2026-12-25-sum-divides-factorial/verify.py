"""Checks for 2026-12-25-sum-divides-factorial (amc_practice_amc10_mixed_template:c1-292).
For how many n in 1..50 does 1+2+...+n divide n!? Run: python3 verify.py"""
import json
from fractions import Fraction as F
from math import factorial as f
from pathlib import Path

def T(n): return sum(range(1, n + 1))
def prime(m): return m > 1 and all(m % d for d in range(2, m))
def passes(n): return f(n) % T(n) == 0

# bank answer + brute force
CHOICES, CORRECT = [34, 35, 36, 37, 50], 2
assert sum(map(passes, range(1, 51))) == 36 == CHOICES[CORRECT]
odd = [p for p in range(3, 52) if prime(p)]
assert odd == [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47] and len(odd) == 14
for n in range(1, 301):                       # the rule, and the cancelled fraction, far past 50
    assert T(n) * 2 == n * (n + 1)
    assert F(f(n), T(n)) == F(2 * f(n - 1), n + 1)
    assert passes(n) == (not (prime(n + 1) and n + 1 > 2))

# Solution 1: small cases on screen
assert [T(n) for n in range(1, 11)] == [1, 3, 6, 10, 15, 21, 28, 36, 45, 55]
assert [f(n) for n in range(1, 11)] == [1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800]
assert [n for n in range(1, 11) if not passes(n)] == [2, 4, 6, 10]
assert [f(n) // T(n) for n in (1, 3, 5, 7, 8, 9)] == [1, 1, 8, 180, 1120, 8064]
assert T(10) == 10 * 11 // 2 == 55 and all(k % 11 for k in range(1, 11))

# Solution 2: every composite n+1 = m passes, by the reasons given
for m in range(4, 52):
    if prime(m): continue
    pairs = [(a, m // a) for a in range(2, m) if m % a == 0 and a < m // a]
    if pairs:                                 # two different factors, both <= m/2 <= m-2, both in (n-1)! = (m-2)!
        assert all(b <= m / 2 <= m - 2 and f(m - 2) % (a * b) == 0 for a, b in pairs)
    else:                                     # prime times itself
        p = round(m ** .5)
        assert p * p == m and m in (4, 9, 25, 49)
        if m > 4: assert 2 * p <= m - 2       # p and 2p are both on top
assert 2 * f(2) == 4 and T(1) == f(1) == 1

# traps
assert 50 - sum(prime(m) for m in range(2, 52)) == 35                         # B: 2 thrown out too
lost2 = [n for n in range(1, 51) if f(n - 1) % (n + 1) == 0]                  # A: forgot the 2 on top
assert len(lost2) == 34 and [n for n in range(1, 51) if passes(n) and n not in lost2] == [1, 3]
assert 50 - (len(odd) - 1) == 37                                             # D: one prime missed

# variant: n from 1 to 30
v = [p for p in range(3, 32) if prime(p)]
assert v == [3, 5, 7, 11, 13, 17, 19, 23, 29, 31] and len(v) == 10
assert sum(map(passes, range(1, 31))) == 20

# script limits
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(nar["captions"]) <= set(lines)
print("all checks pass; answer 36 (C), variant 20,", len(lines), "lines")
