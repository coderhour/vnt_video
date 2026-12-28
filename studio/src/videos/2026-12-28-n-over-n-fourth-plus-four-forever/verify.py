"""Verify amc_practice_amc10_mock_test_template:c4-124 and every number in narration.json.

Sum_{n>=1} n / (n^4 + 4) = 3/8 (choice B, correct_index 1). Variant: Sum_{n>=2} 8n / (n^4 + 4) = 7/5.
"""
import json
import re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
A = lambda n: n * n - 2 * n + 2   # small factor
B = lambda n: n * n + 2 * n + 2   # big factor
term = lambda n, top=1: F(top * n, n**4 + 4)

# --- brute force: the running total closes in on 3/8 only
choices = [F(1, 4), F(3, 8), F(1, 2), F(3, 4), F(3, 2)]
total = sum(n / (n**4 + 4) for n in range(1, 20001))
near = [c for c in choices if abs(total - float(c)) < 1e-8]
assert near == [F(3, 8)] and choices.index(near[0]) == 1

# --- exact running totals, so the limit is a proof and not a guess
s = F(0)
for n in range(1, 300):
    s += term(n)
    assert s == F(1, 4) * (1 + F(1, 2) - F(1, n * n + 1) - F(1, (n + 1)**2 + 1)) < F(3, 8)

# --- question line
assert [(n, n**4 + 4) for n in (1, 2, 3)] == [(1, 5), (2, 20), (3, 85)]

# --- Solution 1: pairs, gaps, split
assert [(A(n), B(n), B(n) - A(n)) for n in (1, 2, 3, 4)] == [(1, 5, 4), (2, 10, 8), (5, 17, 12), (10, 26, 16)]
assert 4**4 == 256 and 256 + 4 == 260 == 10 * 26
assert term(1) == F(1, 4) * (1 - F(1, 5))
assert term(2) == F(1, 4) * (F(1, 2) - F(1, 10))
assert term(3) == F(1, 4) * (F(1, 5) - F(1, 17))
assert 1 + F(1, 2) == F(3, 2) and F(3, 2) / 4 == F(3, 8)

# --- Solution 2: identities (degree <= 4, so 5+ points prove each one)
for n in range(-20, 200):
    assert n**4 + 4 * n**2 + 4 == (n**2 + 2)**2
    assert n**4 + 4 == (n**2 + 2)**2 - (2 * n)**2 == A(n) * B(n)
    assert B(n) - A(n) == 4 * n
    assert A(n) == (n - 1)**2 + 1 and B(n) == (n + 1)**2 + 1 == A(n + 2)
    assert term(n) == F(1, 4) * (F(1, A(n)) - F(1, B(n)))
assert (A(2), B(2)) == (2, 10) and 2 * 10 == 20 == 2**4 + 4
# ten terms: four pieces survive
plus, minus = {A(n) for n in range(1, 11)}, {B(n) for n in range(1, 11)}
assert plus - minus == {1, 2} and minus - plus == {101, 122}

# --- wrong choices
assert F(1, 4) * 1 == choices[0]                  # A: only the first leftover
assert F(1, 2) * 1 == choices[2]                  # C: half in front and only the first leftover
assert F(1, 2) * F(3, 2) == choices[3]            # D: half in front
assert 1 * F(3, 2) == choices[4]                  # E: no quarter

# --- variant: 8n on top, start at n = 2
v = F(0)
for n in range(2, 300):
    v += term(n, 8)
    assert v == 2 * (F(1, 2) + F(1, 5) - F(1, n * n + 1) - F(1, (n + 1)**2 + 1))
assert (A(2), B(2), A(3), B(3)) == (2, 10, 5, 17)
assert F(1, 2) + F(1, 5) == F(7, 10) and 2 * F(7, 10) == F(7, 5)
assert abs(sum(8 * n / (n**4 + 4) for n in range(2, 20001)) - 7 / 5) < 1e-7

# --- the running-total sketch before the pause is off-scale (STEP_W in Composition.tsx): it must not read as 3/8
steps = json.loads(re.search(r'STEP_W = (\[.*?\]);', (HERE / 'Composition.tsx').read_text()).group(1))
reads = F(sum(steps) + 45, steps[0]) / 5
assert min(choices, key=lambda c: abs(c - reads)) != F(3, 8)

# --- the script itself
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for sc in d['scenes'] for l in sc['lines']]
assert len(lines) <= 58 and set(d['captions']) <= set(lines)
assert all(len(d['captions'].get(l, l)) <= 95 for l in lines), [l for l in lines if len(d['captions'].get(l, l)) > 95]
print(f'all checks pass: answer 3/8 (B), variant 7/5, {len(lines)} lines')
