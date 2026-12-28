"""Verify 2026-12-28-three-ways-up-to-200 (amc_practice_amc10_mock_test_template:c2-069).

How many n in 1..200 are a sum of TWO OR MORE consecutive positive integers in exactly 3 ways?
Choices 53, 57, 59, 61, 66; correct_index 2 -> 59. Variant: exactly 5 ways, 1..150 -> 9.
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 200


def runs(n):
    """Every (first, last) with last > first and first + ... + last = n, by brute force."""
    out = []
    for a in range(1, n):
        s = b = a
        while s < n:
            b += 1
            s += b
        if s == n and b > a:
            out.append((a, b))
    return out


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


def odd_divs(n):
    return [d for d in divisors(n) if d % 2]


def odd_part(n):
    while n % 2 == 0:
        n //= 2
    return n


def is_prime(p):
    return p > 1 and all(p % q for q in range(2, int(p ** 0.5) + 1))


W = {n: len(runs(n)) for n in range(1, N + 1)}
good = [n for n in W if W[n] == 3]
assert len(good) == 59 and [53, 57, 59, 61, 66].index(len(good)) == 2

# hook and list
assert runs(15) == [(1, 5), (4, 6), (7, 8)] and runs(16) == []
assert 7 + 8 == 15 and 8 + 9 == 17

# rule: ways = odd divisors - 1; staircase rectangle; each odd x even pair <-> one sum (1 row = n alone)
for n in W:
    assert W[n] == len(odd_divs(n)) - 1
    for a, b in runs(n) + [(n, n)]:
        rows, length = b - a + 1, a + b
        assert rows * length == 2 * n and length == 2 * a + rows - 1
        assert (rows + length) % 2 == 1 and rows < length
    pairs = [(s, 2 * n // s) for s in divisors(2 * n) if s < 2 * n // s and (s + 2 * n // s) % 2]
    assert sorted(((t - s + 1) // 2, (t + s - 1) // 2) for s, t in pairs) == sorted(runs(n) + [(n, n)])
    assert sorted(s if s % 2 else t for s, t in pairs) == odd_divs(n)
assert [(s, 30 // s) for s in divisors(30) if s * s < 30] == [(1, 30), (2, 15), (3, 10), (5, 6)]
assert [(s, 32 // s) for s in divisors(32) if s * s < 32] == [(1, 32), (2, 16), (4, 8)]
assert odd_divs(15) == [1, 3, 5, 15] and odd_divs(16) == [1]

# shapes of an odd part with exactly 4 divisors
assert odd_part(60) == 15 and divisors(27) == [1, 3, 9, 27] and len(divisors(45)) == 6
odd = [n for n in good if n % 2]
cubes = [27, 125]
pq = [m for m in odd if m not in cubes]
for m in pq:
    f = [p for p in divisors(m) if is_prime(p)]
    assert len(f) == 2 and f[0] * f[1] == m
assert 3 ** 3 == 27 and 5 ** 3 == 125 and 7 ** 3 > N

# Solution 1 count
by_small = {p: [m for m in pq if min(d for d in divisors(m) if d > 1) == p] for p in (3, 5, 7, 11)}
assert [len(v) for v in by_small.values()] == [16, 9, 5, 2]
assert by_small[3][0] == 15 and by_small[3][-1] == 183 and 13 * 17 > N
assert by_small[11] == [143, 187]
assert len(pq) == 32 and len(odd) == 34
assert len([m for m in odd if m <= 100]) == 17
assert [m for m in odd if m <= 50] == [15, 21, 27, 33, 35, 39]
assert [m for m in odd if m <= 25] == [15, 21] and 16 * 15 > N
assert [len([n for n in good if n == odd_part(n) * k]) for k in (1, 2, 4, 8)] == [34, 17, 6, 2]
assert 34 + 17 + 6 + 2 == 59

# Solution 2
seq = list(range(-6, 9))
assert 4 + 5 + 6 == 3 * 5 and len(seq) == 15 == sum(seq) and seq[7] == 1 and sum(range(-6, 7)) == 0
fits = {m: sum(m * k <= N for k in (1, 2, 4, 8)) for m in odd}
assert [m for m in fits if fits[m] == 4] == [15, 21]
assert [15 * k for k in (1, 2, 4, 8)] == [15, 30, 60, 120]
assert [m for m in fits if fits[m] == 3] == [27, 33, 35, 39]
two = [m for m in fits if fits[m] == 2]
assert len(two) == 11 and (two[0], two[-1]) == (51, 95)
assert len([m for m in fits if fits[m] == 1]) == 17
assert 2 * 4 == 8 and 4 * 3 == 12 and 11 * 2 == 22 and 8 + 12 + 22 + 17 == 59

# traps
last = [n for n in good if n % 8 == 0]
family = [n for n in good if odd_part(n) in cubes]
assert last == [120, 168] and family == [27, 54, 108, 125]
assert 59 - len(last) == 57                                  # B
assert len(set(good) - set(last) - set(family)) == 53        # A
five = [n for n in W if len(odd_divs(n)) == 5]
eight = [n for n in W if len(odd_divs(n)) == 8]
assert five == [81, 162] and 59 + len(five) == 61            # D
assert eight == [105, 135, 165, 189, 195] and 61 + len(eight) == 66  # E

# variant: exactly 5 ways, 1..150
var = [n for n in range(1, 151) if W[n] == 5]
assert var == [45, 63, 75, 90, 99, 117, 126, 147, 150] and len(var) == 9
assert [n for n in var if n % 2] == sorted([9 * 5, 9 * 7, 9 * 11, 9 * 13, 25 * 3, 49 * 3])
assert [n for n in var if n % 2 == 0] == [90, 126, 150]
assert 9 * 17 > 150 and 25 * 7 > 150 and 49 * 5 > 150 and 4 * 45 > 150 and 3 ** 5 == 243

# coincidence noted in brief.md
assert sum(len(divisors(n)) == 4 for n in W) == 59

# script limits
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58

print('all checks pass: answer 59 (C), variant 9,', len(lines), 'lines')
