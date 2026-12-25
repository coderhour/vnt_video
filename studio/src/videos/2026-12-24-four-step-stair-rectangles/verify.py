"""c1-905: rectangles in a 4-3-2-1 staircase = 35 (D). Variant 6-4-2 = 50. Every spoken number is recomputed."""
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
def rects(cells):
    """solid blocks (x, y, w, h) of cells; (1, 1) = bottom-left"""
    c = set(cells); X = max(x for x, _ in c); Y = max(y for _, y in c)
    return [(x, y, w, h) for x in range(1, X + 1) for y in range(1, Y + 1) for w in range(1, X + 1) for h in range(1, Y + 1)
            if all((i, j) in c for i in range(x, x + w) for j in range(y, y + h))]

q, C = bank('geometry', 'c1-905'); CH = ('question', 5)
stair = lambda rows: {(x, y) for y, n in enumerate(rows, 1) for x in range(1, n + 1)}
ROWS = [4, 3, 2, 1]; cells = stair(ROWS); A = rects(cells); ans = len(A)
assert len(cells) == 10 and ans == 35 == C[q['correct_index']] and q['correct_index'] == 3
said('intro', 1, 10, 4); said('question', 2, *ROWS); said('question', 5, *C)
H = lambda h, y=None: [a for a in A if a[3] == h and y in (None, a[1])]
byh = [len(H(h)) for h in range(1, 5)]; assert byh == [20, 10, 4, 1]
L = [sum(a[2] == w for a in H(1, 1)) for w in range(1, 5)]; assert L == [4, 3, 2, 1]
said('flat', 2, 1); said('flat', 3, 1, L[0], 2, L[1]); said('flat', 4, 3, L[2], 4, L[3], *L, sum(L))
flat = [len(H(1, y)) for y in range(1, 5)]; said("flat", 5, *flat[1:]); said('flat', 6, *flat, sum(flat))
wide = lambda h: [min(ROWS[y:y + h]) for y in range(5 - h)]                         # width of each band of h rows
assert all(min(ROWS[y:y + h]) == ROWS[y + h - 1] for h in range(1, 5) for y in range(5 - h))   # = its TOP row
b2 = [len(H(2, y)) for y in (1, 2, 3)]; b3 = [len(H(3, y)) for y in (1, 2)]
said('tall', 2, 2, *wide(2), *b2, sum(b2)); said('tall', 3, 3, *wide(3), *b3, sum(b3))
said('tall', 4, 4, byh[3]); assert H(4) == [(1, 1, 1, 4)]
said('tall', 5, *byh); said('tall', 6, ans)
# corner trick: the number of rectangles whose top-right square is (c, r) is c * r
def corner(cs, R0):
    for c, r in cs: assert sum((x + w - 1, y + h - 1) == (c, r) for x, y, w, h in R0) == c * r
corner(cells, A); said('corner', 2, 2); said('corner', 3, 3, 2); said('corner', 5, 3, 2, 6, 6); assert (3, 2) in cells
assert all((i, j) in cells for c, r in cells for i in range(1, c + 1) for j in range(1, r + 1))
col = [[c * r for r in range(1, 5) if (c, r) in cells] for c in range(1, 5)]
said('corner', 8, *col[0], sum(col[0]), *col[1], sum(col[1])); said('corner', 9, *col[2], sum(col[2]), *col[3], *map(sum, col)); said('corner', 10, ans)
# traps
assert C[:3] == [byh[0], byh[0] + byh[1], ans - 1] and C[4] == 4 * flat[0]
said('traps', 1, C[0], 1); said('traps', 2, C[1], 2); said('traps', 3, C[2], 1); said('traps', 4, C[4], 4, 10)
assert [y for y in range(4) if flat[y] == 10] == [0]
# variant
VR = [6, 4, 2]; vc = stair(VR); B = rects(vc); corner(vc, B); assert len(B) == 50
row = [[c * r for c in range(1, VR[r - 1] + 1)] for r in (1, 2, 3)]
said('variant', 1, 2, *VR); said('variant-answer', 2, *row[0], sum(row[0]))
said('variant-answer', 3, *row[1], sum(row[1]), *row[2], sum(row[2])); said('variant-answer', 4, *map(sum, row)); said('variant-answer', 5, len(B))
no_leak(ans, ('tall', 6), len(B), ('variant-answer', 5))
print('answer 35 (D) | variant 50 | ok')
