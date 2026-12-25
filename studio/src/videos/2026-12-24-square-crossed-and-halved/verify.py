"""Verify amc_practice_amc8_counting_template:c1-492: square + both diagonals + vertical midline. Answer 12 (C). Variant 13."""
import json
from fractions import Fraction as F
from itertools import combinations

CHOICES, IDX = [8, 10, 12, 14, 16], 2
b = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json'))
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-492': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
q = find(b)
assert q['correct_index'] == IDX and [int(c.strip('\\()')) for c in q['choices']] == CHOICES

BASE = {'top': ((0, 0), (1, 0)), 'bottom': ((0, 1), (1, 1)), 'left': ((0, 0), (0, 1)), 'right': ((1, 0), (1, 1)),
        'd1': ((0, 0), (1, 1)), 'd2': ((1, 0), (0, 1))}

def meet(s, t):
    (x1, y1), (x2, y2) = s; (x3, y3), (x4, y4) = t
    d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
    if d == 0: return None
    a = F((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d
    c = F((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d
    return (x1 + a * (x2 - x1), y1 + a * (y2 - y1)) if 0 <= a <= 1 and 0 <= c <= 1 else None

def triangles(lines):
    out = {}
    for t in combinations(lines, 3):
        p = [meet(lines[a], lines[c]) for a, c in combinations(t, 2)]
        if None not in p and len(set(p)) == 3: out[frozenset(t)] = p
    return out

def fig(x): return dict(BASE, v=((F(x), F(0)), (F(x), F(1))))
def area(p): return abs((p[1][0]-p[0][0])*(p[2][1]-p[0][1]) - (p[2][0]-p[0][0])*(p[1][1]-p[0][1])) / 2

T = triangles(fig(F(1, 2)))
assert len(T) == CHOICES[IDX] == 12

# Solution 1: atomic pieces = triangles that contain no smaller triangle; they fill the square
def inside(c, p):
    s = [(p[(i+1) % 3][0]-p[i][0])*(c[1]-p[i][1]) - (p[(i+1) % 3][1]-p[i][1])*(c[0]-p[i][0]) for i in range(3)]
    return all(k > 0 for k in s) or all(k < 0 for k in s)
cen = lambda p: (sum(a[0] for a in p) / 3, sum(a[1] for a in p) / 3)
pieces = [p for p in T.values() if not any(area(o) < area(p) and inside(cen(o), p) for o in T.values())]
assert len(pieces) == 6 and sum(map(area, pieces)) == 1
where = [('left' if cen(p)[0] < F(1, 4) else 'right' if cen(p)[0] > F(3, 4) else 'top' if cen(p)[1] < F(1, 2) else 'bottom') for p in pieces]
assert sorted(where) == ['bottom', 'bottom', 'left', 'right', 'top', 'top']
bysize = {}
for p in T.values():
    n = frozenset(i for i, c in enumerate(pieces) if inside(cen(c), p)); bysize.setdefault(len(n), []).append(n)
assert {k: len(v) for k, v in bysize.items()} == {1: 6, 2: 2, 3: 4}
assert sorted({where[i] for i in n}.pop() for n in bysize[2]) == ['bottom', 'top'] and all(len({where[i] for i in n}) == 1 for n in bysize[2])
assert max(map(area, T.values())) == F(1, 2)                       # nothing beats half the square
halves = [p for k, p in T.items() if 'v' not in k and area(p) == F(1, 2)]
assert len(halves) == 4 == 2 * 2

# joined pieces that are NOT triangles: side + one neighbor has 4 corners, side + both neighbors is a rectangle, 4+ pieces never work
def corners(ids):
    e = {}
    for i in ids:
        p = pieces[i]
        if (p[1][0]-p[0][0])*(p[2][1]-p[0][1]) < (p[2][0]-p[0][0])*(p[1][1]-p[0][1]): p = [p[0], p[2], p[1]]
        for j in range(3):
            a, b = p[j], p[(j+1) % 3]
            if (b, a) in e: del e[b, a]
            else: e[a, b] = 1
    nxt = {a: b for a, b in e}; o = [next(iter(nxt))]
    while nxt[o[-1]] != o[0]: o.append(nxt[o[-1]])
    n = len(o); return {o[i] for i in range(n) if area([o[i-1], o[i], o[(i+1) % n]])}
side = where.index('left'); nb = [i for i, p in enumerate(pieces) if where[i] in ('top', 'bottom') and cen(p)[0] < F(1, 2)]
assert len(nb) == 2 and all(len(corners([side, i])) == 4 for i in nb)
assert corners([side, *nb]) == {(0, 0), (F(1, 2), 0), (F(1, 2), 1), (0, 1)}
assert set(bysize) == {1, 2, 3}

# Solution 2
no_v, with_v = [k for k in T if 'v' not in k], [k for k in T if 'v' in k]
assert len(no_v) == 8 and sum(area(T[k]) == F(1, 4) for k in no_v) == 4 and len(with_v) == 4
assert {k - {'v'} for k in with_v} == {frozenset({d, s}) for d in ('d1', 'd2') for s in ('top', 'bottom')}
L = fig(F(1, 2))
assert meet(L['top'], L['bottom']) is None and meet(L['v'], L['left']) is None and meet(L['v'], L['right']) is None
assert meet(L['v'], L['d1']) == meet(L['v'], L['d2']) == (F(1, 2), F(1, 2))

# traps
assert len(no_v) == CHOICES[0]
assert len(bysize[1]) + len(bysize[3]) == CHOICES[1]
assert len(pieces) + len(no_v) == CHOICES[3]
assert sorted(w for p, w in zip(pieces, where) if any(set(p) == set(T[k]) for k in no_v)) == ['left', 'right']
assert 2 * len(no_v) == CHOICES[4]

# variant: any position off the center gives the same count
for x in (F(1, 10), F(1, 4), F(3, 10), F(2, 5)):
    V = triangles(fig(x)); assert len(V) == 13
    new = [k for k in V if 'v' in k]; assert len(new) == 5 and frozenset({'v', 'd1', 'd2'}) in new
    assert (F(1, 2), F(1, 2)) in V[frozenset({'v', 'd1', 'd2'})]
print('answer 12 (C) | variant 13 | ok')
