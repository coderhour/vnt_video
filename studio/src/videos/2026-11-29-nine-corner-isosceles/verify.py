"""Verify c1-566: isosceles triangles on the 9 vertices of a regular 9-gon, plus the 12-gon variant
and every number the narration states."""
from itertools import combinations
from math import cos, sin, pi, isclose

CHOICES = [27, 30, 33, 36, 39]
CORRECT_INDEX = 1


def pts(n):
    return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]


def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2


def classify(n):
    """Brute force with real coordinates: isosceles (incl. equilateral) and equilateral triangles."""
    P = pts(n)
    iso, equi = [], []
    for t in combinations(range(n), 3):
        a, b, c = (d2(P[t[0]], P[t[1]]), d2(P[t[1]], P[t[2]]), d2(P[t[0]], P[t[2]]))
        e = [isclose(a, b), isclose(b, c), isclose(a, c)]
        if any(e):
            iso.append(t)
        if all(e):
            equi.append(t)
    return iso, equi


def apex_count(n):
    """(apex, triangle) pairs: the two other corners are equidistant from the apex."""
    P = pts(n)
    cnt = 0
    per_apex = []
    for v in range(n):
        k = 0
        others = [u for u in range(n) if u != v]
        for x, y in combinations(others, 2):
            if isclose(d2(P[v], P[x]), d2(P[v], P[y])):
                k += 1
        per_apex.append(k)
        cnt += k
    return cnt, per_apex


# ---- main question ----
iso9, equi9 = classify(9)
assert len(iso9) == 30, len(iso9)
assert CHOICES[CORRECT_INDEX] == 30
assert len(equi9) == 3  # "three equilateral triangles"
assert sorted(equi9) == [(0, 3, 6), (1, 4, 7), (2, 5, 8)]  # "jump three steps at a time"

tot9, per9 = apex_count(9)
assert per9 == [4] * 9  # "four pairs" / "four triangles for each top corner"
assert 9 * 4 == 36 == tot9  # "nine times four is thirty-six"

# mirror pairs: the 8 other corners pair up at steps 1,2,3,4 each way; equal distance <=> mirror pair
P9 = pts(9)
for step in (1, 2, 3, 4):
    assert isclose(d2(P9[0], P9[step]), d2(P9[0], P9[-step]))
dists = sorted(round(d2(P9[0], P9[u]), 9) for u in range(1, 9))
assert len(set(dists)) == 4 and all(dists.count(x) == 2 for x in set(dists))  # exactly mirror pairs, no others

# each non-equilateral isosceles triangle has exactly one top corner; equilateral has three
for t in iso9:
    tops = 0
    for i in range(3):
        v, x, y = t[i], t[(i + 1) % 3], t[(i + 2) % 3]
        if isclose(d2(P9[v], P9[x]), d2(P9[v], P9[y])):
            tops += 1
    assert tops == (3 if t in equi9 else 1)

assert 3 * 2 == 6  # "three triangles times two extras each is six"
assert 36 - 6 == 30  # reveal

# ---- solution 2: gaps ----
def gaps(t, n):
    a, b, c = sorted(t)
    return tuple(sorted((b - a, c - b, n - c + a)))

# two sides equal exactly when two gaps are equal (all 84 triangles)
from itertools import combinations as C2
for t in combinations(range(9), 3):
    g = gaps(t, 9)
    has_eq_gap = len(set(g)) < 3
    assert has_eq_gap == (t in iso9)
assert sum(1 for _ in combinations(range(9), 3)) == 84

shapes = {}
for t in iso9:
    shapes.setdefault(gaps(t, 9), []).append(t)
# spoken: "one, one, seven. Two, two, five. Four, four, one. And three, three, three."
assert set(shapes) == {(1, 1, 7), (2, 2, 5), (1, 4, 4), (3, 3, 3)}
assert len(shapes[(1, 1, 7)]) == len(shapes[(2, 2, 5)]) == len(shapes[(1, 4, 4)]) == 9  # nine spots each
assert len(shapes[(3, 3, 3)]) == 3  # repeats after three steps
assert 1 + 1 + 7 == 2 + 2 + 5 == 4 + 4 + 1 == 3 + 3 + 3 == 9
assert 3 * 9 == 27 and 27 + 3 == 30  # "three shapes make twenty-seven", "twenty-seven plus three"

# ---- traps ----
assert 36 == tot9  # D: no fixing; each equilateral in it three times
assert 36 - 3 == 33  # C: subtract equilateral only once
assert 36 - 3 * 3 == 27 == len(iso9) - len(equi9)  # A: leave equilateral out completely (all nine of their counts)
assert 36 + 3 == 39  # E: add the three equilateral on top
wrong = {27, 33, 36, 39}
assert wrong | {30} == set(CHOICES)

# ---- variant: regular 12-gon ----
iso12, equi12 = classify(12)
tot12, per12 = apex_count(12)
assert per12 == [5] * 12  # "five pairs" per top corner
P12 = pts(12)
# eleven other corners; the one straight across (step 6) has no partner, the other ten make five pairs
others = [round(d2(P12[0], P12[u]), 9) for u in range(1, 12)]
assert len(others) == 11
single = [x for x in set(others) if others.count(x) == 1]
assert len(single) == 1 and isclose(single[0], d2(P12[0], P12[6]))
assert sum(1 for x in set(others) if others.count(x) == 2) == 5
assert 12 * 5 == 60 == tot12
assert len(equi12) == 4 and sorted(equi12) == [(0, 4, 8), (1, 5, 9), (2, 6, 10), (3, 7, 11)]  # four steps at a time
assert 4 * 2 == 8 and 60 - 8 == 52
assert len(iso12) == 52
print("main:", len(iso9), "variant:", len(iso12), "- all checks pass")
