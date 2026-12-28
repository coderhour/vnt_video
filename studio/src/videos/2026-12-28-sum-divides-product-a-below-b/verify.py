"""Verify 2026-12-28-sum-divides-product-a-below-b (amc_practice_amc10_mock_test_template:c2-024).
How many pairs a < b <= 60 of positive integers have (a + b) | ab?  Bank: correct_index 2 -> 31."""
import json
from math import gcd
from pathlib import Path


def brute(N):
    return [(a, b) for b in range(1, N + 1) for a in range(1, b) if a * b % (a + b) == 0]


def ladders(N):
    """Base pair (x(x+y), y(x+y)) -> rungs with b <= N, in the script's order: y, then x."""
    return {(x * (x + y), y * (x + y)): N // (y * (x + y)) for y in range(2, N + 1) for x in range(1, y)
            if gcd(x, y) == 1 and y * (x + y) <= N}


def by_m(N):
    # ab = m(a+b)  <=>  (a-m)(b-m) = m^2, smaller factor d < m goes with a; m < N/2
    out = {m: [(m + d, m + m * m // d) for d in range(1, m) if m * m % d == 0 and m + m * m // d <= N]
           for m in range(1, (N + 1) // 2)}
    return {m: v for m, v in out.items() if v}


# answer
P = brute(60)
choices = [11, 24, 31, 62, 92]
assert len(P) == 31 == choices[2]

# hook and "asked"
assert 21 + 28 == 49 and 21 * 28 == 588 == 49 * 12 and gcd(21, 28) == 7 and (21 // 7, 28 // 7) == (3, 4)
assert 3 + 6 == 9 and 3 * 6 == 18 and 18 % 9 == 0
assert (2 * 2) % (2 + 2) == 0

# solution 1: key step, family, ladders
assert all(gcd(x + y, x * y) == 1 for x in range(1, 150) for y in range(1, 150) if gcd(x, y) == 1)
for a, b in P:
    g = gcd(a, b)
    assert g % (a // g + b // g) == 0
assert (1 * 3 * (3 + 4), 1 * 4 * (3 + 4)) == (21, 28)
B = ladders(60)
assert list(B.items()) == [((3, 6), 10), ((4, 12), 5), ((10, 15), 4), ((5, 20), 3), ((21, 28), 2), ((6, 30), 2),
                           ((14, 35), 1), ((24, 40), 1), ((36, 45), 1), ((7, 42), 1), ((8, 56), 1)]
assert sorted((k * a, k * b) for (a, b), n in B.items() for k in range(1, n + 1)) == sorted(P)
n = list(B.values())
assert sum(n[:5]) == 10 + 5 + 4 + 3 + 2 == 24 and n[5:] == [2, 1, 1, 1, 1, 1] and sum(n[5:]) == 7 and 24 + 7 == 31
assert [x for x in range(1, 4) if gcd(x, 4) == 1] == [1, 3] and [x for x in range(1, 5) if gcd(x, 5) == 1] == [1, 2, 3, 4]
# next x after 1 for y = 6 is 5 (b = 66), for y = 7 is 2 (b = 63); y >= 8 gives b >= 8 * 9
assert min(x for x in range(2, 6) if gcd(x, 6) == 1) == 5 and 6 * (5 + 6) == 66 and 7 * (2 + 7) == 63
assert 8 * 9 == 72 and all(y * (1 + y) >= 72 for y in range(8, 200))

# solution 2
M = by_m(60)
assert {m: len(v) for m, v in M.items()} == {2: 1, 3: 1, 4: 2, 5: 1, 6: 4, 7: 1, 8: 2, 9: 1, 10: 3, 12: 5, 14: 1,
                                             15: 2, 16: 1, 18: 2, 20: 2, 24: 2}
assert sorted(p for v in M.values() for p in v) == sorted(P)
assert M[6] == [(7, 42), (8, 24), (9, 18), (10, 15)]
assert 36 == 1 * 36 == 2 * 18 == 3 * 12 == 4 * 9
for a, b in P:
    m = a * b // (a + b)
    assert m < a and (a - m) * (b - m) == m * m and 2 * m < b and m < 30

# traps
assert len(B) == 11                                                    # A: base pairs only
assert sum(n[:5]) == 24                                                # B: first five ladders
assert 2 * 31 == 62                                                    # D: flipped pairs too
eq = [a for a in range(1, 61) if a * a % (2 * a) == 0]
assert len(eq) == 30 and 62 + 30 == 92                                 # E: flipped and equal pairs too
assert sum(a * b % (a + b) == 0 for a in range(1, 61) for b in range(1, 61)) == 92

# variant: b <= 40 -> 17
V = ladders(40)
assert V == {(3, 6): 6, (4, 12): 3, (10, 15): 2, (5, 20): 2, (21, 28): 1, (6, 30): 1, (14, 35): 1, (24, 40): 1}
assert len(brute(40)) == 17 == 6 + 3 + 2 + 2 + 4 * 1 and 17 not in choices

# script limits
nar = json.loads((Path(__file__).parent / 'narration.json').read_text())
L = [l.replace('<short pause> ', '') for s in nar['scenes'] for l in s['lines']]
assert len(L) <= 58 and max(map(len, L)) <= 95
print('all checks pass: answer 31 (choice C), variant 17,', len(L), 'lines')
