"""Checks for 2026-12-28-n-plus-one-fourth-plus-extra (amc_practice_amc10_number_theory_template:c3-011).
N(n) = n^4 + 4n^3 + 6n^2 + 23n + 12. Sum of positive n with N a perfect square = 11 (n = 3, 8), choice E."""
import json
from math import isqrt
from pathlib import Path


def sq(x):
    return x >= 0 and isqrt(x) ** 2 == x


def N(n, p=23, q=12):
    return n**4 + 4 * n**3 + 6 * n**2 + p * n + q


# --- brute force
sols = [n for n in range(1, 200001) if sq(N(n))]
assert sols == [3, 8], sols
choices = [3, 8, 9, 10, 11]
assert choices.index(sum(sols)) == 4  # E

# --- rewrite, extra and gap (polynomial identities: more points than the degree)
def extra(n): return 19 * n + 11
def gap(n): return 2 * n * n + 4 * n + 3

for n in range(-50, 51):
    b = (n + 1) ** 2
    assert b == n * n + 2 * n + 1
    assert b * b == n**4 + 4 * n**3 + 6 * n**2 + 4 * n + 1
    assert N(n) == b * b + extra(n)
    assert gap(n) == 2 * b + 1 == (b + 1) ** 2 - b * b
    assert extra(n) - (4 * n + 3) == 15 * n + 8 and gap(n) - (4 * n + 3) == 2 * n * n
assert N(1) == 2**4 + 19 + 11 == 46 == 1 + 4 + 6 + 23 + 12

# --- race
assert (extra(8), gap(8)) == (163, 163) and (extra(9), gap(9)) == (182, 201)
for n in range(9, 1000):
    assert 2 * n * n >= 18 * n == 15 * n + 3 * n and 3 * n >= 27 > 8
    assert ((n + 1) ** 2) ** 2 < N(n) < ((n + 1) ** 2 + 1) ** 2
assert all(extra(n) > gap(n) for n in range(1, 8))
assert (8 + 1) ** 2 == 81 and N(8) == 82**2

# --- small cases (on-screen table): N and the root below it
table = {n: (N(n), isqrt(N(n))) for n in range(1, 8)}
assert table == {1: (46, 6), 2: (130, 11), 3: (324, 18), 4: (712, 26), 5: (1402, 37), 6: (2526, 50), 7: (4240, 65)}
assert [n for n in table if sq(N(n))] == [3] and 18**2 == 324
assert (3 + 1) ** 2 == 16 and 18 == 16 + 2  # n = 3 skips one square: b + 2

# --- Solution 2: (m-b)(m+b) = 19n + 11, factors differ by 2b
def pairs(x):
    return [(d, x // d) for d in range(1, isqrt(x) + 1) if x % d == 0]

for n in range(1, 2000):
    assert any(e - d == 2 * (n + 1) ** 2 for d, e in pairs(extra(n))) == sq(N(n))
assert extra(8) == 163 and 2 * 81 == 162 and pairs(163) == [(1, 163)]
assert extra(3) == 68 and 2 * 16 == 32 and (2, 34) in pairs(68) and 34 - 2 == 32
assert extra(2) == 49 and 2 * 9 == 18 and pairs(49) == [(1, 49), (7, 7)]  # differences 48 and 0

# --- wrong choices
assert [n for n in range(1, 8) if sq(N(n))] == [3]  # A 3: small tests only, stop before 8
assert max(n for n in range(1, 1000) if extra(n) >= gap(n)) == 8  # B 8: the cap alone
# The bank's notes for C and D ("counting 1 / 2 along with 3 and 8") are wrong: those sums are 12 and 13.
assert 1 + 3 + 8 == 12 and 2 + 3 + 8 == 13
assert 8 + 1 == 9 and N(1) == 46 and not sq(46)  # C 9: 1 in place of 3
assert 8 + 2 == 10 and extra(2) == 49 == 7**2 and N(2) == 81 + 49 == 130 and not sq(130)  # D 10: 2 in place of 3

# --- variant: n^4 + 4n^3 + 6n^2 + 15n + 19 -> n = 2, 5, sum 7
vs = [n for n in range(1, 200001) if sq(N(n, 15, 19))]
assert vs == [2, 5] and sum(vs) == 7
for n in range(1, 1000):
    e = 11 * n + 18
    assert N(n, 15, 19) == (n + 1) ** 4 + e
    assert (e >= gap(n)) == (7 * n + 15 >= 2 * n * n) == (n <= 5)
assert 11 * 5 + 18 == gap(5) == 73 and (5 + 1) ** 2 == 36 and N(5, 15, 19) == 37**2
assert [N(n, 15, 19) for n in (1, 2, 3, 4)] == [45, 121, 307, 687] and 121 == 11**2
assert 36 < 45 < 49 and 17**2 < 307 < 18**2 and 26**2 < 687 < 27**2

# --- script shape
S = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in S) <= 58
print("all checks pass: answer 11 (E), variant 7")
