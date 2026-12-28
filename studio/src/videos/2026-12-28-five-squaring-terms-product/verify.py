"""Checks for 2026-12-28-five-squaring-terms-product (amc_practice_amc10_mock_test_template:c4-054).
a1 = 5/2, a(n+1) = a(n)^2 - 2. Find a1 a2 a3 a4 a5.  Answer C = 2/3 (2^32 - 2^-32).
"""
import json
from fractions import Fraction as F
from math import prod
from pathlib import Path


def seq(a1, n):
    a = [a1]
    while len(a) < n:
        a.append(a[-1] ** 2 - 2)
    return a


def gap(b, p):
    """b^p - b^-p"""
    return F(b) ** p - F(b) ** -p


choices = [F(2, 3) * gap(2, 16), F(2, 5) * gap(2, 32), F(2, 3) * gap(2, 32), gap(2, 32), F(2, 3) * gap(2, 64)]
a = seq(F(5, 2), 6)
ans = prod(a[:5])  # brute force, exact
assert ans == choices[2] and choices.count(ans) == 1

# --- the terms
assert F(5, 2) ** 2 == F(25, 4) and F(25, 4) - F(8, 4) == F(17, 4) == a[1]
big = [2, 4, 16, 256, 65536]
assert a[:5] == [b + F(1, b) for b in big]
assert a[2:5] == [F(257, 16), F(65537, 256), F(4294967297, 65536)]
assert big == [2 ** p for p in (1, 2, 4, 8, 16)]
assert 2 * F(1, 2) == 1 and 4 + 1 + 1 + F(1, 4) == F(25, 4)  # the squaring box
for x in range(1, 50):
    assert (x + F(1, x)) ** 2 - 2 == x ** 2 + F(1, x ** 2)

# --- solution 1: the helper folds the chain
helper = 2 - F(1, 2)
assert helper == F(3, 2) and 1 / helper == F(2, 3)
folds, run = [], helper
for t in a[:5]:
    run *= t
    folds.append(run)
assert folds == [b - F(1, b) for b in (4, 16, 256, 65536, 2 ** 32)]
assert folds[-1] / helper == ans

# --- solution 2: sizes, measured against 2^31
assert 1 + 2 + 4 + 8 + 16 == 31 and prod(big) == 2 ** 31
unit = 2 ** 31
assert ans > unit > choices[1] > choices[0]
assert choices[0] / unit < F(1, 1000)
assert abs(choices[1] / unit - F(4, 5)) < F(1, 10 ** 9)
stretch = [t / b for t, b in zip(a, big)]
assert stretch[:3] == [F(5, 4), F(17, 16), F(257, 256)]
assert stretch[0] * stretch[1] == F(85, 64) and abs(F(85, 64) - F(4, 3)) < F(1, 100)
assert prod(stretch[2:]) < F(1005, 1000)  # "barely stretch it"
assert abs(ans / unit - F(4, 3)) < F(1, 10 ** 9)
assert abs(choices[3] / unit - 2) < F(1, 10 ** 9)
assert choices[4] / unit > 10 ** 9

# --- wrong choices
assert prod(a[:4]) == choices[0]              # A: four terms
assert folds[-1] / F(5, 2) == choices[1]      # B: divided by the first term
assert folds[-1] == choices[3]                # D: helper not divided out
assert prod(a[:6]) == choices[4]              # E: six terms
assert gap(2, 2) == F(15, 4) and F(2, 3) * F(15, 4) == F(5, 2)  # one-term check

# --- variant: start at 26/5, first four terms
v = seq(F(26, 5), 4)
h = 5 - F(1, 5)
assert v[0] == 5 + F(1, 5) and h == F(24, 5)
assert [h * prod(v[:k]) for k in range(1, 5)] == [gap(5, p) for p in (2, 4, 8, 16)]
assert prod(v) == F(5, 24) * gap(5, 16)

# --- script and meta limits
here = Path(__file__).resolve().parent
n = json.loads((here / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and len(set(lines)) == len(lines)
assert set(n['captions']) <= set(lines)
assert all(len(n['captions'].get(l, l)) <= 95 for l in lines)
print(f'all checks pass: answer C, variant 5/24 (5^16 - 5^-16), {len(lines)} lines')
