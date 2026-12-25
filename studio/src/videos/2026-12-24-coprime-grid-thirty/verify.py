"""Checks for 2026-12-24-coprime-grid-thirty (amc_practice_amc10_mock_test_template:c2-074).
Ordered pairs (x, y), 1 <= x, y <= 30, with gcd(x, y) = 1.  Answer 555 (choice C)."""
import json
from itertools import combinations
from math import gcd, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 30
pairs = [(x, y) for x in range(1, N + 1) for y in range(1, N + 1)]
good = {p for p in pairs if gcd(*p) == 1}
choices = [278, 540, 555, 556, 600]
assert len(pairs) == 900 and len(good) == 555 and choices.index(555) == 2
assert len(good) > 450  # hook payoff: more pairs share nothing

# examples
assert gcd(8, 15) == 1 and gcd(8, 12) == 4 and gcd(7, 7) == 7
assert {(2, 3), (3, 2)} <= good

# Solution 1: mirror + rows
assert {(y, x) for x, y in good} == good
assert [p for p in good if p[0] == p[1]] == [(1, 1)]
row = {k: [x for x in range(1, k) if gcd(x, k) == 1] for k in range(2, N + 1)}
assert row[12] == [1, 5, 7, 11]
assert len(row[29]) == 28
odd = [n for n in range(1, 31) if n % 2]
no3 = [n for n in odd if n % 3]
no5 = [n for n in no3 if n % 5]
assert (len(odd), len(no3), len(no5)) == (15, 10, 8)
assert no5 == row[30] == [1, 7, 11, 13, 17, 19, 23, 29]
c = {k: len(v) for k, v in row.items()}
assert [c[k] for k in range(2, 11)] == [1, 2, 2, 4, 2, 6, 4, 6, 4]
assert [c[k] for k in range(11, 21)] == [10, 4, 12, 6, 8, 8, 16, 6, 18, 8]
assert [c[k] for k in range(21, 31)] == [12, 10, 22, 8, 20, 12, 18, 12, 28, 8]
sums = [sum(c[k] for k in r) for r in (range(2, 11), range(11, 21), range(21, 31))]
assert sums == [31, 96, 150] and sum(sums) == 277 and 2 * 277 == 554 and 554 + 1 == 555

# Solution 2: remove by primes
P = [p for p in range(2, N + 1) if all(p % d for d in range(2, p))]
sq = lambda d: (N // d) ** 2
assert len(P) == 10 and [N // p for p in P] == [15, 10, 6, 4, 2, 2, 1, 1, 1, 1]
assert [sq(p) for p in P] == [225, 100, 36, 16, 4, 4, 1, 1, 1, 1] and sum(map(sq, P)) == 389
two = {a * b: sq(a * b) for a, b in combinations(P, 2) if a * b <= N}
assert two == {6: 25, 10: 9, 14: 4, 22: 1, 26: 1, 15: 4, 21: 1} and sum(two.values()) == 45
three = [t for t in combinations(P, 3) if prod(t) <= N]
assert three == [(2, 3, 5)] and sq(30) == 1
assert 900 - 389 == 511 and 511 + 45 == 556 and 556 - 1 == 555
shared = lambda x, y: [p for p in P if x % p == y % p == 0]
assert shared(6, 12) == [2, 3]
assert [p for p in pairs if len(shared(*p)) == 3] == [(30, 30)]
assert max(len(shared(*p)) for p in pairs) == 3

# traps
assert 2 * (277 + 1) == 556 and 277 + 1 == 278
assert 900 * 60 // 100 == 540 and 900 * 2 // 3 == 600
assert [x for x in choices if x % 2] == [555]

# variant: 1..12
v = sum(gcd(x, y) == 1 for x in range(1, 13) for y in range(1, 13))
assert c[11] == 10 and c[12] == 4 and 31 + 10 + 4 == 45 and v == 2 * 45 + 1 == 91

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
print("all checks pass;", len(lines), "lines")
