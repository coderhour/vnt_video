"""Verify amc_practice_amc8_mock_test_template:c2-402: isosceles triangles on a regular 12-gon (52); variant 15-gon (95)."""
from itertools import combinations, permutations
from math import cos, sin, pi, isclose
from collections import Counter


def d2(n, i, j):
    return (cos(2*pi*i/n) - cos(2*pi*j/n))**2 + (sin(2*pi*i/n) - sin(2*pi*j/n))**2


def eq(a, b):
    return isclose(a, b, abs_tol=1e-9)


def classify(n):
    """Real coordinates: all triangles, isosceles (incl. equilateral), equilateral."""
    T = list(combinations(range(n), 3))
    iso, equi = [], []
    for a, b, c in T:
        x, y, z = d2(n, a, b), d2(n, b, c), d2(n, a, c)
        if eq(x, y) or eq(y, z) or eq(x, z):
            iso.append((a, b, c))
        if eq(x, y) and eq(y, z):
            equi.append((a, b, c))
    return T, iso, equi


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
    """Every top has exactly the mirror pairs (k, -k); `lonely` = the corner straight across, or None."""
    for v in range(n):
        assert len(pairs_at_top(n, v)) == npairs
    P = pairs_at_top(n)
    assert {frozenset(p) for p in P} == {frozenset((k, n - k)) for k in range(1, npairs + 1)}  # k steps each way
    left = set(range(1, n)) - {u for p in P for u in p}
    assert left == (set() if lonely is None else {lonely})


CHOICES = [48, 52, 56, 60, 64]
CORRECT_INDEX = 1

# ---- main: regular 12-gon
T, iso, equi = classify(12)
assert len(iso) == 52 == CHOICES[CORRECT_INDEX]
# solution 1: eleven others, corner 6 alone, ten others = five pairs (1..5 steps each way)
check_top_method(12, 5, 6)
top_count = sum(len(pairs_at_top(12, v)) for v in range(12))
assert top_count == 60 == 12 * 5
assert all(len(tops(12, t)) == (3 if t in equi else 1) for t in iso)   # one top, or three
# three equal jumps add up to 12, so four steps each (no other equilateral shape); slides 1..3 are new, the fourth repeats the first
slides = [frozenset((s, (s + 4) % 12, (s + 8) % 12)) for s in range(5)]
assert (0 + 3 * 4) % 12 == 0 and len(set(slides[:4])) == 4 and slides[4] == slides[0]
assert set(slides) == {frozenset(t) for t in equi} and len(equi) == 4
assert {gaps(12, t) for t in equi} == {(4, 4, 4)}
assert 4 * (3 - 1) == 8 and 60 - 8 == 52
# solution 2: gaps
for t in T:
    assert sum(gaps(12, t)) == 12 and (len(set(gaps(12, t))) < 3) == (t in iso)
shapes = Counter(gaps(12, t) for t in iso)
assert shapes == {(1, 1, 10): 12, (2, 2, 8): 12, (3, 3, 6): 12, (4, 4, 4): 4, (2, 5, 5): 12}
assert 12 - 6 - 6 == 0 and 4 * 12 == 48 and 48 + 4 == 52

# ---- traps
counts = [len(tops(12, t)) for t in iso]
assert sum(counts) == 60                                  # D: top-corner count, no fixing
assert 60 - len(equi) == 56                               # C: equilateral taken away once
assert len(iso) - len(equi) == 48 == 60 - 3 * len(equi) == 60 - 12   # A: all three counts taken out
assert 60 + len(equi) == 64 == 48 + 4 * len(equi)         # E: each equilateral counted four times
assert {48, 56, 60, 64} | {52} == set(CHOICES)

# ---- variant: regular 15-gon
T15, iso15, equi15 = classify(15)
check_top_method(15, 7, None)                             # fourteen others, nobody straight across, seven pairs
assert 15 * 7 == 105 == sum(len(tops(15, t)) for t in iso15)
assert {frozenset(t) for t in equi15} == {frozenset((s, s + 5, s + 10)) for s in range(5)}
assert {gaps(15, t) for t in equi15} == {(5, 5, 5)}
assert len(equi15) == 5 and 5 * 2 == 10 and 105 - 10 == 95 == len(iso15)

# ---- thumb triangle (corners 0, 2, 10) is isosceles, not equilateral
assert (0, 2, 10) in iso and (0, 2, 10) not in equi
assert (0, 4, 9) in T and (0, 4, 9) not in iso            # intro corners: three different sides
print("main", len(iso), "variant", len(iso15), "- all checks pass")
