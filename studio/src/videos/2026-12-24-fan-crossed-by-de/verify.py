"""Verify c1-553 (triangle ABC, P, Q, R on BC joined to A, DE parallel to BC: count the triangles) by brute force on real coordinates."""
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


choices, correct_index = [10, 15, 16, 20, 25], 3
BANK = ((130, 20), 180, [20, 75, 125, 185, 240], [92])
STAGE = ((800, 150), 790, [260, 560, 780, 1080, 1460], [450])
VAR = ((800, 150), 790, [260, 480, 700, 930, 1180, 1460], [450])
for fig in (BANK, STAGE):
    S, F, L = fan_triangles(*fig)                                    # label() asserts: corner A, 2 lines from A, 1 base line
    assert (len(S), len(F)) == (5, 2) and len(L) == choices[correct_index] == 20

# solution 1: flat 0 = DE, flat 1 = BC
for lv in (0, 1):
    w = [b - a for f, a, b in L if f == lv]
    assert [w.count(k) for k in (1, 2, 3, 4)] == [4, 3, 2, 1] and len(w) == 10
# solution 2
pairs = {(a, b) for f, a, b in L}
assert len(pairs) == 5 * 4 // 2 == 10 and 10 * 2 == 20
# traps
assert sum(f == 1 for f, a, b in L) == 10
assert sum(b - a != 3 for f, a, b in L) == 16 and all(sum(f == lv and b - a == 3 for f, a, b in L) == 2 for lv in (0, 1))
assert {(a, b) for f, a, b in L if f == 0} == {(a, b) for f, a, b in L if f == 1}    # partners -> even total
assert 15 % 2 == 25 % 2 == 1
# variant
S, F, L = fan_triangles(*VAR)
w = [b - a for f, a, b in L if f == 1]
assert [w.count(k) for k in (1, 2, 3, 4, 5)] == [5, 4, 3, 2, 1] and len(w) == 15 and len(L) == 30
print("OK", 20, 30)
