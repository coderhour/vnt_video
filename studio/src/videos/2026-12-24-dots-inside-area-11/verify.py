"""Verify amc_practice_amc8_geometry_template:c1-384: lattice shape, area 11, edge dots = 2 x inside dots -> 12 edge dots (E, index 4).
Variant: area 14, edge dots = 4 x inside dots -> 20."""
import json, re
from fractions import Fraction as F
from itertools import product
from math import gcd

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'


def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


q = find(json.load(open(BANK)), 'c1-384')
CH = [int(re.search(r'\d+', c).group()) for c in q['choices']]
assert CH == [6, 8, 10, 11, 12] and q['correct_index'] == 4


def edges(P):
    return list(zip(P, P[1:] + P[:1]))


def area(P):
    return F(abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in edges(P))), 2)


def count(P):
    """(edge dots, inside dots), every dot of the bounding box classified one by one"""
    def on(p, a, b):
        return (b[0] - a[0]) * (p[1] - a[1]) == (b[1] - a[1]) * (p[0] - a[0]) and min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])

    def inside(p):
        c = False
        for a, b in edges(P):
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < a[0] + F((p[1] - a[1]) * (b[0] - a[0]), b[1] - a[1]):
                c = not c
        return c
    B, I = [], []
    for p in product(range(min(x for x, _ in P), max(x for x, _ in P) + 1), range(min(y for _, y in P), max(y for _, y in P) + 1)):
        if any(on(p, *e) for e in edges(P)):
            B.append(p)
        elif inside(p):
            I.append(p)
    return B, I


pick = lambda I, B: I + F(B, 2) - 1

# Pick's rule + the question, by brute force: lattice triangles and convex quadrilaterals with a corner at (0,0) in a small box
seen = {}
G = list(product(range(5), range(6)))
for b, c in product(product(range(12), range(12)), repeat=2):
    P = [(0, 0), b, c]
    if area(P) and max(b + c) <= 11 and area(P) <= 16:
        B, I = map(len, count(P)); assert area(P) == pick(I, B)
        seen.setdefault((area(P), B, I), P)
cross = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
for a, b, c in product(G, repeat=3):
    P = [(0, 0), a, b, c]
    s = [cross(P[i], P[(i + 1) % 4], P[(i + 2) % 4]) for i in range(4)]
    if min(s) > 0 and area(P) in (11, 14):               # strictly convex quadrilaterals
        B, I = map(len, count(P)); assert area(P) == pick(I, B)
        seen.setdefault((area(P), B, I), P)
assert {B for (A, B, I) in seen if A == 11 and B == 2 * I} == {12}
# forced for every shape: only one whole-number solution
sol = lambda A, k: [(I, k * I) for I in range(0, 200) if pick(I, k * I) == A]
assert sol(11, 2) == [(6, 12)] and CH[4] == 12
# test square
B, I = map(len, count([(0, 0), (2, 0), (2, 2), (0, 2)])); assert (B, I) == (8, 1) and pick(1, 8) == 4
# the real shape: 4 x 3 rectangle with its top right corner snipped (2 across, 1 down)
SHAPE = [(0, 0), (4, 0), (4, 2), (2, 3), (0, 3)]
B, I = count(SHAPE)
assert area(SHAPE) == 11 and (len(B), len(I)) == (12, 6) and 4 * 3 == 12 and F(2 * 1, 2) == 1 and gcd(2, 1) == 1
print('edge', B, 'inside', I)
# solution 2: choices tested
got = {c: pick(F(c, 2), c) for c in CH}
assert (got[6], got[8], got[10], got[12]) == (5, 7, 9, 11) and 11 % 2 == 1 and [c for c in CH if c % 2 == 0 and got[c] == 11] == [12]
assert all(pick(n, 2 * n) == 2 * n - 1 for n in range(2, 100))
# traps
assert 12 // 2 == CH[0]
assert [(i, 2 * i) for i in range(50) if i + 2 * i - 1 == 11] == [(4, CH[1])]    # all the edge dots, not half
assert 11 - 1 == CH[2] and 11 == CH[3]
# variant
assert sol(14, 4) == [(5, 20)] and 3 * 5 - 1 == 14 and 5 + 10 - 1 == 14
V = [(0, 0), (6, 0), (6, 2), (1, 2), (1, 4), (0, 4)]     # an L that really fits
B, I = count(V); assert area(V) == 14 and (len(B), len(I)) == (20, 5)
print('OK 12 (E), variant 20')
