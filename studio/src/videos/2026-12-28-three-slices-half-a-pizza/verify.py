"""Checks for 2026-12-28-three-slices-half-a-pizza (amc_practice_amc10_number_theory_template:c4-032):
count (a,b,c), a<=b<=c, 1/a+1/b+1/c = 1/2. Run: python3 verify.py"""
import json, re
from fractions import Fraction as F
from pathlib import Path


def unit(x):
    return x > 0 and x.numerator == 1


def pairs(t, lo):
    """All (b, c), lo <= b <= c, 1/b + 1/c = t. The bigger slice is at least t/2, so b <= 2/t."""
    return [(b, (t - F(1, b)).denominator) for b in range(lo, int(2 / t) + 1) if unit(t - F(1, b))]


def triples(t):
    """1/a >= t/3, so a <= 3/t."""
    return [(a, *p) for a in range(1, int(3 / t) + 1) if F(1, a) < t for p in pairs(t - F(1, a), a)]


# ---- answer, plus an independent integer brute force without the bounds ----
H = F(1, 2)
sols = triples(H)
assert sols == [(3, 7, 42), (3, 8, 24), (3, 9, 18), (3, 10, 15), (3, 12, 12),
                (4, 5, 20), (4, 6, 12), (4, 8, 8), (5, 5, 10), (6, 6, 6)]
N = 200
brute = lambda p, q: [(a, b, c) for a in range(1, N) for b in range(a, N) for c in range(b, N)
                      if q * (b * c + a * c + a * b) == p * a * b * c]
assert brute(1, 2) == sols
choices = [8, 9, 10, 12, 15]
assert choices[2] == len(sols) == 10  # C

# ---- intro / example ----
assert F(1, 3) + F(1, 7) + F(1, 42) == H                      # drawn slices (120, 51.4, 8.6 degrees)
assert F(1, 4) + F(1, 8) + F(1, 8) == H and (4, 8, 8) in sols

# ---- Solution 1 ----
assert H / 3 == F(1, 6)
assert [a for a in range(1, 50) if F(1, 6) <= F(1, a) < H] == [3, 4, 5, 6]
assert [sum(s[0] == a for s in sols) for a in (3, 4, 5, 6)] == [5, 3, 1, 1]
left = {a: H - F(1, a) for a in (3, 4, 5, 6)}
assert left == {3: F(1, 6), 4: F(1, 4), 5: F(3, 10), 6: F(1, 3)}
rng = {a: [b for b in range(a, 100) if left[a] / 2 <= F(1, b) < left[a]] for a in left}
assert rng == {3: [7, 8, 9, 10, 11, 12], 4: [5, 6, 7, 8], 5: [5, 6], 6: [6]}
assert [left[3] - F(1, b) for b in rng[3]] == [F(1, 42), F(1, 24), F(1, 18), F(1, 15), F(5, 66), F(1, 12)]
assert [left[4] - F(1, b) for b in rng[4]] == [F(1, 20), F(1, 12), F(3, 28), F(1, 8)]
assert left[5] / 2 == F(3, 20) and [left[5] - F(1, b) for b in rng[5]] == [F(1, 10), F(2, 15)]
assert left[6] - F(1, 6) == F(1, 6)

# ---- Solution 2: 1/b + 1/c = 1/n  <=>  (b-n)(c-n) = n^2 ----
fp = lambda m: [(p, m // p) for p in range(1, m + 1) if m % p == 0 and p * p <= m]
for b in range(1, 40):
    for c in range(1, 40):
        assert b * c - 6 * b - 6 * c + 36 == (b - 6) * (c - 6)
trick = lambda n: [(p + n, q + n) for p, q in fp(n * n)]
assert fp(36) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert trick(6) == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12)] == pairs(F(1, 6), 1)
assert fp(16) == [(1, 16), (2, 8), (4, 4)] and trick(4) == [(5, 20), (6, 12), (8, 8)] == pairs(F(1, 4), 1)
assert fp(9) == [(1, 9), (3, 3)] and trick(3) == [(4, 12), (6, 6)] == pairs(F(1, 3), 1)
assert pairs(F(1, 3), 6) == [(6, 6)] and pairs(F(3, 10), 5) == [(5, 10)]

# ---- traps ----
assert len([s for s in sols if s != (6, 6, 6)]) == 9                     # B
assert len([s for s in sols if s[0] <= 4]) == 5 + 3 == 8                 # A
loose = [(a, *p) for a in left for p in pairs(left[a], 1)]               # D: b <= c kept, a <= b dropped
assert len(loose) == 12 and set(loose) - set(sols) == {(5, 4, 20), (6, 4, 12)}
assert all(tuple(sorted(t)) in sols for t in loose)
tries = {a: [b for b in range(a, 100) if left[a] / 2 <= F(1, b) <= left[a]] for a in left}  # E
assert tries == {3: list(range(6, 13)), 4: list(range(4, 9)), 5: [5, 6], 6: [6]}
assert [len(v) for v in tries.values()] == [7, 5, 2, 1] and 7 + 5 + 2 + 1 == 15
rest = [(a, b, left[a] - F(1, b)) for a in tries for b in tries[a]]
assert [(a, b) for a, b, r in rest if r == 0] == [(3, 6), (4, 4)]
assert [(a, b) for a, b, r in rest if r and not unit(r)] == [(3, 11), (4, 7), (5, 6)]

# ---- variant: sum 2/3 ----
T = F(2, 3)
var = triples(T)
assert var == [(2, 7, 42), (2, 8, 24), (2, 9, 18), (2, 10, 15), (2, 12, 12), (3, 4, 12), (3, 6, 6), (4, 4, 6)] == brute(2, 3)
assert T / 3 == F(2, 9) and F(1, 5) < F(2, 9) <= F(1, 4) and 1 > T
assert T - F(1, 2) == F(1, 6) and T - F(1, 3) == F(1, 3) and T - F(1, 4) == F(5, 12)
assert F(1, 5) < F(5, 12) / 2 <= F(1, 4) and F(5, 12) - F(1, 4) == F(1, 6) and F(2, 5) < F(5, 12)
assert 5 + 2 + 1 == len(var) == 8

# ---- script shape ----
n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print(len(lines), 'lines; longest caption', max(len(n['captions'].get(l) or re.sub(r'<[^>]*> ?', '', l)) for l in lines))
print('all checks pass: answer 10 (C); variant 8')
