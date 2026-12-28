"""Checks for 2026-12-28-square-plus-one-neighbors-gcd (amc_practice_amc10_mock_test_template:c1-024)."""
import json
import math
from math import gcd
from pathlib import Path

A = lambda n: n * n + 1
B = lambda n: (n + 1) ** 2 + 1

# Answer by brute force
good = [n for n in range(1, 101) if gcd(A(n), B(n)) > 1]
choices = [10, 19, 20, 21, 40]
assert len(good) == 20 and choices.index(20) == 2  # bank correct_index = 2 (C)
assert {gcd(A(n), B(n)) for n in range(1, 20001)} == {1, 5}
assert good == list(range(2, 101, 5)) and good[-1] == 97 == 2 + 5 * 19 and 97 + 5 > 100

# Hook, asked, rule example, check
assert (A(7), B(7)) == (50, 65) and gcd(50, 65) == 5
assert (A(1), B(1)) == (2, 5) and gcd(2, 5) == 1
assert 15 - 9 == 6 and 30 == 2 * 15 and all(x % 3 == 0 for x in (15, 9, 6, 30))
assert (A(2), B(2)) == (5, 10)

# Identities, solutions 1 and 2
for n in range(-50, 51):
    assert B(n) == n * n + 2 * n + 2
    assert B(n) - A(n) == 2 * n + 1
    assert 2 * A(n) == 2 * n * n + 2
    assert n * (2 * n + 1) == 2 * n * n + n
    assert 2 * A(n) - n * (2 * n + 1) == 2 - n
    assert (2 * n + 1) - 2 * (n - 2) == 2 * n + 1 - 2 * n + 4 == 5
    assert 4 * A(n) == 4 * n * n + 4
    assert (2 * n + 1) * (2 * n - 1) == 4 * n * n - 1
    assert 4 * A(n) == (2 * n + 1) * (2 * n - 1) + 5
for k in range(100):
    n = 2 + 5 * k
    assert A(n) == 5 + 20 * k + 25 * k * k == 5 + 5 * (4 * k + 5 * k * k)
    assert 2 * n + 1 == 5 + 10 * k
    assert A(n) % 5 == B(n) % 5 == 0
assert len(range(0, 20)) == 20

assert all((2 * n + 1) % 5 or A(n) % 5 == B(n) % 5 == 0 for n in range(1, 500))  # backwards: 5 | gap => 5 | both

# Solution 2 count: 2n + 1 is an odd multiple of 5, at most 201
odd = [m for m in range(5, 202, 5) if m % 2]
assert 2 * 100 + 1 == 201 and odd[:3] == [5, 15, 25] and odd[-1] == 195 == 5 * 39
assert len(odd) == len(range(1, 40, 2)) == 20
assert [(m - 1) // 2 for m in odd] == good

# Traps
assert len(range(1, 20)) == 19                                          # B: forgot k = 0
assert (100 - 2) / 5 == 19.6 and math.ceil(19.6) + 1 == 21              # D: round up, then +1
assert len([m for m in range(5, 101, 5) if m % 2]) == 10                # A: odd multiples of 5 up to 100
only_first = [n for n in range(1, 101) if A(n) % 5 == 0]                # E: only n^2 + 1 checked
assert len(only_first) == 40 and only_first[:4] == [2, 3, 7, 8]
assert (A(3), B(3)) == (10, 17) and gcd(10, 17) == 1
assert 100 // 5 == 20 and not set(range(5, 101, 5)) & set(good)         # lucky match, wrong list

# Variant: gcd(n^2 + 4, (n+1)^2 + 4) > 1, 1 <= n <= 200 -> 12
C = lambda n: n * n + 4
D = lambda n: (n + 1) ** 2 + 4
v = [n for n in range(1, 201) if gcd(C(n), D(n)) > 1]
assert len(v) == 12 and v == list(range(8, 201, 17)) and v[:3] == [8, 25, 42]
assert v[-1] == 195 == 8 + 17 * 11 and 195 + 17 > 200
assert {gcd(C(n), D(n)) for n in range(1, 20001)} == {1, 17}
assert (C(8), D(8)) == (68, 85) == (17 * 4, 17 * 5)
for n in range(-50, 51):
    assert D(n) - C(n) == 2 * n + 1
    assert 2 * C(n) - n * (2 * n + 1) == 8 - n
    assert (2 * n + 1) - 2 * (n - 8) == 17

# Script: size, and no number left over from the parent (n^2 + 3, 13, 1000)
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(nar['captions']) <= set(lines)
text = ' '.join(lines).lower()
for w in ('thirteen', 'plus three', 'thousand', 'seventy', 'fifty-two', 'n minus six'):
    assert w not in text, w
print('all checks pass: answer 20 (C), variant 12')
