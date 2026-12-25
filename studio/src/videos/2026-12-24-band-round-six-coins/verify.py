"""c1-710: tight band around six coins of radius 1 in rows 1, 2, 3. Lengths are (a, b) meaning a + b*pi."""
import json
from math import pi, cos, sin, hypot, isclose
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'
d = json.load(open(BANK)); q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == 'c1-710')
CH = [(6, 2), (12, 1), (12, 2), (18, 2), (12, 4)]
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


C = stack(3, 1); assert len(C) == 6 and touching(C, 1) == 9
L = band(C, 1)
assert [i for i, c in enumerate(CH) if isclose(val(c), L, abs_tol=1e-4)] == [q['correct_index']] == [2]
jump = 1 + 1; side = 2 * jump
corners = [C[0], C[3], C[5]]
assert all(isclose(hypot(a[0]-b[0], a[1]-b[1]), side) for a, b in zip(corners, corners[1:] + corners[:1])) and side == 4
assert 3*side == 12 and 360 - 90 - 90 - 60 == 120 and 3*120 == 360
assert isclose(L, 3*(2*jump) + 3*(2*pi*1)/3, abs_tol=1e-4)     # three straight pieces + three thirds of a coin edge
# traps as spoken
assert (3 * (3*jump), 2) == CH[3] and 3*jump == 6           # side = three whole coins
assert (3 * jump, 2) == CH[0]                               # one jump per side
assert (12, 2 * .5) == CH[1]                                # half a circle
assert (12, 2 * 2) == CH[4] and jump == 2                   # diameter as radius
# variant: ten coins, radius 3
T = stack(4, 3); assert len(T) == 10 == 1+2+3+4 and touching(T, 3) == 18
assert 3+3 == 6 and 3*6 == 18 and 3*18 == 54 and isclose(band(T, 3), 54 + 6*pi, abs_tol=3e-4)
print('ok', L)
