"""Verify amc_practice_amc8_number_theory_template:c1-410 and every number the narration states."""
from math import gcd
lcm = lambda a, b: a * b // gcd(a, b)
CHOICES = [45, 55, 65, 185, 225]; CORRECT = 2

def solve(P, L, lim=None):
    return [(a, P // a) for a in range(1, P + 1) if P % a == 0 and a <= P // a and lcm(a, P // a) == L
            and (lim is None or P // a < lim)]
splits = lambda n: [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x <= n // x]

assert solve(900, 180, 100) == [(20, 45)] and 20 + 45 == 65 == CHOICES[CORRECT]
# solution 1
g = 900 // 180
assert g == 5 and 180 * g == 900 and 180 // g == 36
assert splits(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert {s: gcd(*s) for s in splits(36)} == {(1, 36): 1, (2, 18): 2, (3, 12): 3, (4, 9): 1, (6, 6): 6}
assert [(g*x, g*y) for x, y in splits(36) if gcd(x, y) == 1] == [(5, 180), (20, 45)] == solve(900, 180)
for a in range(1, 80):
    for b in range(1, 80):
        d = gcd(a, b); assert lcm(a, b) == d * (a//d) * (b//d) and d * lcm(a, b) == a * b   # recap rule
# solution 2
assert 30 * 30 == 900 and 900 // 9 == 100
low = [a for a in range(1, 31) if 180 % a == 0 and 900 / a < 100]
assert low == [10, 12, 15, 18, 20, 30] == [a for a in range(10, 31) if 180 % a == 0]
part = {a: 900 // a for a in low}; assert all(a * p == 900 for a, p in part.items())
assert {a: p for a, p in part.items() if 180 % p} == {12: 75, 18: 50}
assert {a: (p, lcm(a, p)) for a, p in part.items() if 180 % p == 0} == {10: (90, 90), 15: (60, 60), 20: (45, 180), 30: (30, 30)}
# traps
assert max(20, 45) == CHOICES[0]
best = max((a * (55 - a), a, 55 - a) for a in range(1, 28)); assert best == (756, 27, 28) and best[0] < 900
assert 180 + 5 == CHOICES[3] and 180 + 45 == CHOICES[4]
# variant
assert solve(720, 120, 100) == [(24, 30)] and 24 + 30 == 54
assert 720 // 120 == 6 and 120 // 6 == 20 and splits(20) == [(1, 20), (2, 10), (4, 5)]
assert [(6*x, 6*y) for x, y in splits(20) if gcd(x, y) == 1] == [(6, 120), (24, 30)] and gcd(2, 10) == 2
print("OK: answer 65 (20, 45); variant 54 (24, 30)")
