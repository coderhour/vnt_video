"""Verify amc_practice_amc8_number_theory_template:c1-427 and every number the narration states."""
from math import gcd
lcm = lambda a, b: a * b // gcd(a, b)
CHOICES = [12, 84, 108, 204, 708]; CORRECT = 1
splits = lambda n: [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x <= n // x]
def pairs(g, L):
    return sorted([(a, b) for a in range(1, L + 1) if L % a == 0 for b in range(a, L + 1) if L % b == 0
                   and gcd(a, b) == g and lcm(a, b) == L], key=sum)
P = pairs(12, 720)
assert P == [(60, 144), (48, 180), (36, 240), (12, 720)] and sum(P[0]) < sum(P[1])
assert 144 - 60 == 84 == CHOICES[CORRECT]
# solution 1
assert 720 // 12 == 60 and splits(60) == [(1, 60), (2, 30), (3, 20), (4, 15), (5, 12), (6, 10)]
assert [s for s in splits(60) if gcd(*s) > 1] == [(2, 30), (6, 10)] and gcd(2, 30) == gcd(6, 10) == 2
C = [s for s in splits(60) if gcd(*s) == 1]
assert [(s, sum(s)) for s in C] == [((1, 60), 61), ((3, 20), 23), ((4, 15), 19), ((5, 12), 17)]
assert 12 * 5 == 60 and 12 * 12 == 144 and sorted((12*x, 12*y) for x, y in C) == sorted(P)
# solution 2
N = 12 * 720; assert N == 8640 and 93 * 93 == 8649 > N
tries = []
for a in range(92, 0, -1):
    if a % 12: continue
    ok = 720 % a == 0
    tries.append((a, N // a if N % a == 0 else None, ok, gcd(a, N // a) if ok else None))
    if ok and gcd(a, N // a) == 12 and lcm(a, N // a) == 720: break
assert tries == [(84, None, False, None), (72, 120, True, 24), (60, 144, True, 12)]
s = [a + N / a for a in range(1, 93)]; assert s == sorted(s, reverse=True)      # closer = smaller sum
# traps
gaps = {y - x for x, y in splits(60)}; assert gaps == {59, 28, 17, 11, 7, 4} and not gaps & {1, 9}
assert CHOICES[0] == 12 * 1 and CHOICES[2] == 9 * 12
assert 60 + 144 == CHOICES[3] and 720 - 12 == CHOICES[4] and max(P, key=sum) == (12, 720)
# variant
V = pairs(15, 600); assert V == [(75, 120), (15, 600)] and 120 - 75 == 45
assert (15 * 5, 15 * 8) == (75, 120) and 5 + 8 < 1 + 40
assert 600 // 15 == 40 and splits(40) == [(1, 40), (2, 20), (4, 10), (5, 8)] and gcd(2, 20) == gcd(4, 10) == 2
print("OK: answer 84 (60, 144); variant 45 (75, 120)")
