"""Verify amc_practice_amc8_number_theory_template:c1-428 and every number the narration states."""
from math import gcd
CHOICES = [60, 78, 108, 222, 432]; CORRECT = 1
splits = lambda n: [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x <= n // x]
solve = lambda N, g: [(a, b) for a, b in splits(N) if a < b and gcd(a, b) == g and b % a]
N = 1296
assert solve(N, 6) == [(24, 54)] and 24 + 54 == 78 == CHOICES[CORRECT]
assert len(splits(N)) > 10                         # "many pairs"
# solution 1
assert 36 * 36 == N
low = [a for a in range(6, 37, 6)]; assert low == [6, 12, 18, 24, 30, 36]
part = {a: N // a for a in low if N % a == 0}
assert part == {6: 216, 12: 108, 18: 72, 24: 54, 36: 36}
assert [a for a in part if part[a] % a] == [24]
assert 30 * 43 == 1290 == N - 6 and 30 * 44 > N
assert [d for d in range(7, 25) if 24 % d == 0] == [8, 12, 24] and all(54 % d for d in (8, 12, 24)) and gcd(24, 54) == 6
# solution 2
assert 6 * 6 == 36 and N // 36 == 36 and N % 36 == 0
S = splits(36); assert S == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [gcd(*s) for s in S] == [1, 2, 3, 1, 6]
assert [(6*x, 6*y) for x, y in S if gcd(x, y) == 1] == [(6, 216), (24, 54)] and 216 % 6 == 0
# traps
assert max(a * (60 - a) for a in range(1, 60)) == 900 == 30 * 30 < N
sums = {a + b for a, b in splits(N)}; assert {60, 108, 432}.isdisjoint(sums)
assert N // 12 == CHOICES[2] and 6 + 216 == CHOICES[3] and gcd(6, 216) == 6 and N // 3 == CHOICES[4] and 3 % 6
# variant
assert solve(980, 7) == [(28, 35)] and 28 + 35 == 63
assert 980 // 49 == 20 and 980 % 49 == 0 and splits(20) == [(1, 20), (2, 10), (4, 5)] and gcd(2, 10) == 2 and 7 * 20 == 140 and 140 % 7 == 0
print("OK: answer 78 (24, 54); variant 63 (28, 35)")
