"""Verify amc10 mixed c1-300: integers 1..50 that are a sum of TWO or more consecutive positive integers in exactly one way."""
import json
from pathlib import Path

def runs(n):
    """all (first, last) with at least two terms, by brute force"""
    return [(a, b) for a in range(1, n) for b in range(a + 1, n + 1) if sum(range(a, b + 1)) == n]

div = lambda m: [d for d in range(1, m + 1) if m % d == 0]
odd = lambda m: [d for d in div(m) if d % 2]
prime = lambda p: len(div(p)) == 2
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n

R = {n: runs(n) for n in range(1, 101)}
one = [n for n in range(1, 51) if len(R[n]) == 1]
choices = [23, 25, 28, 29, 30]
assert len(one) == 29 == choices[3]                                          # correct_index 3

# Intro, fifteen, and its rectangle
assert R[12] == [(3, 5)] and 3 + 4 + 5 == 12
assert R[15] == [(1, 5), (4, 6), (7, 8)]
assert 4 + 6 == 5 + 5 == 6 + 4 == 10 and 2 * 15 == 3 * 10
assert [(s, 30 // s) for s in range(1, 6) if 30 % s == 0] == [(1, 30), (2, 15), (3, 10), (5, 6)]

for n in R:
    allr = sorted(R[n] + [(n, n)])
    for a, b in allr:
        k, L = b - a + 1, a + b                                              # rows, row length
        assert k * L == 2 * n and L == 2 * a + (k - 1)
        assert k + L == 2 * (a + k) - 1                                      # even minus one, so odd
        assert L == k + (2 * a - 1) and k < L                                # rows are the short side
    pairs = [(s, 2 * n // s) for s in div(2 * n) if s * s < 2 * n and (s + 2 * n // s) % 2]
    assert sorted(((L - k + 1) // 2, (L - k + 1) // 2 + k - 1) for k, L in pairs) == allr
    assert sorted(x for p in pairs for x in p if x % 2) == odd(n)            # odd sides = odd divisors
    assert len(R[n]) == len(odd(n)) - 1                                      # the rule
    assert odd(n) == div(odd_part(n))                                        # the odd part holds them all
    assert (len(R[n]) == 1) == prime(odd_part(n))                            # one run <-> odd part is prime
    got = []                                                                 # Solution 2: spread d copies around n/d
    for d in odd(n)[1:]:
        lo, hi = n // d - (d - 1) // 2, n // d + (d - 1) // 2
        assert sum(range(lo, hi + 1)) == n
        got.append((lo if lo > 0 else 1 - lo, hi))
    assert sorted(got) == R[n]                                               # one run <-> one odd divisor bigger than one
assert list(range(1 - 7, 1 + 8)) == list(range(-6, 9)) and sum(range(-6, 7)) == 0
assert odd_part(12) == 3

# Solution 1: families
fam = {}
for n in one: fam.setdefault(odd_part(n), []).append(n)
assert fam[3] == [3, 6, 12, 24, 48] and fam[5] == [5, 10, 20, 40]
assert fam[7] == [7, 14, 28] and fam[11] == [11, 22, 44]
assert [p for p in fam if len(fam[p]) == 2] == [13, 17, 19, 23]
last = [p for p in fam if len(fam[p]) == 1]
assert last == [29, 31, 37, 41, 43, 47] and 2 * 29 > 50
assert 5 + 4 + 3 + 3 + 8 + 6 == 29

# Solution 2: by number of doublings
assert [sum(p * 2 ** k <= 50 for p in fam) for k in range(6)] == [14, 8, 4, 2, 1, 0] and 14 + 8 + 4 + 2 + 1 == 29

# Traps, as spoken
assert sum(len(fam[p]) for p in fam if p <= 23) == 23 == choices[0]          # A (bank note)
assert len(range(1, 51, 2)) == 25 == choices[1]                              # B: every odd number
assert len(R[15]) == 3 and R[6] == [(1, 3)]
assert len([n for n in one if n != 47]) == 28 == choices[2] and max(p for p in range(2, 51) if prime(p)) == 47   # C (bank note)
assert len(one + [1]) == 30 == choices[4] and odd(1) == [1] and R[1] == []   # E (bank note)

# Variant: 51..70, exactly one run
v = [n for n in range(51, 71) if len(R[n]) == 1]
assert v == [52, 53, 56, 58, 59, 61, 62, 67, 68] and len(v) == 9 and 9 not in choices
assert [n for n in v if n % 2] == [53, 59, 61, 67] == [n for n in range(51, 71) if prime(n)]
assert {n: odd_part(n) for n in v if n % 2 == 0} == {52: 13, 56: 7, 58: 29, 62: 31, 68: 17}
assert odd_part(64) == 1 and R[64] == []
rest = {n: odd_part(n) for n in range(52, 71, 2) if n not in v and n != 64}
assert rest == {54: 27, 60: 15, 66: 33, 70: 35} and not any(map(prime, rest.values()))

# Script limits
d = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(d['captions']) <= set(lines)
print("all checks pass: answer 29 (D), variant 9,", len(lines), "lines")
