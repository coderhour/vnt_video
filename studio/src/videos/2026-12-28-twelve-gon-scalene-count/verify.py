"""Verify amc_practice_amc10_mock_test_template:c1-811: scalene triangles on a regular 12-gon (168); variant 10-gon (80)."""
from itertools import combinations, permutations
from math import cos, sin, pi, isclose
from collections import Counter


def d2(n, i, j):
    return (cos(2*pi*i/n) - cos(2*pi*j/n))**2 + (sin(2*pi*i/n) - sin(2*pi*j/n))**2


def eq(a, b):
    return isclose(a, b, abs_tol=1e-9)


def classify(n):
    """Real coordinates: all triangles, isosceles (incl. equilateral), equilateral, scalene."""
    T = list(combinations(range(n), 3))
    iso, equi = [], []
    for a, b, c in T:
        x, y, z = d2(n, a, b), d2(n, b, c), d2(n, a, c)
        if eq(x, y) or eq(y, z) or eq(x, z):
            iso.append((a, b, c))
        if eq(x, y) and eq(y, z):
            equi.append((a, b, c))
    return T, iso, equi, [t for t in T if t not in iso]


def tops(n, t):
    """Which corners of triangle t can be the top (two equal sides meet there)."""
    return [v for v in t if eq(*[d2(n, v, u) for u in t if u != v])]


def pairs_at_top(n, v=0):
    """All pairs of other corners at the same distance from v."""
    return [p for p in combinations([u for u in range(n) if u != v], 2) if eq(d2(n, v, p[0]), d2(n, v, p[1]))]


def gaps(n, t):
    a, b, c = sorted(t)
    return tuple(sorted((b - a, c - b, n - c + a)))


def check_top_method(n, npairs, lonely):
    """Every top has exactly the mirror pairs (k, -k); `lonely` = the corner straight across."""
    for v in range(n):
        assert len(pairs_at_top(n, v)) == npairs
    P = pairs_at_top(n)
    assert {frozenset(p) for p in P} == {frozenset((k, n - k)) for k in range(1, npairs + 1)}  # k steps each way
    assert set(range(1, n)) - {u for p in P for u in p} == {lonely}


CHOICES = [160, 164, 168, 172, 180]
CORRECT_INDEX = 2

# ---- main: regular 12-gon
T, iso, equi, sca = classify(12)
assert len(sca) == 168 == CHOICES[CORRECT_INDEX]
# solution 1: all triangles
assert 12 * 11 * 10 == 1320 == len(list(permutations(range(12), 3)))
assert len(list(permutations(range(3)))) == 6 and 1320 // 6 == 220 == len(T)
# eleven others, corner 6 alone, ten others = five pairs (1..5 steps each way)
check_top_method(12, 5, 6)
assert sum(len(pairs_at_top(12, v)) for v in range(12)) == 60 == 12 * 5
assert all(len(tops(12, t)) == (3 if t in equi else 1) for t in iso)   # one top, or three
# four steps each; slides 1..3 are new, the fourth repeats the first
slides = [frozenset((s, (s + 4) % 12, (s + 8) % 12)) for s in range(5)]
assert len(set(slides[:4])) == 4 and slides[4] == slides[0]
assert set(slides) == {frozenset(t) for t in equi} and len(equi) == 4
assert 4 * (3 - 1) == 8 and 60 - 8 == 52 == len(iso) and 220 - 52 == 168

# solution 2: three different gaps
for t in T:
    assert sum(gaps(12, t)) == 12 and (len(set(gaps(12, t))) == 3) == (t in sca)
SHAPES = [(1, 2, 9), (1, 3, 8), (1, 4, 7), (1, 5, 6), (2, 3, 7), (2, 4, 6), (3, 4, 5)]   # as listed by the voice
assert Counter(gaps(12, t) for t in sca) == {s: 24 for s in SHAPES} and len(SHAPES) == 7
for a, b, c in SHAPES:
    spin = {frozenset((s, (s + a) % 12, (s + a + b) % 12)) for s in range(12)}
    flip = {frozenset((s, (s + b) % 12, (s + a + b) % 12)) for s in range(12)}
    assert len(spin) == len(flip) == 12 and not spin & flip            # twelve spots, twelve more for the mirror image
assert 4 + 5 + 6 == 15 > 12                                           # no shape with smallest gap four
assert 7 * 24 == 168

# ---- traps
assert 220 - 60 == 160                                    # A: no fixing
assert 60 - len(equi) == 56 and 220 - 56 == 164           # B: one extra count removed, not two
two_equal = [t for t in iso if t not in equi]
assert len(two_equal) == 48 and 220 - 48 == 172 == 168 + 4   # D: equilateral ones left in
missed = [t for t in iso if gaps(12, t) == (2, 5, 5)]
assert len(missed) == 12 and 220 - (52 - 12) == 180 == 168 + 12   # E: one isosceles shape missed
assert {160, 164, 172, 180} | {168} == set(CHOICES)

# ---- variant: regular 10-gon
T10, iso10, equi10, sca10 = classify(10)
assert 10 * 9 * 8 == 720 and 720 // 6 == 120 == len(T10)
check_top_method(10, 4, 5)                                # nine left: four pairs, one alone
assert equi10 == [] and 10 % 3 != 0                       # nothing to fix
assert 10 * 4 == 40 == len(iso10) and 120 - 40 == 80 == len(sca10)

# ---- figures: intro corners and thumb triangle (0, 4, 9) are scalene, gaps 4, 5, 3
assert (0, 4, 9) in sca and gaps(12, (0, 4, 9)) == (3, 4, 5)
assert gaps(12, (0, 1, 3)) == (1, 2, 9) and gaps(12, (0, 2, 3)) == (1, 2, 9)   # sol2 shape and its mirror image
print("main", len(sca), "variant", len(sca10), "- all checks pass")
