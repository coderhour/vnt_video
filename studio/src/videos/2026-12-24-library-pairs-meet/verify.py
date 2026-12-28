"""Verify 2026-12-24-library-pairs-meet (amc_practice_amc8_mock_test_template:c2-171).

Every 4, 6, 10 days from day 0; days 1..120 with exactly two there.  Choices 12 14 16 18 20, correct_index 1 (14).
"""
from math import lcm

CHOICES = [12, 14, 16, 18, 20]


def days(P, W, k):
    return [d for d in range(1, W + 1) if sum(d % p == 0 for p in P) == k]


def meets(a, b, top):
    return [d for d in range(1, top + 1) if d % a == 0 and d % b == 0]


P, W = (4, 6, 10), 120
two, three = days(P, W, 2), days(P, W, 3)
assert len(two) == 14 == CHOICES[1]
# --- solution 1 ---
assert (2 * 2, 2 * 3, 2 * 5) == P and lcm(*P) == 2 * 2 * 3 * 5 == 60 and three == [60, 120]
assert list(range(4, 13, 4)) == [4, 8, 12] and list(range(6, 13, 6)) == [6, 12]
assert meets(4, 6, 59) == [12, 24, 36, 48] and meets(4, 10, 59) == [20, 40] and meets(6, 10, 59) == [30]
assert days(P, 60, 2) == sorted([12, 24, 36, 48, 20, 40, 30])                # true pairs, no overlap
assert [d - 60 for d in two if d > 60] == days(P, 60, 2) and 4 + 2 + 1 == 7 and 7 * 2 == 14
# --- solution 2 ---
n = [len(meets(a, b, W)) for a, b in ((4, 6), (4, 10), (6, 10))]
assert n == [10, 6, 4] and sum(n) == 20 and 20 - 3 * len(three) == 14
assert all(d in meets(a, b, W) for d in three for a, b in ((4, 6), (4, 10), (6, 10)))
# --- traps ---
assert [20 - k * len(three) for k in (0, 1, 2, 4)] == [CHOICES[i] for i in (4, 3, 2, 0)]
assert len(two) + len(three) == 16 and 4 * len(three) == 8
assert all(0 % p == 0 for p in P)
# --- variant ---
Q, X = (4, 6, 9), 180
v2, v3 = days(Q, X, 2), days(Q, X, 3)
assert len(v2) == 15 and lcm(*Q) == 36 and X // 36 == 5 == len(v3)
assert meets(4, 6, 35) == [12, 24] and meets(6, 9, 35) == [18] and meets(4, 9, 35) == []
assert lcm(4, 9) == 36 and all(d % 6 == 0 for d in meets(4, 9, X))             # Omar is always there too
m = [len(meets(a, b, X)) for a, b in ((4, 6), (6, 9), (4, 9))]
assert m == [15, 10, 5] and sum(m) == 30 and 30 - 3 * 5 == 15 and (2 + 1) * 5 == 15
assert v3 == [36, 72, 108, 144, 180] and [X // k for k in (12, 18, 36)] == [15, 10, 5]
print("ok: 14 (B), variant 15")
