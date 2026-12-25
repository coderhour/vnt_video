"""Verify 2026-12-24-square-divisors-12-factorial (amc_practice_amc8_mock_test_template:c2-182).
Perfect squares dividing 12!: 36 = choice C (index 2). Variant 15!: 96."""
from collections import Counter
from math import factorial, isqrt

CHOICES = [24, 30, 36, 48, 72]
CORRECT_INDEX = 2

def factor(n):
    c, p = Counter(), 2
    while p * p <= n:
        while n % p == 0: c[p] += 1; n //= p
        p += 1
    if n > 1: c[n] += 1
    return dict(c)

def roots(N): return [k for k in range(1, isqrt(N) + 1) if N % (k * k) == 0]
ev = lambda e: list(range(0, e + 1, 2))

F = factorial(12)
R = roots(F)
assert len(R) == 36 == CHOICES[CORRECT_INDEX]
assert F % 4 == 0 and F % 10 == 0 and isqrt(10) ** 2 != 10
# solution 1
two = [factor(n).get(2, 0) for n in range(1, 13)]; three = [factor(n).get(3, 0) for n in range(1, 13)]
assert [x for x in two if x] == [1, 2, 1, 3, 1, 2] and sum(two) == 10
assert {n: three[n - 1] for n in range(1, 13) if three[n - 1]} == {3: 1, 6: 1, 9: 2, 12: 1} and sum(three) == 5
assert 4 == 2 * 2 and 6 == 2 * 3 and 8 == 2 * 2 * 2 and 9 == 3 * 3 and 12 == 2 * 2 * 3
assert factor(10) == {2: 1, 5: 1} and factor(12) == {2: 2, 3: 1}
assert factor(F) == {2: 10, 3: 5, 5: 2, 7: 1, 11: 1}
assert ev(10) == [0, 2, 4, 6, 8, 10] and ev(5) == [0, 2, 4] and ev(2) == [0, 2] and ev(1) == [0]
assert 6 * 3 * 2 == 36
# solution 2: square roots = (1..32) x (1, 3, 9) x (1, 5)
base = [1, 2, 4, 8, 16, 32]
rows = [[b * t for b in base] for t in (1, 3, 9)]
assert rows == [[1, 2, 4, 8, 16, 32], [3, 6, 12, 24, 48, 96], [9, 18, 36, 72, 144, 288]]
flat = sum(rows, [])
assert len(set(flat)) == 18 and sorted(flat + [5 * x for x in flat]) == R
assert 2 * 5 == 10 and 2 * 2 <= 5 < 2 * 3
# traps
evens = [n for n in range(1, 13) if n % 2 == 0]
assert len(evens) == 6 and ev(6) == [0, 2, 4, 6] and 4 * 3 * 2 == 24          # A
assert len(ev(10)) - 1 == 5 and 5 * 3 * 2 == 30 and F % 9 == 0                 # B
assert len(ev(6)) == 4 and 6 * 4 * 2 == 48 and F % 3 ** 6 != 0                 # D
assert len(range(0, 6)) == 6 and 6 * 6 * 2 == 72                               # E
# variant 15!
G = factorial(15)
assert factor(14) == {2: 1, 7: 1} and factor(15) == {3: 1, 5: 1}
assert factor(G) == {2: 11, 3: 6, 5: 3, 7: 2, 11: 1, 13: 1}
assert len(ev(11)) == 6 and ev(6) == [0, 2, 4, 6] and len(ev(3)) == len(ev(2)) == 2
assert len(roots(G)) == 96 == 6 * 4 * 2 * 2 and 96 not in CHOICES
print("all checks pass: 36 (C); variant 96")
