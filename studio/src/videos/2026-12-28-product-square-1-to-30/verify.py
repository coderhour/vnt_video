"""Verify 2026-12-28-product-square-1-to-30 (amc_practice_amc10_mixed_template:c1-342)."""
import json
from fractions import Fraction as F
from math import gcd, isqrt
from pathlib import Path

def sq(n): return isqrt(n) ** 2 == n

def leftover(n):
    """n divided by the biggest square that divides it (square-free part)."""
    return n // max(k * k for k in range(1, isqrt(n) + 1) if n % (k * k) == 0)

def solve(N):
    good = [(a, b) for a in range(1, N + 1) for b in range(1, N + 1) if sq(a * b)]
    groups = {}
    for n in range(1, N + 1):
        groups.setdefault(leftover(n), []).append(n)
    assert sum(len(g) ** 2 for g in groups.values()) == len(good)
    return good, groups

# Answer: D = 17/225
choices = [F(1, 30), F(2, 45), F(7, 150), F(17, 225), F(1, 12)]
good, groups = solve(30)
assert 30 * 30 == 900 and len(good) == 68
assert F(68, 900) == F(17, 225) and (68 // 4, 900 // 4) == (17, 225) and gcd(17, 225) == 1
assert [i for i, c in enumerate(choices) if c == F(len(good), 900)] == [3]

# Hook and question scenes
assert not sq(6) and not sq(24) and 6 * 24 == 144 == 12 * 12 and 6 * 6 == 36

# Solution 1: leftovers
assert 18 == 9 * 2 and leftover(18) == 2 and 12 == 4 * 3 and leftover(12) == 3 and leftover(16) == 1
assert 24 == 4 * 6 and leftover(24) == leftover(6) == 6
for a in range(1, 201):
    assert all(leftover(a) % (p * p) for p in range(2, a + 1))
    for b in range(1, 201):
        assert sq(a * b) == (leftover(a) == leftover(b))
big = {k: g for k, g in groups.items() if len(g) > 1}
assert big == {1: [1, 4, 9, 16, 25], 2: [2, 8, 18], 3: [3, 12, 27], 5: [5, 20], 6: [6, 24], 7: [7, 28]}
loners = sorted(g[0] for g in groups.values() if len(g) == 1)
assert loners == [10, 11, 13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30] and len(loners) == 13
assert sum(map(len, big.values())) == 17 and 17 + 13 == 30
assert (5 * 5, 2 * 3 * 3, 3 * 2 * 2) == (25, 18, 12) and 25 + 18 + 12 + 13 == 68

# Solution 2: same number, then scaled-up pairs of squares with no shared factor
same = [p for p in good if p[0] == p[1]]
diff = [p for p in good if p[0] < p[1]]
assert len(same) == 30 and len(diff) == 19 and 2 * 19 == 38 and 30 + 38 == 68
base = {}
for a, b in diff:
    g = gcd(a, b)
    assert sq(a // g) and sq(b // g)
    base.setdefault((a // g, b // g), []).append((a, b))
assert base[1, 4] == [(1, 4), (2, 8), (3, 12), (4, 16), (5, 20), (6, 24), (7, 28)]
assert base[1, 9] == [(1, 9), (2, 18), (3, 27)] and base[4, 9] == [(4, 9), (8, 18), (12, 27)]
assert base[1, 16] == [(1, 16)] and base[9, 16] == [(9, 16)]
assert [k for k in sorted(base) if k[1] == 25] == [(1, 25), (4, 25), (9, 25), (16, 25)]
assert all(len(base[k]) == 1 for k in base if k[1] == 25) and len(base) == 9
assert 7 + 3 + 3 + 2 + 4 == 19

# Traps, all over 900
assert [c * 900 for c in choices] == [30, 40, 42, 68, 75]
assert len([p for p in diff if sq(p[0])]) == 10 and 30 + 10 == 40         # B
assert 2 * (3 * 3 - 3) == 12 and 30 + 12 == 42                            # C
assert 75 - 68 == 7                                                       # E

# Variant: two 12-sided dice
vgood, vgroups = solve(12)
assert 12 * 12 == 144 and len(vgood) == 22 == 9 + 4 + 4 + 5
assert {k: g for k, g in vgroups.items() if len(g) > 1} == {1: [1, 4, 9], 2: [2, 8], 3: [3, 12]}
assert sorted(g[0] for g in vgroups.values() if len(g) == 1) == [5, 6, 7, 10, 11]
assert F(22, 144) == F(11, 72) and F(11, 72) not in choices + [F(11, 190), F(1, 21)]

# Script size limits
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 58 and len(n['title']) <= 60
print('all checks pass: answer 17/225 (D), variant 11/72')
