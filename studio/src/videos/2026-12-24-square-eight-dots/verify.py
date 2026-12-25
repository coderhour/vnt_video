"""Verify amc_practice_amc8_counting_template:c1-541: 4 corners + 4 side midpoints of a square. Answer 52 (C). Variant 204."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations

CHOICES, IDX = [44, 48, 52, 54, 56], 2
def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r: return r
q = find(json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json')), 'c1-541')
assert q['correct_index'] == IDX and [int(c.strip('\\()')) for c in q['choices']] == CHOICES

flat = lambda p, q, r: (q[0]-p[0])*(r[1]-p[1]) == (r[0]-p[0])*(q[1]-p[1])
def ring(corners, cuts):
    """dots by side; each side = its two corners + the dots inside it"""
    sides = []
    for i, a in enumerate(corners):
        b = corners[(i+1) % len(corners)]
        sides.append([tuple(F(a[k]) + F(b[k]-a[k]) * j / (cuts+1) for k in (0, 1)) for j in range(cuts+2)])
    return sides, sorted({p for s in sides for p in s})
def split(dots):
    T = list(combinations(dots, 3)); f = [t for t in T if flat(*t)]
    return len(T), f

C = [(0, 0), (2, 0), (2, 2), (0, 2)]
sides, dots = ring(C, 1)
total, flats = split(dots)
assert len(dots) == 8 and len(sides) == 4
assert total - len(flats) == 52 == CHOICES[IDX]
# solution 1
assert 8*7*6 == 336 and len(list(permutations(range(3)))) == 3*2*1 == 6 and 336 // 6 == 56 == total
assert len(flats) == 4 and {frozenset(t) for t in flats} == {frozenset(s) for s in sides}
# solution 2
kind = {}
cs = {tuple(map(F, c)) for c in C}
for t in combinations(dots, 3):
    k = sum(p in cs for p in t); a = kind.setdefault(k, [0, 0]); a[0] += 1; a[1] += flat(*t)
assert kind == {3: [4, 0], 0: [4, 0], 2: [24, 4], 1: [24, 0]}
assert 4*3//2 == 6 == len(list(combinations(cs, 2))) and 6*4 == 24 and 24-4 == 20 and 4+4+20+24 == 52
mids = [d for d in dots if d not in cs]
assert all(len(set(s) & set(mids)) == 1 for s in sides)            # two midpoints never share a side
# traps
assert CHOICES[4] == total and CHOICES[3] == total - 2
per_corner = sum(c in s for c in cs for s in sides)
assert per_corner == 8 and all(sum(c in s for s in sides) == 2 for c in cs) and CHOICES[1] == total - per_corner
assert sum(map(len, sides)) == 12 and CHOICES[0] == total - 12
# variant: square, 2 dots between the corners on each side
vs, vd = ring(C, 2); vt, vf = split(vd)
assert len(vd) == 12 and 12*11*10 // 6 == 220 == vt and len(vs) == 4 and all(len(s) == 4 for s in vs)
assert {frozenset(t) for t in vf} == {frozenset(t) for s in vs for t in combinations(s, 3)}
assert len(vf) == 4*4 == 16 and vt - len(vf) == 204
print('answer 52 (C) | variant 204 | ok')
