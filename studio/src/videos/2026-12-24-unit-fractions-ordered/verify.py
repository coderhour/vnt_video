"""Verify 2026-12-24-unit-fractions-ordered (amc_practice_amc8_mock_test_template:c2-796).
Ordered pairs (x, y) of positive whole numbers with 1/x + 1/y = 1/6: 9 = choice C (index 2). Variant 1/8: 7."""
from fractions import Fraction as Q

CHOICES = [5, 8, 9, 10, 18]
CORRECT_INDEX = 2

def pairs(n, limit=400): return [(x, y) for x in range(1, limit) for y in range(1, limit) if n * (x + y) == x * y]
def divs(m): return [d for d in range(1, m + 1) if m % d == 0]

P = pairs(6)
assert len(P) == 9 == CHOICES[CORRECT_INDEX] and all(Q(1, x) + Q(1, y) == Q(1, 6) for x, y in P)
# solution 1: x <= y forces 6 < x <= 12
low = [p for p in P if p[0] <= p[1]]
assert low == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)] and Q(1, 6) / 2 == Q(1, 12)
T = {7: (7, 6, 42, 1, 42), 8: (4, 3, 24, 1, 24), 9: (3, 2, 18, 1, 18), 10: (5, 3, 30, 2, 15), 11: (11, 6, 66, 5, None), 12: (2, 1, 12, 1, 12)}
for x, (a, b, m, d, y) in T.items():
    assert Q(a, m) == Q(1, 6) and Q(b, m) == Q(1, x) and a - b == d
    r = Q(1, 6) - Q(1, x)
    assert r == (Q(1, y) if y else Q(5, 66)) and (r.numerator == 1) == bool(y)
uneq = [p for p in low if p[0] != p[1]]
assert len(low) == 5 and len(uneq) == 4 and sorted(low + [(y, x) for x, y in uneq]) == P and 5 + 4 == 9
# solution 2: rectangle
for x, y in P:
    assert x > 6 and y > 6 and 6 * x + 6 * y == x * y and (x - 6) * (y - 6) == 36 == x * y - (6 * x + 6 * y - 36)
assert divs(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36] and [(d + 6, 36 // d + 6) for d in divs(36)] == P
# traps
assert [len(low), 2 * len(uneq), 2 * len(low), 2 * len(P)] == [5, 8, 10, 18]
# variant
V = pairs(8)
assert divs(64) == [1, 2, 4, 8, 16, 32, 64] and [(d + 8, 64 // d + 8) for d in divs(64)] == V and len(V) == 7 not in CHOICES
assert 4 * 16 == 64 and (4 + 8, 16 + 8) == (12, 24) in V and Q(1, 12) == Q(2, 24) and Q(3, 24) == Q(1, 8)
# recap rule
for n in range(1, 13): assert len(pairs(n)) == len(divs(n * n))
# brief: the schematic rectangle's 6-strip is 150 px, sides 600 x 640 -> not a real solution
assert (600 / 25, 640 / 25) not in P
print("all checks pass: 9 (C); variant 7")
