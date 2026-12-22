"""Verify 2026-12-22-clock-walk-to-six (amc_practice_amc10_counting_template:c5-097).

Token on a 12-hour clock starts at 12, moves to a random neighbor each move.
Expected number of moves until it first reaches 6 -> 36 (choice D).
Variant: same walk, first reach 3 -> 27.
"""
from fractions import Fraction as F
import random

N = 12
CHOICES = [6, 12, 24, 36, 72]
CORRECT_INDEX = 3


def nbrs(p):  # clock numbers 1..12
    return [(p % 12) + 1, ((p - 2) % 12) + 1]


def expected_hit(start, target):
    """Exact expected hitting time by solving the 11 linear equations (Fractions, Gauss)."""
    states = [p for p in range(1, 13) if p != target]
    idx = {p: i for i, p in enumerate(states)}
    n = len(states)
    A = [[F(0)] * (n + 1) for _ in range(n)]
    for p in states:
        i = idx[p]
        A[i][i] += 1
        for q in nbrs(p):
            if q != target:
                A[i][idx[q]] -= F(1, 2)
        A[i][n] = F(1)
    for c in range(n):
        piv = next(r for r in range(c, n) if A[r][c] != 0)
        A[c], A[piv] = A[piv], A[c]
        pv = A[c][c]
        A[c] = [x / pv for x in A[c]]
        for r in range(n):
            if r != c and A[r][c] != 0:
                f = A[r][c]
                A[r] = [a - f * b for a, b in zip(A[r], A[c])]
    return {p: A[idx[p]][n] for p in states}[start]


# 1. exact answer
ans = expected_hit(12, 6)
assert ans == 36, ans
assert CHOICES[CORRECT_INDEX] == 36

# 2. distance formula E_d = d(12-d), for every start, target 6
for p in range(1, 13):
    if p == 6:
        continue
    d = min(abs(p - 6), 12 - abs(p - 6))
    assert expected_hit(p, 6) == d * (12 - d), (p, d)

# 3. distribution of T by DP (exact probabilities), mean -> 36, P(T=6) = 2/64
dist = {12: F(1)}
mean = 0.0
pT = {}
for t in range(1, 3000):
    nd = {}
    for p, pr in dist.items():
        for q in nbrs(p):
            nd[q] = nd.get(q, 0) + pr / 2
    hit = nd.pop(6, 0)
    pT[t] = hit
    mean += t * float(hit)
    dist = {p: float(v) for p, v in nd.items()} if t > 40 else nd
assert pT[6] == F(2, 64) and all(pT[t] == 0 for t in range(1, 6)), pT[6]
assert abs(mean - 36) < 1e-6, mean

# 4. Solution 1: the ladder (rung prices). P6 = 1, P_d = 1 + (P_{d+1} + P_d)/2  =>  P_d = P_{d+1} + 2
P = {6: F(1)}
for d in range(5, 0, -1):
    # solve P_d = 1 + (P[d+1] + P_d)/2
    P[d] = 2 * (1 + P[d + 1] / 2)
    assert P[d] == P[d + 1] + 2
assert [P[d] for d in range(6, 0, -1)] == [1, 3, 5, 7, 9, 11]
assert P[5] == 3 and F(1) + F(1, 2) * (1 + P[5]) == P[5]   # on-screen equation P = 1 + 1/2 (1 + P)
assert sum(P.values()) == 36 == 6 * 6
# each rung price = expected time to go from distance d to d-1 (first time): check with the exact solver
# E_d - E_{d-1} where E_d = d(12-d)
for d in range(1, 7):
    assert d * (12 - d) - (d - 1) * (13 - d) == P[d]

# 5. Solution 2: square score. avg of (x+1)^2, (x-1)^2 is x^2 + 1 for every x
for x in range(-10, 11):
    assert F((x + 1) ** 2 + (x - 1) ** 2, 2) == x * x + 1
# token at 6 <=> net steps X = +6 or -6 (first time |X| = 6): positions 12+X mod 12 distinct for |X|<6
for X in range(-5, 6):
    assert (12 + X - 1) % 12 + 1 != 6
assert (12 + 6 - 1) % 12 + 1 == 6 and (12 - 6 - 1) % 12 + 1 == 6

# 6. wrong-choice stories
assert 6 * 2 == 12      # B: every rung costs 2
assert 6 * 4 == 24      # C: every rung costs 4
assert 2 * 36 == 72     # E: doubling 36 for two directions
assert 6 == 6           # A: fewest moves

# 7. variant: first reach 3 from 12 -> 27 = 7 + 9 + 11 = 3 * 9
v = expected_hit(12, 3)
assert v == 27, v
assert P[3] + P[2] + P[1] == 27 == 3 * 9
assert v not in (36,)

# 8. Monte Carlo sanity (seeded)
rng = random.Random(2026)
tot = 0
trials = 200000
for _ in range(trials):
    p, t = 12, 0
    while p != 6:
        p = nbrs(p)[rng.random() < 0.5]
        t += 1
    tot += t
mc = tot / trials
assert abs(mc - 36) < 0.5, mc

print("main:", ans, "variant:", v, "MC:", round(mc, 2), "rungs:", [int(P[d]) for d in range(6, 0, -1)])
print("all checks pass")
