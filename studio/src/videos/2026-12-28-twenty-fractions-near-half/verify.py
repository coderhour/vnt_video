"""Verify amc_practice_amc10_algebra_template:c2-024 and every number in the narration.

Sum_{k=1}^{20} k / (k^4 + k^2 + 1) = 210/421 (choice C, correct_index 2).
"""
from fractions import Fraction as F
import json
from pathlib import Path

term = lambda k, m=1: F(m * k, k**4 + k**2 + 1)
A = lambda k: k * k - k + 1   # small factor
B = lambda k: k * k + k + 1   # big factor
tri = lambda n: n * (n + 1) // 2
half = F(1, 2)

# --- brute force the question
S = sum(term(k) for k in range(1, 21))
choices = [F(20, 41), F(419, 840), F(210, 421), F(1, 2), F(211, 421)]
assert S == F(210, 421) and choices.index(S) == 2 and len(set(choices)) == 5
assert all(abs(c - half) < F(1, 80) for c in choices)   # "all five sit close to one half"
assert term(1) == F(1, 3) and 20**4 + 20**2 + 1 == 160401 == 381 * 421

# --- Solution 1: running totals by hand
assert 16 + 4 + 1 == 21 and term(2) == F(2, 21)
assert F(1, 3) == F(7, 21) and F(7 + 2, 21) == F(3, 7)
assert 81 + 9 + 1 == 91 and term(3) == F(3, 91)
assert F(3, 7) == F(39, 91) and F(39 + 3, 91) == F(6, 13)
assert 256 + 16 + 1 == 273 and term(4) == F(4, 273)
assert F(6, 13) == F(126, 273) and F(126 + 4, 273) == F(10, 21)
assert [tri(n) for n in (1, 2, 3, 4)] == [1, 3, 6, 10]
for n in range(1, 60):   # total after n terms = T / (2T + 1)
    assert sum(term(k) for k in range(1, n + 1)) == F(tri(n), 2 * tri(n) + 1) == half * (1 - F(1, B(n)))
assert tri(20) == 210 == 10 * 21 and 2 * 210 + 1 == 421

# --- Solution 2: factoring (degree 4, so agreement at 101 points proves the identity)
for k in range(-50, 51):
    assert (k*k + 1)**2 == k**4 + 2*k*k + 1
    assert (k*k + 1)**2 - k*k == k**4 + k*k + 1 == A(k) * B(k)
    assert B(k) - A(k) == 2 * k and B(k) == A(k + 1)
    assert term(k) == half * (F(1, A(k)) - F(1, B(k)))
assert (A(2), B(2)) == (3, 7) and 3 * 7 == 21
assert half * (1 - F(1, 3)) == F(1, 3) and half * (F(1, 3) - F(1, 7)) == F(2, 21)
assert [(A(k), B(k)) for k in (1, 2, 3, 19, 20)] == [(1, 3), (3, 7), (7, 13), (343, 381), (381, 421)]
assert 400 + 20 + 1 == 421 and 1 - F(1, 421) == F(420, 421) and F(420, 421) / 2 == S

# --- traps
assert 20**2 + 20 == 420 and half * (1 - F(1, 420)) == choices[1]        # B: forgets the plus one
assert 0 < half - half * (1 - F(1, B(10**6))) < F(1, 10**12)             # D: never-ending sum
assert half * (1 + F(1, 421)) == choices[4]                              # E: adds the last piece
assert F(20, 2 * 20 + 1) == choices[0]                                   # A: 20 as the top, not 1 + ... + 20

# --- variant: sum_{k=1}^{10} 2k / (k^4 + k^2 + 1) = 110/111
assert 100 + 10 + 1 == B(10) == 111
assert sum(term(k, 2) for k in range(1, 11)) == 1 - F(1, 111) == F(110, 111)
assert all(term(k, 2) == F(1, A(k)) - F(1, B(k)) for k in range(1, 11))

# --- script shape
d = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(d['captions']) <= set(lines)
assert all(len(d['captions'].get(l, l)) <= 95 for l in lines)
print(f'all checks pass: answer 210/421 (C), variant 110/111, {len(lines)} lines')
