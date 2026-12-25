"""Verify c1-895 (four-sided shapes in a triangle: 2 segments from the top, 2 parallel to the bottom) by brute force on real coordinates."""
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


def quads(segs):
    """Every simple 4-gon with corners at drawn points, sides along drawn segments, no straight corner."""
    pts, J = graph(segs)
    out = []
    for a, b, c, d in combinations(pts, 4):
        for q in ((a, b, c, d), (a, b, d, c), (a, c, b, d)):
            e = [(q[i], q[(i + 1) % 4]) for i in range(4)]
            if not all(J(*s) for s in e) or any(cross(q[i], q[(i + 1) % 4], q[(i + 2) % 4]) == 0 for i in range(4)):
                continue
            if inter(e[0], e[2]) or inter(e[1], e[3]):
                continue
            out.append(q)
    return out


def lines_of(q, S, F):
    """The slanted and flat lines the four sides sit on."""
    s, f = set(), set()
    for i in range(4):
        e = (q[i], q[(i + 1) % 4])
        s |= {k for k, l in enumerate(S) if on_seg(e[0], l) and on_seg(e[1], l)}
        f |= {k for k, l in enumerate(F) if on_seg(e[0], l) and on_seg(e[1], l)}
    return tuple(sorted(f)), tuple(sorted(s))


choices, correct_index = [9, 12, 18, 24, 36], 2
BANK = ((168, 24), 168, [24, 120, 216, 312], [72, 120])
STAGE = ((900, 140), 800, [360, 760, 1080, 1560], [400, 600])
VAR = ((900, 140), 800, [360, 640, 900, 1200, 1560], [350, 500, 650])
for fig in (BANK, STAGE):
    S, F = fan(*fig)
    assert (len(F), len(S)) == (3, 4)
    Q = [lines_of(q, S, F) for q in quads(S + F)]
    assert len(Q) == choices[correct_index] == 18
    assert all(len(f) == 2 and len(s) == 2 for f, s in Q)            # always 2 flat + 2 slanted
    assert set(Q) == {(f, s) for f in combinations(range(3), 2) for s in combinations(range(4), 2)}  # one shape per choice

# solution 1
assert comb(3, 2) == 3 and 3 + 2 + 1 == comb(4, 2) == 6 and 3 * 6 == 18
# solution 2: bands (0,1) and (1,2), tall shapes (0,2)
for band in ((0, 1), (1, 2), (0, 2)):
    w = [s[1] - s[0] for f, s in Q if f == band]
    assert [w.count(k) for k in (1, 2, 3)] == [3, 2, 1] and len(w) == 6
assert not any(S[0][0] in q for q in quads(S + F))                   # no four-sided shape reaches the top corner, so none uses the top strip
# traps
assert sum(s[1] - s[0] == 1 for f, s in Q) == 9                      # neighbouring slanted lines only
assert sum(f[1] - f[0] == 1 for f, s in Q) == 12 and sum(f == (0, 2) for f, s in Q) == 6
T = [label(t, S, F) for t in triangles(S + F)]
top = [t for t in T if t[0] == 0]
assert len(top) == 6 and 18 + len(top) == 24                         # triangles above the upper segment
assert comb(4, 2) ** 2 == 36
# variant
S, F = fan(*VAR)
assert (len(F), len(S)) == (4, 5)
assert 3 + 2 + 1 == comb(4, 2) == 6 and 4 + 3 + 2 + 1 == comb(5, 2) == 10
assert len(quads(S + F)) == 60 == 6 * 10
print("OK", 18, 60)
