"""Checks for 2026-12-28-thousand-over-n-rounded-down (amc_practice_amc10_number_theory_template:c4-120)."""
import json
import math
import re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = 1000
fl = lambda n: N // n
distinct = {fl(n) for n in range(1, N + 1)}
choices = [31, 32, 61, 62, 63]
assert len(distinct) == 62 and choices.index(62) == 3  # bank correct_index 3 (D)

# hook: n up to 31 vs all bigger n is a tie
small = {fl(n) for n in range(1, 32)}
big = {fl(n) for n in range(32, N + 1)}
assert len(small) == len(big) == 31 and not small & big
assert min(small) == 32 and big == set(range(1, 32))

# sol1-list
assert [fl(n) for n in (1, 2, 3)] == [1000, 500, 333]
assert [n for n in range(1, N + 1) if fl(n) == 1] == list(range(501, 1001)) and 1000 - 501 + 1 == 500
assert 31 ** 2 == 961 < N < 32 ** 2 == 1024

# sol1-drop
for n in range(1, N):
    assert F(N, n) - F(N, n + 1) == F(N, n * (n + 1))
assert F(N, 1 * 2) == 500 == fl(1) - fl(2)

# sol1-small / sol1-big
assert 31 * 32 == 992 and F(N, 992) > 1
assert all(F(N, n * (n + 1)) > 1 and fl(n) > fl(n + 1) for n in range(1, 32))
assert fl(31) == 32
assert 32 * 33 == 1056 > N
assert all(F(N, n * (n + 1)) < 1 and fl(n) - fl(n + 1) in (0, 1) for n in range(32, N))
assert fl(32) == 31 and fl(N) == 1
assert [fl(n) for n in (44, 45, 46)] == [22, 22, 21]  # zoom inset in the brief

# sol2: value v <-> N/(v+1) < n <= N/v
ns = lambda v: [n for n in range(1, N + 1) if fl(n) == v]
assert ns(10) == list(range(91, 101)) == [n for n in range(1, N + 1) if F(N, 11) < n <= F(N, 10)]
for v in range(1, N + 1):
    assert F(N, v) - F(N, v + 1) == F(N, v * (v + 1))
    if v <= 31:
        assert F(N, v * (v + 1)) > 1 and ns(v)
    else:
        assert F(N, v * (v + 1)) < 1 and len(ns(v)) <= 1 and all(n <= 31 for n in ns(v))
assert all(fl(n) >= 32 for n in range(1, 32))

# traps
assert len(small) == 31 and len(big) == 31  # A: one group
assert len({fl(n) for n in range(1, 33)}) == 32  # B: stops after n = 32
assert 31 + 31 - 1 == 61  # C: takes one away for a shared value that isn't there
assert len({fl(n) for n in range(1, 33)}) + len(big) == 63 and ns(31) == [32]  # E: value 31 in both groups

# variant: 500 -> 43 (not the parent's variant 1000 / question 2026)
M = 500
g = lambda n: M // n
assert len({g(n) for n in range(1, M + 1)}) == 43 == 22 + 21
assert 22 ** 2 == 484 < M < 23 ** 2
assert 21 * 22 == 462 < M < 22 * 23 == 506
assert all(F(M, n * (n + 1)) > 1 for n in range(1, 22))
assert all(F(M, n * (n + 1)) < 1 for n in range(22, M))
assert len({g(n) for n in range(1, 23)}) == 22 and g(22) == 22 and g(23) == 21
assert {g(n) for n in range(23, M + 1)} == set(range(1, 22))

# recap rule: n below the root -> all new values; from the root on -> steps of 0 or 1 down to 1
for K in range(1, 1500):
    s = math.isqrt(K)
    assert len({K // n for n in range(1, s + 1)}) == s
    assert all(K // n - K // (n + 1) in (0, 1) for n in range(s + 1, K)) and K // K == 1

# script: size, and no leftovers from the parent (2026, k, 44, 45, 88, 89, 90)
scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
text = ' '.join(l for s in scenes for l in s['lines'])
assert sum(len(s['lines']) for s in scenes) <= 58
assert not re.search(r"two thousand|\bk\b|forty-(four|five|six)|eighty-(eight|nine)|\bninety[.,!]", text)
print('all checks pass: 62 (D); variant 500 -> 43')
