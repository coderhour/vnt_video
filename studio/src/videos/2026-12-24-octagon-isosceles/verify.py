"""Verify amc_practice_amc8_mock_test_template:c2-391: isosceles triangles on a regular octagon (24); variant hexagon (8)."""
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


CHOICES = [8, 16, 24, 32, 56]
CORRECT_INDEX = 2

# ---- main: regular octagon
T, iso, equi = classify(8)
assert len(iso) == 24 == CHOICES[CORRECT_INDEX]
# solution 1: seven others, corner 4 alone, six others = three pairs (1..3 steps each way)
check_top_method(8, 3, 4)
assert sum(len(pairs_at_top(8, v)) for v in range(8)) == 24 == 8 * 3
assert equi == [] and all(len(tops(8, t)) == 1 for t in iso)     # nothing counted twice
assert 3 * 2 == 6 < 8 < 3 * 3 == 9                               # jumps of two too short, of three too far
# solution 2: gaps
for t in T:
    assert sum(gaps(8, t)) == 8 and (len(set(gaps(8, t))) < 3) == (t in iso)
shapes = Counter(gaps(8, t) for t in iso)
assert shapes == {(1, 1, 6): 8, (2, 2, 4): 8, (2, 3, 3): 8}
assert 8 - 4 - 4 == 0 and 3 * 8 == 24

# ---- traps
two_sizes = {frozenset((v, (v + k) % 8, (v - k) % 8)) for v in range(8) for k in (1, 2)}
assert len(two_sizes) == 16 == 8 * 2                             # B: two of the three step sizes
neighbors = {frozenset((v, (v + 1) % 8, (v - 1) % 8)) for v in range(8)}
assert len(neighbors) == 8                                       # A: one triangle per top, with its two neighbors
assert len(pairs_at_top(8)) + 1 == 4 and 8 * (len(pairs_at_top(8)) + 1) == 32 and 7 < 4 * 2                                 # D: four pairs per top; seven corners can't
assert len(T) == 56 == 8 * 7 * 6 // 6 == len(list(permutations(range(8), 3))) // 6   # E: every triangle
ex = (0, 1, 3)
assert gaps(8, ex) == (1, 2, 5) and ex not in iso                # E example: three different sides
assert {8, 16, 32, 56} | {24} == set(CHOICES)

# ---- variant: regular hexagon
T6, iso6, equi6 = classify(6)
check_top_method(6, 2, 3)                                        # five others, one across, two pairs
assert 6 * 2 == 12 == sum(len(tops(6, t)) for t in iso6)
assert equi6 == [(0, 2, 4), (1, 3, 5)] and 3 * 2 == 6
assert 2 * 2 == 4 and 12 - 4 == 8 == len(iso6)
assert {frozenset((k + 1) % 6 for k in equi6[0])} == {frozenset(equi6[1])} and {frozenset((k + 2) % 6 for k in equi6[0])} == {frozenset(equi6[0])}  # one slide gives the second, the next repeats
assert (0, 2, 6) in iso                                          # thumb triangle
print("main", len(iso), "variant", len(iso6), "- all checks pass")
