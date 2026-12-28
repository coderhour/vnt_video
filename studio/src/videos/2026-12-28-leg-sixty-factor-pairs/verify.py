#!/usr/bin/env python3
"""Verify amc_practice_amc10_mixed_template:c4-061 (right triangles with a LEG of 60), its traps and the variant (leg 28)."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent


def by_leg(n):
    """Brute force: every (b, c) with n^2 + b^2 = c^2. c - b >= 1 forces b < n^2 / 2."""
    return [(b, isqrt(n * n + b * b)) for b in range(1, n * n // 2 + 1) if isqrt(n * n + b * b) ** 2 == n * n + b * b]


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


def pairs(m):
    return [(u, m // u) for u in divisors(m) if u < m // u]


# ---- main question ----
T = by_leg(60)
choices = [12, 13, 14, 22, 27]
assert len(T) == 13 == choices[1]  # correct_index 1
assert 60**2 == 3600 and 3600 // 4 == 900
P = pairs(900)
assert P == [(1, 900), (2, 450), (3, 300), (4, 225), (5, 180), (6, 150), (9, 100), (10, 90),
             (12, 75), (15, 60), (18, 50), (20, 45), (25, 36)]
assert sorted((v - u, u + v) for u, v in P) == T  # c = u + v, b = v - u, all different
assert (899, 901) in T and (11, 61) in T  # hook triangle; pair (25, 36)
assert all((c - b) % 2 == 0 and (c + b) % 2 == 0 for b, c in T)
assert 9 * 400 == 3600 and (9 + 400) / 2 == 204.5  # parity example

# Solution 2
assert 900 == 2**2 * 3**2 * 5**2 and len(divisors(900)) == 3 * 3 * 3 == 27
assert 30 * 30 == 900 and 27 - 1 == 26 and 26 // 2 == 13

# Traps
assert 13 + 1 == choices[2] and 30 - 30 == 0  # C: 30 x 30 kept
assert [(a, b) for a in range(1, 60) for b in range(a, 60) if a * a + b * b == 3600] == [(36, 48)]  # C: 60 as hypotenuse
assert 3600 == 2**4 * 3**2 * 5**2 and len(divisors(3600)) == 5 * 3 * 3 == 45 and 60 * 60 == 3600
Q = pairs(3600)
assert len(Q) == 44 // 2 == choices[3]  # D: no even rule
mixed = [p for p in Q if (p[0] + p[1]) % 2]
assert len(mixed) == 9 and (9, 400) in mixed and 22 - 9 == 13
assert not [p for p in Q if p[0] % 2 and p[1] % 2]
assert len(divisors(900)) == choices[4]  # E: divisors, not pairs
assert len(P) - 1 == choices[0]  # A: one pair missed

# ---- variant: leg 28 ----
V = by_leg(28)
assert 28**2 == 784 and 784 // 4 == 196 and 14 * 14 == 196
assert pairs(196) == [(1, 196), (2, 98), (4, 49), (7, 28)]
assert sorted((v - u, u + v) for u, v in pairs(196)) == V == [(21, 35), (45, 53), (96, 100), (195, 197)]
assert len(V) == 4

# ---- script shape ----
N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95 and len(N['title']) <= 60
assert next(s for s in N['scenes'] if s['id'] == 'answer')['lines'][1:] == ["Thirteen triangles!", "The answer is choice B."]

print(f'all checks pass: answer 13 (choice B), variant 4, {len(lines)} lines')
