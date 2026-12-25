"""Verify amc_practice_amc8_number_theory_template:c1-419 and every number the narration states."""
from math import gcd
lcm = lambda a, b: a * b // gcd(a, b)
CHOICES = [75, 90, 105, 165, 195]; CORRECT = 2
fac = lambda n: [d for d in range(1, n + 1) if n % d == 0]
solve = lambda D, L: [(a, a + D) for a in range(1, L + 1) if lcm(a, a + D) == L]
splits = lambda n: [(x, n // x) for x in fac(n) if x <= n // x]

assert solve(15, 180) == [(45, 60)] and 45 + 60 == 105 == CHOICES[CORRECT]
# solution 1
F = fac(180); assert F == [1, 2, 3, 4, 5, 6, 9, 10, 12, 15, 18, 20, 30, 36, 45, 60, 90, 180]
P = [(a, a + 15) for a in F if a + 15 in F]
assert P == [(3, 18), (5, 20), (15, 30), (30, 45), (45, 60)] and len(P) == 5
assert [lcm(*p) for p in P] == [18, 20, 30, 90, 180]
assert [60 * k for k in (1, 2, 3)] == [60, 120, 180] and [60 * k % 45 == 0 for k in (1, 2, 3)] == [False, False, True]
# solution 2
assert fac(15) == [1, 3, 5, 15] and gcd(45, 60) == 15
hits = []
for g in fac(15):
    prod, gap = 180 // g, 15 // g; assert 180 % g == 0 == 15 % g; gaps = {s: s[1] - s[0] for s in splits(prod)}
    vals = sorted(gaps.values()); order = [gaps[s] for s in sorted(gaps)]; assert order == sorted(order, reverse=True)  # gap grows as parts spread
    hits += [(g, s) for s, d in gaps.items() if d == gap]
    if g != 15:
        lo = max(v for v in vals if v < gap); hi = min(v for v in vals if v > gap)
        inv = {v: s for s, v in gaps.items()}
        assert (prod, gap, inv[lo], lo, inv[hi], hi) == {5: (36, 3, (6, 6), 0, (4, 9), 5), 3: (60, 5, (6, 10), 4, (5, 12), 7),
                                                       1: (180, 15, (9, 20), 11, (6, 30), 24)}[g]
        if g == 1: assert (12, 15) in gaps and gaps[(12, 15)] == 3 and gaps[(10, 18)] == 8
assert hits == [(15, (3, 4))] and 15 * 3 == 45 and 15 * 4 == 60 and 180 // 15 == 12
# traps
assert 30 + 45 == CHOICES[0] and lcm(30, 45) == 90
assert all((2 * a + 15) % 2 for a in range(1, 500)) and CHOICES[1] % 2 == 0
assert 180 - 15 == CHOICES[3] and 180 + 15 == CHOICES[4]
# variant
assert solve(20, 150) == [(30, 50)] and 30 + 50 == 80 and gcd(30, 50) == 10 and 20 % 10 == 0
V = fac(150); assert V == [1, 2, 3, 5, 6, 10, 15, 25, 30, 50, 75, 150]
Q = [(a, a + 20) for a in V if a + 20 in V]; assert Q == [(5, 25), (10, 30), (30, 50)]
assert [lcm(*q) for q in Q] == [25, 30, 150]
print("OK: answer 105 (45, 60); variant 80 (30, 50)")
