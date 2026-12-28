#!/usr/bin/env python3
"""Verify 2026-12-28-twelve-times-divisor-count (amc_practice_amc10_mock_test_template:c1-535).

Exactly one positive integer n equals 12 times the number of its positive divisors. What is n?
Choices 144, 192, 216, 240, 288; correct_index 3 -> 240.
"""
import json
from math import isqrt, prod
from pathlib import Path

CHOICES = [144, 192, 216, 240, 288]
CORRECT_INDEX = 3


def factors(n):
    return [f for f in range(1, n + 1) if n % f == 0]


def d(n):
    return len(factors(n))


def primes(n):
    out, p = {}, 2
    while n > 1:
        while n % p == 0:
            out[p] = out.get(p, 0) + 1
            n //= p
        p += 1
    return out


def recipe(n):
    return prod(e + 1 for e in primes(n).values())


# answer: solution 3's ceiling (n <= 576) makes the search complete; search further anyway
assert [n for n in range(1, 6001) if n == 12 * d(n)] == [240] == [CHOICES[CORRECT_INDEX]]
assert all(recipe(n) == d(n) for n in range(1, 2001))

# hook
assert d(12) == 6 and 12 == 2 * 6

# solution 1: targets and pairs
targets = {n: n // 12 for n in CHOICES}
assert all(n % 12 == 0 for n in CHOICES)
assert targets == {144: 12, 192: 16, 216: 18, 240: 20, 288: 24}
pairs = [(a, 240 // a) for a in range(1, 16) if 240 % a == 0]
assert pairs == [(1, 240), (2, 120), (3, 80), (4, 60), (5, 48), (6, 40), (8, 30), (10, 24), (12, 20), (15, 16)]
assert [a for a in range(1, 16) if 240 % a] == [7, 9, 11, 13, 14]
assert 16 * 16 == 256 > 240
assert all(240 // f <= 15 for f in factors(240) if f > 15)
assert len(pairs) == 10 and 2 * 10 == 20 == d(240) == targets[240] and 12 * 20 == 240

# solution 2: recipe
assert primes(240) == {2: 4, 3: 1, 5: 1} and 5 * 2 * 2 == 20
for n, pc, count in [(144, {2: 4, 3: 2}, 5 * 3), (192, {2: 6, 3: 1}, 7 * 2), (216, {2: 3, 3: 3}, 4 * 4), (288, {2: 5, 3: 2}, 6 * 3)]:
    assert primes(n) == pc and d(n) == count != targets[n], n
assert [d(n) for n in CHOICES] == [15, 14, 16, 20, 18]

# solution 3: the smaller partner is <= root n, so d(n) <= 2 root n; n = 12 d(n) <= 24 root n; n <= 24^2
for n in range(1, 2001):
    small = [f for f in factors(n) if f <= n // f]
    assert all(f * f <= n for f in small) and len(small) <= isqrt(n) and d(n) <= 2 * len(small)
assert 24 * 24 == 576
multiples = [n for n in range(1, 577) if n % 12 == 0]
assert len(multiples) == 48 and [n for n in multiples if recipe(n) == n // 12] == [240]

# traps
assert 12 * 12 == 144 == CHOICES[0]
no_zero = [f for f in factors(240) if f % 2 == 0]  # B: factors that use at least one two
assert len(no_zero) == 4 * 2 * 2 == 16 and 12 * 16 == 192 == CHOICES[1]
assert 15 in factors(240) and 15 not in no_zero
assert 2 * (len(pairs) - 1) == 18 and 12 * 18 == 216 == CHOICES[2]  # C: pair 15 x 16 missed
past = [(a, 240 // a) for a in range(1, 21) if 240 % a == 0]  # E: listed on to 20
assert past[10:] == [(16, 15), (20, 12)] and len(past) == 12 and 12 * 24 == 288 == CHOICES[4]

# variant: n = 10 d(n); n <= 20 root n -> n <= 400
VCH = [120, 160, 180, 200, 240]
assert [n for n in range(1, 6001) if n == 10 * d(n)] == [180]
assert [n // 10 for n in VCH] == [12, 16, 18, 20, 24]
for n, pc, count in [(120, {2: 3, 3: 1, 5: 1}, 4 * 2 * 2), (160, {2: 5, 5: 1}, 6 * 2), (180, {2: 2, 3: 2, 5: 1}, 3 * 3 * 2), (200, {2: 3, 5: 2}, 4 * 3), (240, {2: 4, 3: 1, 5: 1}, 20)]:
    assert primes(n) == pc and d(n) == count and (count == n // 10) == (n == 180), n

# no leftovers of the parent (choice 180 on the first question, nine times, 72/81/108/162)
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
main = ' '.join(l for s in nar['scenes'] if not s['id'].startswith('variant') for l in s['lines'])
for bad in ('one hundred eighty', 'AMC 8', 'NINE', 'seventy-two', 'eighty-one', 'one hundred eight,', 'one hundred sixty-two'):
    assert bad not in main.replace('eighty-eight', ''), bad
assert sum(len(s['lines']) for s in nar['scenes']) <= 58
assert set(nar['captions']) <= {l for s in nar['scenes'] for l in s['lines']}

print('all checks pass')
