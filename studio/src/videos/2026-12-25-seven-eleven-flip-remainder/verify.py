"""Checks every number in narration.json / brief.md. Bank key: 36 (index 1)."""
import json
from math import factorial, prod
from pathlib import Path


def divs(n):
    return [d for d in range(1, int(n**0.5) + 1) if n % d == 0 for d in {d, n // d}]


def exps(n):
    out, p = {}, 2
    while n > 1:
        while n % p == 0:
            out[p] = out.get(p, 0) + 1
            n //= p
        p += 1
    return out


# Question: brute force
N = factorial(12)
D = divs(N)
odd = [d for d in D if d % 2]
r1 = [d for d in odd if d % 4 == 1]
CHOICES = [18, 36, 72, 396, 432]
assert len(set(D)) == len(D) == 792 and len(odd) == 72 == 6 * 3 * 2 * 2 and len(D) - len(odd) == 720
assert sum(d % 4 == 1 for d in D) == 36 == CHOICES[1]
assert exps(N) == {2: 10, 3: 5, 5: 2, 7: 1, 11: 1}

# Hook and the "asked" examples
assert 7 % 4 == 11 % 4 == 3 and 77 == 19 * 4 + 1
assert 21 in r1 and 21 == 5 * 4 + 1 and 15 in odd and 15 == 3 * 4 + 3 and 1 in r1

# Flip / keep rules for odd numbers
for n in range(1, 1000, 2):
    assert 5 * n % 4 == n % 4
    for f in (3, 7, 11):
        assert f * n % 4 == 4 - n % 4

# Solution 1: cases
both = [(a, c, d) for a in range(6) for c in (0, 1) for d in (0, 1) if c == d and a % 2 == 0]
single = [(a, c, d) for a in range(6) for c in (0, 1) for d in (0, 1) if c != d and a % 2 == 1]
assert len(both) == len(single) == 6
assert sorted(3**a * 7**c * 11**d * 5**b for a, c, d in both + single for b in range(3)) == sorted(r1)

# Solution 2: pairs m, 11m
left = [m for m in odd if m % 11]
assert len(left) == 36 == 6 * 3 * 2 and sorted(left + [11 * m for m in left]) == sorted(odd)
assert all({m % 4, 11 * m % 4} == {1, 3} for m in left)
assert [(m, m % 4, 11 * m, 11 * m % 4) for m in (1, 3, 5, 7)] == [(1, 1, 11, 3), (3, 3, 33, 1), (5, 1, 55, 3), (7, 3, 77, 1)]

# Traps
assert 72 // 4 == 18 and 792 // 2 == 396 and 72 + 720 // 2 == 432 and 11 * 72 == 792

# Variant: divisors of 10! leaving 3
M = factorial(10)
assert exps(M) == {2: 8, 3: 4, 5: 2, 7: 1}
V = divs(M)
vodd = [d for d in V if d % 2]
assert len(vodd) == 30 == 5 * 3 * 2 and sum(d % 4 == 3 for d in V) == 15
vleft = [m for m in vodd if m % 7]
assert len(vleft) == 15 and all({m % 4, 7 * m % 4} == {1, 3} for m in vleft)

# Script shape
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("ok", len(lines), "lines", sum(len(l.split()) for l in lines), "words")
