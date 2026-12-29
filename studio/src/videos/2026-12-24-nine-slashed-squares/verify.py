"""Verify c1-516 (3 by 3 grid, every unit square with a bottom-left to top-right diagonal: count the triangles) by brute force on real coordinates."""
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


def grid(rows, cols):
    """y up, unit squares; diagonals merged into full slanted lines."""
    H = [(P(0, y), P(cols, y)) for y in range(rows + 1)]
    U = [(P(x, 0), P(x, rows)) for x in range(cols + 1)]
    D = []
    for c in range(-rows + 1, cols):                                 # line y = x - c
        xs = [x for x in range(cols + 1) if 0 <= x - c <= rows]
        D.append((P(xs[0], xs[0] - c), P(xs[-1], xs[-1] - c)))
    return H, U, D


def sizes(rows, cols):
    H, U, D = grid(rows, cols)
    out = []
    for t in triangles(H + U + D):
        e = [(p, q) for p, q in combinations(t, 2)]
        h = [abs(p[0] - q[0]) for p, q in e if p[1] == q[1]]
        v = [abs(p[1] - q[1]) for p, q in e if p[0] == q[0]]
        s = [(p, q) for p, q in e if p[0] != q[0] and p[1] != q[1]]
        assert len(h) == len(v) == len(s) == 1 and h == v            # one side per direction, equal straight sides
        assert all(x.denominator == 1 for p in t for x in p)
        out.append((int(h[0]), s[0]))
    return D, out


choices, correct_index = [18, 20, 24, 28, 36], 3
D, T = sizes(3, 3)
n = [sum(k == w for w, _ in T) for k in (1, 2, 3)]
assert n == [18, 8, 2] and len(T) == choices[correct_index] == 28
assert [(4 - k) ** 2 for k in (1, 2, 3)] == [9, 4, 1]                # squares of each size
# the bank's SVG lists the same five slanted lines (y down, 40 px per unit, origin (20,140))
svg = [((20, 140), (140, 20)), ((20, 100), (100, 20)), ((20, 60), (60, 20)), ((60, 140), (140, 60)), ((100, 140), (140, 100))]
assert {tuple(P(Fr(x - 20, 40), Fr(140 - y, 40)) for x, y in s) for s in svg} == set(D)
# solution 2
pts = sorted(int(b[0] - a[0]) + 1 for a, b in D)
assert pts == [2, 2, 3, 3, 4] and [comb(k, 2) for k in pts] == [1, 1, 3, 3, 6]
assert sum(comb(k, 2) for k in pts) == 14 == 6 + 6 + 2
hyp = {}
for _, s in T:
    hyp[s] = hyp.get(s, 0) + 1
assert len(hyp) == 14 and set(hyp.values()) == {2}
# traps
assert n[0] == 18 and n[0] + n[2] == 20 and n[0] + 4 + n[2] == 24 and 9 * 4 == 36
# variant
D, T = sizes(2, 4)
assert [sum(k == w for w, _ in T) for k in (1, 2, 3)] == [16, 6, 0] and len(T) == 22
print("OK", 28, 22)
# the Composition's figure (brief: 200 px squares from (200,800); five slanted lines) is the same five lines, and the variant grid fits its box
D3, _ = sizes(3, 3)
px_lines = {((200 + 200 * a[0], 800 - 200 * a[1]), (200 + 200 * b[0], 800 - 200 * b[1])) for a, b in D3}
assert px_lines == {((200, 800), (800, 200)), ((200, 600), (600, 200)), ((400, 800), (800, 400)), ((200, 400), (400, 200)), ((600, 800), (800, 600))}
assert (160 + 170 * 4, 330 + 170 * 2) == (840, 670)
