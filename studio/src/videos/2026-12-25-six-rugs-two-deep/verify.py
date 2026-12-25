"""c2-125: six unit circles on a unit hexagon, area inside exactly two = 3*sqrt(3). Also checks every number and coordinate in the brief."""
import json
from pathlib import Path

import numpy as np
from sympy import Rational as R, pi, simplify, sqrt

HERE = Path(__file__).resolve().parent
r3 = sqrt(3)


def pt(r, deg):
    return np.array([r * np.cos(np.radians(deg)), r * np.sin(np.radians(deg))])


def layers(rad, n=4000):
    """Brute force: area at each exact depth on an n x n midpoint grid."""
    L = 2.05 * rad
    s = 2 * L / n
    g = -L + s * (np.arange(n) + 0.5)
    X, Y = np.meshgrid(g, g)
    depth = sum(((X - rad * np.cos(k * np.pi / 3)) ** 2 + (Y - rad * np.sin(k * np.pi / 3)) ** 2 <= rad ** 2).astype(int) for k in range(6))
    return [float((depth == d).sum() * s * s) for d in range(7)], X, Y, depth, s


a, X, Y, depth, s = layers(1.0)
near = lambda x, y, tol=0.004: abs(float(x) - float(y)) < tol

# exact layer areas, from lens and petal
tri = r3 / 4
lens = 2 * pi / 3 - 2 * tri            # two 120-degree slices, rhombus counted twice
petal = 2 * pi / 6 - 2 * tri           # two 60-degree slices minus the rhombus they fill
tile = simplify(lens - 2 * petal)
assert tile == r3 / 2 == 2 * tri
a3, a2 = simplify(6 * petal), 6 * tile
a1 = 12 * tri
assert a2 == 12 * tri == 3 * r3
assert near(a[1], a1) and near(a[2], a2) and near(a[3], a3), a
assert a[4] == a[5] == a[6] == 0
assert simplify(a1 + 2 * a2 + 3 * a3 - 6 * pi) == 0

# choices
choices = {'A': 2 * pi - 3 * r3, 'B': 3 * r3, 'C': 2 * pi, 'D': 6 * pi - 6 * r3, 'E': 2 * pi + 3 * r3}
assert [k for k, v in choices.items() if near(a[2], v)] == ['B']
assert simplify(choices['A'] - a3) == 0
assert simplify(choices['C'] - a2 - a3) == 0
assert simplify(choices['D'] - 6 * lens - 6 * petal) == 0 and simplify(choices['D'] - a2 - 3 * a3) == 0
assert simplify(choices['E'] - a1 - a2 - a3) == 0

# geometry: O, circle centres C[k], outer crossings Q[k], far points T[k]
O = np.zeros(2)
C = [pt(1, 60 * k) for k in range(6)]
Q = [pt(3 ** .5, 60 * k + 30) for k in range(6)]
T = [2 * c for c in C]
d = lambda p, q: float(np.hypot(*(p - q)))
for k in range(6):
    c, n, p = C[k], C[(k + 1) % 6], C[k - 1]
    for u, v in [(O, c), (c, Q[k]), (Q[k], n), (n, O), (c, n), (c, T[k]), (T[k], Q[k]), (T[k], Q[k - 1]), (c, Q[k - 1])]:
        assert abs(d(u, v) - 1) < 1e-12
    assert abs(d(c, C[(k + 3) % 6]) - 2) < 1e-12  # opposite circles only touch

inside = lambda k: (X - C[k % 6][0]) ** 2 + (Y - C[k % 6][1]) ** 2 <= 1
area = lambda m: float(m.sum() * s * s)
lens01 = inside(0) & inside(1)
petal1, petal0 = inside(0) & inside(2), inside(5) & inside(1)
assert near(area(lens01), lens) and near(area(petal1), petal)
assert not (petal1 & ~lens01).any() and not (petal0 & ~lens01).any() and not (petal0 & petal1).any()
assert (depth[petal1] == 3).all()                       # petals are 3 deep
gold = lens01 & ~petal0 & ~petal1
assert (depth[gold] == 2).all() and near(area(gold), tile)   # the rest of the lens is 2 deep


def rot(p, about, deg):
    t = np.radians(deg)
    M = np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
    return about + M @ (p - about)


def same(u, v):
    return d(u, v) < 1e-12


# gold tile swing: bump on C1-Q0 (arc centre C0) turns 120 clockwise about C1 onto the dent O-C1 (arc centre C2)
assert same(rot(Q[0], C[1], -120), O) and same(rot(C[0], C[1], -120), C[2])
# mirror bump on C0-Q0 (arc centre C1) turns 120 counterclockwise about C0 onto the dent O-C0 (arc centre C5)
assert same(rot(Q[0], C[0], 120), O) and same(rot(C[1], C[0], 120), C[5])
# variant tile: bump on Q0-T0 (centre C0) turns 60 clockwise about Q0 onto the dent C0-Q0 (centre C1); mirror below
assert same(rot(T[0], Q[0], -60), C[0]) and same(rot(C[0], Q[0], -60), C[1])
assert same(rot(T[0], Q[5], 60), C[0]) and same(rot(C[0], Q[5], 60), C[5])

# sol 2 slices: at C0, O-C0-Q0 is 120 degrees; at C0, O-C0-C1 is 60
ang = lambda u, v, w: round(float(np.degrees(np.arccos((u - v) @ (w - v) / d(u, v) / d(w, v)))), 6)
assert ang(O, C[0], Q[0]) == 120 and ang(O, C[0], C[1]) == 60
assert ang(Q[0], C[0], Q[5]) == 120 and ang(Q[0], C[0], T[0]) == 60 and 360 - 4 * 60 == 120

# height and triangle
assert simplify(1 - R(1, 4)) == R(3, 4) and sqrt(R(3, 4)) == r3 / 2 and R(1, 2) * r3 / 2 == tri

# variant: radius 2, side 2, exactly ONE circle
v = layers(2.0)[0]
assert 12 * (4 * tri) == 12 * r3 and near(v[1], 12 * r3, 0.016), v

# script contract
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for sc in n['scenes'] for l in sc['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert all(len(n['captions'].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n['captions'].get(l, l)) > 105]
print('all checks pass:', len(lines), 'lines; layers', [round(x, 4) for x in a[1:4]], 'variant', round(v[1], 3))
