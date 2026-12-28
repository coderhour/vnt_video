"""Verify 2026-12-28-decagon-four-corners-parallel (amc_practice_amc10_geometry_template:c5-093).

Q: 4 of the 10 corners of a regular decagon; how many of the 210 quadrilaterals have at least one pair of
parallel sides?  Answer 70 (choice C, index 2).  Variant: regular nine-gon.  Answer 54.
"""
import json
from itertools import combinations, product
from math import comb, cos, isclose, pi, sin
from pathlib import Path


def pts(n):
    return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]


def parallel(P, a, b, c, d):
    ux, uy = P[b][0] - P[a][0], P[b][1] - P[a][1]
    vx, vy = P[d][0] - P[c][0], P[d][1] - P[c][1]
    return abs(ux * vy - uy * vx) < 1e-9


def brute(n):
    """(at least one parallel pair, two parallel pairs), testing both pairs of opposite sides."""
    P, one, two = pts(n), 0, 0
    for a, b, c, d in combinations(range(n), 4):
        p, q = parallel(P, a, b, c, d), parallel(P, b, c, d, a)
        assert p == (c - b == n - (d - a))  # sol2 rule: AB || CD <=> gap 2 == gap 4
        assert q == (b - a == d - c)
        one += p or q
        two += p and q
        if p and q:  # rectangle: both diagonals are diameters
            assert n % 2 == 0 and c - a == d - b == n // 2
    return one, two


def families(n):
    """Chords grouped by geometric direction."""
    P, fams = pts(n), []
    for ch in combinations(range(n), 2):
        for f in fams:
            if parallel(P, *ch, *f[0]):
                f.append(ch)
                break
        else:
            fams.append([ch])
    for f in fams:  # no shared ends, and one shared mirror line (i + j fixed mod n)
        assert len({v for ch in f for v in ch}) == 2 * len(f)
        assert len({sum(ch) % n for ch in f}) == 1
    return fams


# ---- decagon ----
assert comb(10, 4) == 210
assert brute(10) == (70, 10)
fam = families(10)
assert len(fam) == 10 and sorted(map(len, fam)) == [4] * 5 + [5] * 5
for f in fam:  # even i + j: mirror through two corners (4 chords); odd: through two side midpoints (5)
    assert len(f) == (4 if sum(f[0]) % 2 == 0 else 5)
assert 10 * 9 // 2 == comb(10, 2) == 45 == 5 * 4 + 5 * 5
assert 5 * 4 // 2 == 10 and 4 * 3 // 2 == 6
assert 5 * 10 + 5 * 6 == 50 + 30 == 80
assert comb(5, 2) == 10 and 80 - 10 == 70

# Solution 2: gaps
G = [g for g in product(range(1, 10), repeat=4) if sum(g) == 10]
s24 = [g for g in G if g[1] == g[3]]
assert [sum(g[1] == k for g in s24) for k in (1, 2, 3, 4)] == [7, 5, 3, 1] and len(s24) == 16
assert sum(g[0] == g[2] for g in G) == 16
both = [g for g in s24 if g[0] == g[2]]
assert both == [(1, 4, 1, 4), (2, 3, 2, 3), (3, 2, 3, 2), (4, 1, 4, 1)]
assert 16 + 16 - 4 == 28 and 10 * 28 == 280 and 280 // 4 == 70

# choices and trap stories
choices, correct_index = [50, 60, 70, 80, 100], 2
assert choices[correct_index] == 70
assert 5 * comb(5, 2) == 50        # A: only the five families with five chords
assert 80 - 2 * 10 == 60 == 70 - 10  # B: rectangles taken away twice, so none is counted
assert 5 * 10 + 5 * 6 == 80        # D: double count forgotten
assert 10 * comb(5, 2) == 100      # E: five chords in all ten families (double count still in)

# ---- variant: nine-gon ----
assert brute(9) == (54, 0)
vf = families(9)
assert len(vf) == 9 and all(len(f) == 4 for f in vf)
assert 9 * 6 == 54 and 54 not in choices

# ---- figure examples used in brief.md (corner k at 36k degrees clockwise from the top) ----
P = pts(10)
par = lambda a, b, c, d: (parallel(P, a, b, c, d), parallel(P, b, c, d, a))
assert par(9, 1, 3, 7) == (True, False)   # T, gaps 2, 2, 4, 2
assert par(9, 2, 5, 6) == (True, False)   # pair in the family of five
assert par(0, 2, 5, 7) == (True, True)    # R
for n, k, xy in [(10, 1, (674, 193)), (10, 2, (793.8, 358)), (9, 1, (692.1, 207.2)), (9, 2, (805, 402.7)),
                 (9, 3, (765.8, 625)), (9, 4, (592.9, 770.1))]:
    t = 2 * pi * k / n
    assert isclose(480 + 330 * sin(t), xy[0], abs_tol=0.1) and isclose(460 - 330 * cos(t), xy[1], abs_tol=0.1)

# ---- script guard ----
N = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(N['captions']) <= set(lines)
text = ' '.join(lines).lower()
for left in ('twelve', 'sixty-six', 'hundred thirty-five', 'hundred fifty', 'fifteen', 'trapezoid', 'ten-gon'):
    assert left not in text, left
print('all checks passed: decagon 70 (C), nine-gon 54;', len(lines), 'lines')
