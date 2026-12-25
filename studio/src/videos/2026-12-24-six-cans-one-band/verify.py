"""c2-531: tight band around six cans of radius 2 in rows 3, 2, 1. Lengths are (a, b) meaning a + b*pi."""
import json
from math import pi, cos, sin, hypot, isclose
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'
d = json.load(open(BANK)); q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == 'c2-531')
CH = [(24, 2), (24, 4), (36, 4), (24, 8), (48, 4)]
assert q['choices'] == [f'\\({a} + {"" if b == 1 else b}\\pi\\)' for a, b in CH]
val = lambda p: p[0] + p[1] * pi


def hull(P):
    P = sorted(set(P)); H = []
    for seq in (P, P[::-1]):
        h = []
        for p in seq:
            while len(h) > 1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(p[0]-h[-2][0]) <= 0: h.pop()
            h.append(p)
        H += h[:-1]
    return H


def band(C, r, n=20000):
    """brute force: convex hull of many points on the circles"""
    H = hull([(x + r*cos(2*pi*i/n), y + r*sin(2*pi*i/n)) for x, y in C for i in range(n)])
    return sum(hypot(a[0]-b[0], a[1]-b[1]) for a, b in zip(H, H[1:] + H[:1]))


def stack(n, r):
    """rows of 1..n touching circles: row k (from the top) has k of them"""
    return [((2*j - k) * r, -k * r * 3 ** .5) for k in range(n) for j in range(k + 1)]


def touching(C, r):
    ds = [hypot(a[0]-b[0], a[1]-b[1]) for i, a in enumerate(C) for b in C[:i]]
    assert min(ds) > 2*r - 1e-9
    return sum(isclose(x, 2*r) for x in ds)


C = stack(3, 2); assert len(C) == 6 and touching(C, 2) == 9
L = band(C, 2)
assert [i for i, c in enumerate(CH) if isclose(val(c), L, abs_tol=1e-4)] == [q['correct_index']] == [1]
gap = 2 + 2; side = 2 * gap
corners = [C[0], C[3], C[5]]
assert all(isclose(hypot(a[0]-b[0], a[1]-b[1]), side) for a, b in zip(corners, corners[1:] + corners[:1])) and side == 8
assert 3*side == 24 and 2*2 == 4 and 60 + 90 + 90 == 240 and 360 - 240 == 120 and 3*120 == 360
assert isclose(L / 3, 8 + 4*pi/3, abs_tol=1e-4)
# traps as spoken
assert (3 * (3*gap), 4) == CH[2] and 3*gap == 12            # side = three whole cans
assert (24, 4 * .5) == CH[0]                                # half a circle
assert (24, 4 * 2) == CH[3]                                 # two circles
assert (24 * 2, 4) == CH[4]                                 # straight parts doubled
# variant: two rows of three, radius 3 (also the same if the rows are shifted)
G = [(6*i, 6*j) for i in range(3) for j in range(2)]; assert len(G) == 6 and touching(G, 3) == 7
assert 3+3 == 6 and 2*6 == 12 and 12+6+12+6 == 36 and isclose(band(G, 3), 36 + 6*pi, abs_tol=3e-4)
S = [(6*i + 3*j, 27 ** .5 * j) for i in range(3) for j in range(2)]; touching(S, 3); assert isclose(band(S, 3), 36 + 6*pi, abs_tol=3e-4)
print('ok', L)
