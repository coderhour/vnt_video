"""Verify 2026-12-28-square-pairs-up-to-thirty (amc_practice_amc10_number_theory_template:c1-638)."""
import json
from itertools import combinations
from math import comb, isqrt
from pathlib import Path

def sq(n): return isqrt(n) ** 2 == n

def leftover(n):
    """n divided by the biggest square that divides it (square-free part)."""
    return n // max(k * k for k in range(1, isqrt(n) + 1) if n % (k * k) == 0)

def solve(N):
    good = [(a, b) for a, b in combinations(range(1, N + 1), 2) if sq(a * b)]
    groups = {}
    for n in range(1, N + 1):
        groups.setdefault(leftover(n), []).append(n)
    return good, groups

choices = [15, 16, 19, 24, 30]
good, groups = solve(30)
assert len(good) == 19 and choices.index(19) == 2  # C, the bank's correct_index

# Hook and asked
assert 6 * 24 == 144 == 12 * 12 and (6, 24) in good
assert 6 * 6 == 36 and (2, 8) in good and (8, 2) not in good

# Leftovers and the rule
assert 18 == 9 * 2 and leftover(18) == 2 and 12 == 4 * 3 and leftover(12) == 3 and leftover(16) == 1
assert 2 * 2 * 3 * 3 == 36
assert leftover(6) == leftover(24) == 6
for a in range(1, 201):
    assert all(leftover(a) % (p * p) for p in range(2, leftover(a) + 1))
    for b in range(1, 201):
        assert sq(a * b) == (leftover(a) == leftover(b))

# Solution 1
big = {k: v for k, v in groups.items() if len(v) > 1}
assert big == {1: [1, 4, 9, 16, 25], 2: [2, 8, 18], 3: [3, 12, 27], 5: [5, 20], 6: [6, 24], 7: [7, 28]}
alone = sorted(v[0] for v in groups.values() if len(v) == 1)
assert alone == [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30]
assert 5 * 4 == 20 and 20 // 2 == 10 == comb(5, 2) and comb(3, 2) == 3 and comb(2, 2) == 1
assert [comb(len(big[k]), 2) for k in (1, 2, 3, 5, 6, 7)] == [10, 3, 3, 1, 1, 1]
assert 10 + 3 + 3 + 1 + 1 + 1 == 19

# Solution 2: group k is k times 1, 4, 9, 16, ... up to 30; its second number is 4k
for k, v in groups.items():
    assert v == [k * s * s for s in range(1, 6) if k * s * s <= 30]
assert 3 * 16 == 48 > 30 and 4 * 7 == 28 <= 30 < 32 == 4 * 8
assert [k for k in range(1, 8) if leftover(k) == k] == [1, 2, 3, 5, 6, 7] and leftover(4) == 1

# Traps
assert 19 - comb(len(big[3]), 2) == 16                                 # B: leftover-three group missed (bank note)
assert 10 + (len(big) - 1) * 1 == 15                                   # A: one pair in each group after the first
assert [p for p in good if leftover(p[0]) == 2] == [(2, 8), (2, 18), (8, 18)]
assert [p for p in good if leftover(p[0]) == 3] == [(3, 12), (3, 27), (12, 27)]
assert 19 + len(big[1]) == 24 and len(big[1]) == 5                     # D: each perfect square also with itself
assert len([n for n in range(1, 31) if sq(n * n)]) == 30               # E: each number with itself only

# Variant: 1 to 40
vgood, vg = solve(40)
vbig = {k: v for k, v in vg.items() if len(v) > 1}
assert vbig == {1: [1, 4, 9, 16, 25, 36], 2: [2, 8, 18, 32], 3: [3, 12, 27], 5: [5, 20], 6: [6, 24],
                7: [7, 28], 10: [10, 40]}
assert 6 * 5 // 2 == 15 and 4 * 3 // 2 == 6
assert 15 + 6 + 3 + 3 + 1 == 28 == len(vgood) and 28 not in choices

# Script limits
n = json.loads((Path(__file__).parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 58
print('all checks pass: answer 19 (C), variant 28')
