"""c1-918: three squares in a row, both diagonals each: 28 triangles (D). Variant: four squares = 38."""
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

q, C = bank('geometry', 'c1-918'); CH = ('question', 4)
def row(n):
    L = {'bottom': ((0, 0), (n, 0)), 'top': ((0, 1), (n, 1))}
    for i in range(n + 1): L[f'wall{i}'] = ((i, 0), (i, 1))
    for i in range(n): L[f'up{i}'] = ((i, 0), (i + 1, 1)); L[f'dn{i}'] = ((i, 1), (i + 1, 0))
    return L
def split(n):
    T = list(tris(row(n)).values()); w = lambda t: max(x for x, _ in t) - min(x for x, _ in t)
    ins = [[t for t in T if min(x for x, _ in t) >= i and max(x for x, _ in t) <= i + 1] for i in range(n)]
    wide = [t for t in T if w(t) > 1]; assert all(w(t) == 2 for t in wide) and sum(map(len, ins)) + len(wide) == len(T)
    return T, ins, wide
T, ins, wide = split(3); ans = len(T)
assert ans == 28 == C[q['correct_index']] and q['correct_index'] == 3
said('question', 2, 3); said('question', 4, *C)
small = [t for t in ins[0] if a2(t) == F(1, 2)]; half = [t for t in ins[0] if a2(t) == 1]
assert (len(small), len(half)) == (4, 4) and all(len(x) == 8 for x in ins)
said('sol1-inside', 1, 2, 1); said('sol1-inside', 2, 2, len(small)); said('sol1-inside', 4, 2, 2, len(half)); said('sol1-inside', 5, 3, len(small), len(half), len(ins[0]), 3, sum(map(len, ins)))
assert not [t for t in ins[0] if a2(t) not in (F(1, 2), 1)]                          # three small ones (area 3/2) never make a triangle
apex = lambda t, n: next(p for p in t if 0 < p[0] < n and sum(q[1] == p[1] for q in t) == 1)
tops = [t for t in wide if apex(t, 3)[1] == 1]; bots = [t for t in wide if apex(t, 3)[1] == 0]
assert {apex(t, 3) for t in wide} == {(1, 1), (2, 1), (1, 0), (2, 0)} and len(tops) == len(bots) == 2 and all(right(t) == apex(t, 3) for t in wide)
said('sol1-across', 4, len(tops), 2); said('sol1-across', 5, 2, len(bots)); said('sol1-total', 1, 24, len(wide)); said('sol1-total', 2, ans)
R3 = row(3); assert all(abs(b[0] - a[0]) == 1 for k, (a, b) in R3.items() if k[:2] in ('up', 'dn'))   # a diagonal is one square wide
assert all(sum(x[:2] in ('up', 'dn') for x in k) <= 2 for k in tris(R3)) and max(max(x for x, _ in t) - min(x for x, _ in t) for t in T) == 2
said('sol1-across', 6, 3, 1); said('sol1-across', 7, 2, 2)
# right angles: directions 0, 90, 45, 135 -> any three of the four hold a perpendicular pair
assert all({0, 90} <= set(c) or {45, 135} <= set(c) for c in combinations((0, 90, 45, 135), 3)) and None not in map(right, T)
cen = [t for t in T if right(t)[0] % 1]; rest = [t for t in T if t not in cen]; cor = [t for t in rest if t not in wide]
assert all(sum(right(t) == (F(2 * i + 1, 2), F(1, 2)) for t in cen) == 4 for i in range(3)) and len(cen) == len(cor) == 12
assert all(len({right(t) for t in x if right(t)[0] % 1 == 0}) == 4 for x in ins)      # one half square per corner of each square
said('sol2', 1, 4, 2); said('sol2', 4, 3, 4, len(cen)); said('sol2', 6, 4, 3, len(cor)); said('sol2', 7, 2, len(wide)); said('sol2', 8, len(cen), len(cor), len(wide), ans)
pairs = list(combinations(range(3), 2)); touch = [p for p in pairs if p[1] - p[0] == 1]
assert C == [24, 24 + len(tops), ans - 1, ans, 24 + 2 * len(pairs)] and len(touch) * 2 == len(wide)
for i, k in ((1, 0), (2, 1), (3, 2), (4, 4)): assert nums('traps', i)[0] == C[k]
W, wi, ww = split(4); assert len(W) == 38 and all(len(x) == 8 for x in wi) and len(ww) == 6
said('variant-answer', 1, 4, 8, 32); said('variant-answer', 2, 3); said('variant-answer', 3, 3, 2, len(ww)); said('variant-answer', 4, 32, len(ww)); said('variant-answer', 5, len(W))
no_leak(ans, ('sol1-total', 2), len(W), ('variant-answer', 5))
print('answer 28 (D) | variant 38 | ok')
