"""verify.py: 2026-12-24-leaning-square-inside-dots (amc_practice_amc8_geometry_template:c1-386)."""
from fractions import Fraction as F
from math import gcd

def study(C):
    n = len(C); E = [(C[i], C[(i+1) % n]) for i in range(n)]
    v = [(b[0]-a[0], b[1]-a[1]) for a, b in E]
    if n == 4:                                              # a real square
        assert len({x*x+y*y for x, y in v}) == 1 and all(v[i][0]*v[(i+1) % 4][0] + v[i][1]*v[(i+1) % 4][1] == 0 for i in range(4))
    area = F(abs(sum(a[0]*b[1]-a[1]*b[0] for a, b in E)), 2)
    cross = lambda p: [(b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) for a, b in E]
    xs, ys = [p[0] for p in C], [p[1] for p in C]
    pts = [(x, y) for x in range(min(xs), max(xs)+1) for y in range(min(ys), max(ys)+1)]
    inside = [p for p in pts if all(c > 0 for c in cross(p)) or all(c < 0 for c in cross(p))]
    edge = sum(gcd(abs(x), abs(y)) for x, y in v)
    return inside, area, edge, (max(xs)-min(xs), max(ys)-min(ys))

def check(C, w, h):
    """box - 4 corner triangles, each half of a w x h rectangle whose diagonal misses every dot"""
    ins, area, edge, (bw, bh) = study(C)
    assert bw == bh == w + h and edge == 4
    assert [(F(h*k, w)).denominator == 1 for k in range(1, w)] == [False]*(w-1)
    rect = (w-1)*(h-1)
    tris = []
    for i, corner in enumerate([(0, 0), (bw, 0), (bw, bh), (0, bh)]):   # the four corner triangles, dot by dot
        t = study([C[i], corner, C[(i+1) % 4]])[0]; tris.append(len(t))
    assert set(tris) == {rect//2} and rect % 2 == 0
    boxin = (bw-1)*(bh-1)
    assert boxin - sum(tris) == len(ins) == area - F(edge, 2) + 1
    return len(ins), area, boxin, rect, sum(tris)

choices = [20, 21, 22, 23, 24]
C = [(0, 3), (4, 0), (7, 4), (3, 7)]
n, area, boxin, rect, cut = check(C, 4, 3)
assert (n, area, boxin, rect, cut) == (24, 25, 36, 6, 12) and n == choices[4] and area == 4**2 + 3**2
assert boxin == 6*6 and rect == 3*2 and [F(3) - F(3, 4)*k for k in (1, 2, 3)] == [F(9, 4), F(3, 2), F(3, 4)]
# traps as spoken
assert [area-4-1, area-4, area-4+1, area-2] == choices[:4]
# 2 by 2 test
i2, a2, e2, _ = study([(0, 0), (2, 0), (2, 2), (0, 2)])
assert (i2, a2, e2) == ([(1, 1)], 4, 8) and 4 - 4 + 1 == 1
# variant
v = check([(0, 3), (5, 0), (8, 5), (3, 8)], 5, 3)
assert v == (33, 34, 49, 8, 16) and 34 == 25 + 9 and 34 - 2 + 1 == 33
print('main 24 (E), variant 33 OK')
# pre-pause figure: the only labelled length is the unit bracket "1"; the answer is a count, so no ruler lands near it
assert [1] and all(abs(x - n) > 2 for x in [1] for n in [24])
