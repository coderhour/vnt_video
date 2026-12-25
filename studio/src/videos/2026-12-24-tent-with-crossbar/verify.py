"""Verify c1-489 (triangle with 2 segments from the top corner and 1 parallel cut: count the triangles) by brute force on real coordinates."""
from fractions import Fraction as Fr
from itertools import combinations
from math import comb


def P(x, y):
    return (Fr(x), Fr(y))


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def on_seg(p, s):
    a, b = s
    return cross(a, b, p) == 0 and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def inter(s, t):
    (a, b), (c, d) = s, t
    den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
    if den == 0:
        return None
    u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
    p = (a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]))
    return p if on_seg(p, s) and on_seg(p, t) else None


def graph(segs):
    """All drawn points, and the pairs joined along one drawn segment."""
    pts = {p for s in segs for p in s}
    pts |= {p for s, t in combinations(segs, 2) if (p := inter(s, t))}
    pts = sorted(pts)
    on = {p: {i for i, s in enumerate(segs) if on_seg(p, s)} for p in pts}
    return pts, lambda p, q: bool(on[p] & on[q])


def triangles(segs):
    pts, J = graph(segs)
    return [t for t in combinations(pts, 3) if J(t[0], t[1]) and J(t[1], t[2]) and J(t[0], t[2]) and cross(*t) != 0]


def fan(apex, base_y, feet, cuts):
    """Slanted lines apex -> (foot, base_y); flat lines at base_y and each cut height, between the outer sides."""
    A = P(*apex)
    slants = [(A, P(x, base_y)) for x in sorted(feet)]
    flats = []
    for y in sorted(cuts) + [base_y]:
        k = (Fr(y) - A[1]) / (base_y - A[1])
        flats.append(tuple((A[0] + k * (s[1][0] - A[0]), Fr(y)) for s in (slants[0], slants[-1])))
    return slants, flats


def label(t, slants, flats):
    """Triangle -> (flat line index, left slant, right slant); proves its make-up: top corner + 2 slants + 1 flat."""
    A = slants[0][0]
    assert A in t
    p, q = sorted(x for x in t if x != A)
    f, = [i for i, s in enumerate(flats) if on_seg(p, s) and on_seg(q, s)]
    a, = [i for i, s in enumerate(slants) if on_seg(p, s)]
    b, = [i for i, s in enumerate(slants) if on_seg(q, s)]
    return f, a, b


def fan_triangles(*a):
    S, F = fan(*a)
    L = [label(t, S, F) for t in triangles(S + F)]
    assert len(set(L)) == len(L)
    return S, F, L


choices, correct_index = [6, 9, 11, 12, 18], 3
BANK = ((140, 20), 260, [20, 100, 180, 260], [140])
STAGE = ((960, 140), 800, [420, 840, 1160, 1500], [450])
VAR = ((960, 140), 800, [420, 900, 1500], [300, 430, 560, 680])
for fig in (BANK, STAGE):
    S, F, L = fan_triangles(*fig)                                    # label() asserts: 2 slanted + 1 flat, always
    assert (len(S), len(F)) == (4, 2) and len(L) == choices[correct_index] == 12

# solution 1: without the crossing line, then the tips
S0, F0, L0 = fan_triangles(*STAGE[:3], [])
w = [b - a for f, a, b in L0]
assert [w.count(k) for k in (1, 2, 3)] == [3, 2, 1] and len(L0) == 6
tips = [(a, b) for f, a, b in L if f == 0]
assert len(tips) == 6 and sorted(tips) == sorted((a, b) for f, a, b in L if f == 1)
# solution 2: trios of lines
lines = [("s", i) for i in range(4)] + [("f", i) for i in range(2)]
trios = list(combinations(lines, 3))
assert len(trios) == 6 * 5 * 4 // 6 == 20 and 6 * 5 * 4 == 120
allslant = [t for t in trios if sum(k == "s" for k, _ in t) == 3]
bothflat = [t for t in trios if sum(k == "f" for k, _ in t) == 2]
assert (len(allslant), len(bothflat)) == (4, 4) and 20 - 8 == len(L)
rest = {t for t in trios if t not in allslant and t not in bothflat}
assert rest == {(("s", a), ("s", b), ("f", f)) for f, a, b in L}    # every other trio is exactly one triangle
# traps
assert sum(f == 1 for f, a, b in L) == 6
single = [t for t in L if t[0] == 0 and t[2] - t[1] == 1]
assert len(single) == 3 and 6 + len(single) == 9
assert [sum(b - a == k for a, b in tips) for k in (2, 3)] == [2, 1]
assert len([t for t in L if t != (1, 0, 3)]) == 11
between = [(p, 0, 1) for p in combinations(range(4), 2)]             # two slanted lines + both flat lines: four sides
assert len(between) == 6 and 12 + len(between) == 18
# variant
S, F, L = fan_triangles(*VAR)
assert (len(S), len(F)) == (3, 5) and len(L) == 15
for lv in range(5):
    assert sorted(b - a for f, a, b in L if f == lv) == [1, 1, 2]
print("OK", 12, 15)
