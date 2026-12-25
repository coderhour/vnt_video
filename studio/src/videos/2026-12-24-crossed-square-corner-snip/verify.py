"""c1-519: square + both diagonals + segment joining the midpoints of the left and bottom sides: 11 triangles (D). Variant: opposite corner too = 14."""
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

q, C = bank('counting', 'c1-519'); CH = ('question', 5)
OLD = {'bottom': ((0, 0), (4, 0)), 'right': ((4, 0), (4, 4)), 'top': ((0, 4), (4, 4)), 'left': ((0, 0), (0, 4)), 'up': ((0, 0), (4, 4)), 'dn': ((0, 4), (4, 0))}
NEW = {**OLD, 'cut': ((0, 2), (2, 0))}; T0, T = tris(OLD), tris(NEW); ans = len(T)
assert ans == 11 == C[q['correct_index']] and q['correct_index'] == 3
said('question', 5, *C)
quarter = [t for t in T0.values() if a2(t) == 8]; half = [t for t in T0.values() if a2(t) == 16]
assert (len(quarter), len(half), len(T0)) == (4, 4, 8)
said('sol1-old', 2, 4, len(quarter)); said('sol1-old', 3, 2, len(half)); said('sol1-old', 4, 3, len(T0)); assert {a2(t) for t in T0.values()} == {8, 16}   # never 3 quarters (24)
touch = [k for k in OLD if meet(OLD[k], NEW['cut'])]; assert set(touch) == {'left', 'bottom', 'up'}
new = {k - {'cut'}: t for k, t in T.items() if 'cut' in k}
assert set(new) == {frozenset(p) for p in combinations(touch, 2)} and len(T0) + len(new) == ans
corner = new[frozenset({'left', 'bottom'})]; tiny = [t for t in new.values() if t != corner]
assert corner == {(0, 0), (0, 2), (2, 0)} and [a2(t) * 2 for t in tiny] == [a2(corner)] * 2
said('sol1-new', 4, 2, len(touch)); said('sol1-total', 1, len(new), len(T0), len(new)); said('sol1-total', 2, ans)
# pieces: classify a fine set of sample points by which side of each line they are on (every line ends on the border, so this is exact)
sg = lambda p: (p[1] > p[0], p[0] + p[1] > 4, p[0] + p[1] > 2)
G = {}
for i in range(1, 80):
    for j in range(1, 80):
        p = (F(i, 20) + F(1, 97), F(j, 20) + F(1, 53)); G.setdefault(sg(p), []).append(p)
assert len(G) == 6
cover = {t: frozenset(s for s, P in G.items() if inside(P[len(P) // 2], t)) for t in T.values()}
for t, c in cover.items(): assert all(inside(p, t) == (s in c) for s, P in G.items() for p in P[::7])
by = {k: [t for t in cover if len(cover[t]) == k] for k in range(1, 7)}; n = [len(by[k]) for k in (1, 2, 3, 4)]
assert n == [4, 4, 2, 1] and not by[5] and not by[6]
name = lambda *xy: next(t for t in quarter if inside(xy, t))                       # quarters by a point inside them
Tq, Rq, Lq, Bq = name(2, F(7, 2)), name(F(7, 2), 2), name(F(1, 2), 2), name(2, F(1, 2))
assert set(by[1]) == {Tq, Rq, *tiny} and len(G) - len(by[1]) == 2
assert set(by[2]) == {corner, Lq, Bq, next(t for t in half if cover[t] == cover[Tq] | cover[Rq])}
assert {cover[t] for t in by[3]} == {cover[Tq] | cover[Lq], cover[Bq] | cover[Rq]} and cover[by[4][0]] == cover[Lq] | cover[Bq]
said('sol2', 1, 6); said('sol2', 2, 1, 2, 2, 4); said('sol2', 3, 2); said('sol2', 5, n[0], 1, n[1], 2); said('sol2', 6, 3, n[2]); said('sol2', 7, 4, n[3]); said('sol2', 8, *n, ans)
assert C == [len(T0), len(T0) + 1, len(T0) + len(tiny), ans, ans + 1]
said('traps', 1, C[0]); said('traps', 2, C[1], 2); said('traps', 3, C[2], 2); said('traps', 4, C[4]); said('traps', 5, len(touch), 3, len(new))
VF = {**NEW, 'cut2': ((2, 4), (4, 2))}; U = tris(VF); assert len(U) == 14 and not any({'cut', 'cut2'} <= k for k in U)
assert sum('cut2' in k for k in U) == 3
said('variant-answer', 1, 8, 3); said('variant-answer', 2, 3); said('variant-answer', 4, 8, 3, 3); said('variant-answer', 5, len(U))
no_leak(ans, ('sol1-total', 2), len(U), ('variant-answer', 5))
print('answer 11 (D) | variant 14 | ok')
