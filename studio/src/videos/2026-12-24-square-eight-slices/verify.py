"""c1-907: square + both diagonals + both midlines: 16 triangles (D). Variant: half a diagonal erased = 10."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
def cap(sc, i): t = S[sc][i - 1]; return N.get('captions', {}).get(t) or caption(t, True)
WORDS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8}
def toks(sc, i):
    """numbers of the caption in order: (value, optional) - a number still spelled as a word ("this one") may be skipped"""
    return [(int(w), False) if w.isdigit() else (WORDS[w], True) for w in re.findall(r'\d+|[a-z]+', cap(sc, i).lower().replace('amc 8', '')) if w.isdigit() or w in WORDS]
def nums(sc, i): return [v for v, _ in toks(sc, i)]
def said(sc, i, *want):
    """the line says exactly these numbers in this order"""
    def ok(t, w): return not w if not t else (bool(w) and t[0][0] == w[0] and ok(t[1:], w[1:])) or (t[0][1] and ok(t[1:], w))
    assert ok(toks(sc, i), list(want)), (sc, i, nums(sc, i), want, cap(sc, i))
def bank(name, qid):
    q = next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{name}_template.json'))['questions'] if q['id'] == qid)
    return q, [int(re.search(r'\d+', c).group()) for c in q['choices']]
def no_leak(ans, first, var, vfirst):
    """answers only show up at their reveal (the read-aloud of the choices excepted)"""
    L = [(s['id'], i + 1) for s in N['scenes'] for i in range(len(s['lines']))]
    for x in L[:L.index(first)]: assert x == CH or ans not in nums(*x), ('leak', x)
    a = L.index(('variant', 1))
    for x in L[a:L.index(vfirst)]: assert var not in nums(*x), ('variant leak', x)
    assert nums(*first) == [ans] and nums(*vfirst) == [var]
def meet(s, t):
    (a, b), (c, d) = s, t; r = (b[0] - a[0], b[1] - a[1]); u = (d[0] - c[0], d[1] - c[1]); k = r[0] * u[1] - r[1] * u[0]
    if not k: return None
    p = F((c[0] - a[0]) * u[1] - (c[1] - a[1]) * u[0]) / k; q = F((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / k
    return (a[0] + p * r[0], a[1] + p * r[1]) if 0 <= p <= 1 and 0 <= q <= 1 else None
def tris(L):
    """L = {name: full straight segment}. Triangle = 3 segments crossing in 3 different points. -> {names: corners}"""
    T = {}
    for t in combinations(L, 3):
        p = [meet(L[a], L[b]) for a, b in combinations(t, 2)]
        if None not in p and len(set(p)) == 3: T[frozenset(t)] = frozenset(p)
    return T
def a2(t): a, b, c = t; return abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]))   # twice the area
def inside(p, t):
    a, b, c = t; s = [(v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]) for u, v in ((a, b), (b, c), (c, a))]
    return all(k > 0 for k in s) or all(k < 0 for k in s)
def right(t):
    """the corner with the right angle, or None"""
    for v in t:
        p, q = [x for x in t if x != v]
        if (p[0] - v[0]) * (q[0] - v[0]) + (p[1] - v[1]) * (q[1] - v[1]) == 0: return v
def cx(p): return (sum(x for x, _ in p) / F(len(p)), sum(y for _, y in p) / F(len(p)))

q, C = bank('geometry', 'c1-907'); CH = ('question', 5)
BOX = {'bottom': ((0, 0), (2, 0)), 'right': ((2, 0), (2, 2)), 'top': ((0, 2), (2, 2)), 'left': ((0, 0), (0, 2))}
MID = {'v': ((1, 0), (1, 2)), 'h': ((0, 1), (2, 1))}; DIA = {'up': ((0, 0), (2, 2)), 'dn': ((0, 2), (2, 0))}
FULL = {**BOX, **MID, **DIA}; T = tris(FULL); ans = len(T)
assert ans == 16 == C[q['correct_index']] and q['correct_index'] == 3
said('intro', 1, 4); said('question', 5, *C)
# slices around the center, in order: a slice = center + two neighbouring rim points
rim = [(0, 0), (1, 0), (2, 0), (2, 1), (2, 2), (1, 2), (0, 2), (0, 1)]; O = (1, 1)
sl = [cx([O, rim[i], rim[(i + 1) % 8]]) for i in range(8)]
cover = {t: frozenset(i for i in range(8) if inside(sl[i], t)) for t in T.values()}
by = {k: [t for t in cover if len(cover[t]) == k] for k in range(1, 9)}
assert {k: len(v) for k, v in by.items() if v} == {1: 8, 2: 4, 4: 4} and all(a2(t) == k for k in by for t in by[k])
for k in (1, 2, 4):                                                                # always neighbours in a run around the center
    assert all(any(cover[t] == frozenset((i + j) % 8 for j in range(k)) for i in range(8)) for t in by[k])
# two neighbours i, i+1 share the spoke to rim[i+1]: corner = half diagonal -> square, midpoint = half midline -> triangle
for i in range(8):
    shared = rim[(i + 1) % 8]; tri = any(cover[t] == {i, (i + 1) % 8} for t in by[2]); assert tri == (1 in shared)
for t in by[2]: assert max((a[0]-b[0])**2 + (a[1]-b[1])**2 for a, b in combinations(t, 2)) == 4 and sum(p in rim[::2] for p in t) == 2
def corners(run):                                                                  # corners of the outline of k slices in a row
    P = [O] + run; n = len(P)
    return sum((P[i][0]-P[i-1][0]) * (P[(i+1) % n][1]-P[i][1]) != (P[i][1]-P[i-1][1]) * (P[(i+1) % n][0]-P[i][0]) for i in range(n))
assert all(corners([rim[(i + j) % 8] for j in range(4)]) == 4 for i in range(8))   # three slices: always four corners
assert sorted(corners([rim[(i + j) % 8] for j in range(5)]) for i in range(8)) == [3] * 4 + [4] * 4
assert max(map(a2, T.values())) == 4 and all({'up', 'dn'} & k for k, t in T.items() if a2(t) == 4)
n1, n2, n4 = len(by[1]), len(by[2]), len(by[4])
said('sol1-slices', 1, 4, 8); said('sol1-slices', 2, n1); said('sol1-two', 1, 2); said('sol1-two', 4, 1, n2); said('sol1-big', 1, 3, 4)
said('sol1-big', 2, 4); said('sol1-big', 3, 2, 2, n4); said('sol1-total', 1, n1, n2, n4); said('sol1-total', 2, ans)
# right angles
assert all({0, 90} <= set(c) or {45, 135} <= set(c) for c in combinations((0, 90, 45, 135), 3)) and None not in map(right, T.values())
at = lambda p: sum(right(t) == p for t in T.values())
cor, mid, cen = [at(p) for p in rim[::2]], [at(p) for p in rim[1::2]], at(O)
assert cor == [1] * 4 and mid == [2] * 4 and cen == 4 and sum(cor) + sum(mid) + cen == ans
assert all({'up', 'dn'} < k for k, t in T.items() if right(t) == O) and all(a2(t) == 1 for t in T.values() if right(t) in rim[1::2])
said('sol2', 1, 4, 2); said('sol2', 3, 1, 4); said('sol2', 4, 2, 1); said('sol2', 5, 4, 2, sum(mid)); said('sol2', 6, 2, cen); said('sol2', 8, sum(cor), sum(mid), cen, ans)
# traps
sq = 4; assert C == [n1, n1 + n2, n1 + n2 + 2, ans, ans + sq]
for i, k in ((1, 0), (2, 1), (3, 2), (4, 4)): assert nums('traps', i)[0] == C[k]
# variant
VF = {**BOX, **MID, 'half': ((0, 0), (1, 1)), 'dn': DIA['dn']}; U = list(tris(VF).values()); s = [[t for t in U if a2(t) == k] for k in (1, 2, 4)]
assert [len(x) for x in s] == [6, 2, 2] and len(U) == 10 and set(U) < set(T.values())
assert {frozenset({(0, 0), (0, 2), O}), frozenset({(0, 0), (2, 0), O})} == set(s[1])  # left and bottom
assert all({(0, 2), (2, 0)} < t for t in s[2])                                      # the other diagonal
said('variant-answer', 1, 2, 1, 6); said('variant-answer', 2, 2, 2); said('variant-answer', 3, 2); said('variant-answer', 4, 6, 2, 2); said('variant-answer', 5, len(U))
no_leak(ans, ('sol1-total', 2), len(U), ('variant-answer', 5))
print('answer 16 (D) | variant 10 | ok')
