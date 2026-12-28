"""Brute-force check: 3 of the 14 vertices of a regular 14-gon; P(center strictly inside the triangle).

Question: amc_practice_amc10_counting_template:c5-041 (correct_index 0 = 5/26).
Run: python3 verify.py   (asserts everything the video says)
"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb, cos, pi, sin
from pathlib import Path


def gaps(n, s):
    return [(s[(i + 1) % 3] - s[i]) % n for i in range(3)]


def where(n, s):
    """Pure geometry (vertices in circle order): 'in', 'edge' or 'out'."""
    p = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in s]
    cr = [p[i][0] * p[(i + 1) % 3][1] - p[i][1] * p[(i + 1) % 3][0] for i in range(3)]
    if any(abs(c) < 1e-9 for c in cr):
        return 'edge'
    return 'in' if all(c > 0 for c in cr) else 'out'


def check(n):
    h = n // 2
    sets = list(combinations(range(n), 3))
    kinds = {k: [s for s in sets if where(n, s) == k] for k in ('in', 'edge', 'out')}
    for s in sets:
        g = gaps(n, s)
        assert sum(g) == n
        # gap rule: under half = fine, exactly half = on the side, over half = outside
        assert where(n, s) == ('in' if max(g) < h else 'edge' if max(g) == h else 'out')
        # each miss has ONE arc of half or more, so exactly one first vertex; a hit has none
        firsts = [a for a in s if all((v - a) % n <= h for v in s)]
        assert len(firsts) == sum(x >= h for x in g) == (0 if where(n, s) == 'in' else 1)
    hits, misses = len(kinds['in']), len(kinds['edge']) + len(kinds['out'])
    assert misses == n * comb(h, 2)
    return len(sets), misses, hits, len(kinds['edge'])


total, miss, hit, edge = check(14)
assert (total, miss, hit, edge) == (364, 294, 70, 84)
assert 14 * 13 * 12 // 6 == 364 and 7 * 6 // 2 == 21 and 14 * 21 == 294 and 364 - 294 == 70
choices = [F(5, 26), F(3, 13), F(1, 4), F(5, 13), F(11, 26)]
assert F(hit, total) == choices[0] and choices.count(F(hit, total)) == 1
assert (70 // 14, 364 // 14) == (5, 26) and 70 % 14 == 364 % 14 == 0

# Solution 2: vertex 0 fixed, first gap -> number of hits
by_first = {}
for a, b in combinations(range(1, 14), 2):
    if where(14, (0, a, b)) == 'in':
        by_first.setdefault(a, []).append((b - a, 14 - b))
assert {a: len(v) for a, v in by_first.items()} == {2: 1, 3: 2, 4: 3, 5: 4, 6: 5}
assert by_first[2] == [(6, 6)] and sorted(by_first[3]) == [(5, 6), (6, 5)]
assert comb(13, 2) == 13 * 12 // 2 == 78 and F(15, 78) == choices[0] and 78 // 3 == 26

# Traps
assert 7 * 12 == edge == 84 and 70 + 84 == 154 and F(154, 364) == choices[4]   # E: center on a side kept
assert F(84, 364) == choices[1]                                              # B: only the center-on-a-side ones
ordered = sum(where(14, (0, *sorted(p))) == 'in' for p in permutations(range(1, 14), 2))
assert ordered == 30 and F(ordered, 78) == choices[3]                        # D: hits in two orders, pairs in one
# C: three points anywhere on the circle. First point at 0, others uniform; P(hit) = 1/4.
# On an N-point even circle it is (N-4)/(4(N-1)): always under 1/4, and tends to 1/4.
for n in (6, 10, 14, 30, 60):
    t, _, g, _ = check(n)
    assert F(g, t) == F(n - 4, 4 * (n - 1)) < F(1, 4)
assert abs((10**9 - 4) / (4 * (10**9 - 1)) - 0.25) < 1e-8

# Variant: regular 10-gon
vt, vm, vh, _ = check(10)
assert (vt, vm, vh) == (120, 100, 20) and F(vh, vt) == F(1, 6)
assert 10 * 9 * 8 // 6 == 120 and comb(5, 2) == 10

# Example triangles in brief.md
assert where(14, (0, 5, 9)) == where(14, (1, 6, 10)) == 'in' and where(14, (0, 2, 5)) == 'out' and where(14, (0, 3, 7)) == 'edge'

# Script limits
sc = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
lines = [l for s in sc for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert not [l for l in lines if len(l) > 95], [l for l in lines if len(l) > 95]
print(f'all checks passed: 5/26 (70 of 364), variant 1/6 (20 of 120), {len(lines)} lines')
