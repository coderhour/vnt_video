"""c1-491: rectangles in an L (column of 4, row of 3, shared corner) = 15 (C). Variant T (bar 5, column 4) = 24."""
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

q, C = bank('counting', 'c1-491'); CH = ('question', 4)
COL = {(1, y) for y in range(1, 5)}; ROW = {(x, 1) for x in range(1, 4)}; L = COL | ROW; A = rects(L); ans = len(A)
assert len(L) == 6 and ans == 15 == C[q['correct_index']] and q['correct_index'] == 2
said('intro', 1, 6); said('question', 2, 4, 3); said('question', 4, *C)
rc, rr = rects(COL), rects(ROW); both = set(rc) & set(rr)
assert set(A) == set(rc) | set(rr) and both == {(1, 1, 1, 1)}                      # every rectangle stays in one arm; the overlap is the corner
assert (2, 2) not in L                                                             # the square a corner-turning block would need
c = [sum(a[3] == h for a in rc) for h in (1, 2, 3, 4)]; r = [sum(a[2] == w for a in rr) for w in (1, 2, 3)]
said('sol1-arms', 1, 2); said('sol1-count', 1, 1, c[0], 2, c[1]); said('sol1-count', 2, 3, c[2], 4, c[3])
said('sol1-count', 3, *c, sum(c)); said('sol1-count', 4, *r, sum(r))
said('sol1-overlap', 1, len(rc), len(rr), len(rc) + len(rr)); said('sol1-overlap', 4, len(rc), len(rr), len(both)); said('sol1-overlap', 5, ans)
# solution 2: with / without the corner square
W = [a for a in A if a[:2] == (1, 1)]; up = [a for a in W if a[2] == 1]; rt = [a for a in W if a[2] > 1]; no = [a for a in A if a not in W]
s3 = rects(L - ROW); s2 = [a for a in A if a[0] > 1]; assert len(L - ROW) == 3 and len(ROW - COL) == 2 and len(no) == len(s3) + len(s2) == len(rects([(x, 1) for x in (1, 2, 3)])) + len(s2)
said('sol2', 2, *sorted(a[3] for a in up), len(up)); said('sol2', 3, *sorted(a[2] for a in rt), len(rt), len(W))
said('sol2', 4, 3, 2); said('sol2', 5, 3, len(s3), 2, sum(a[2] == 1 for a in s2), sum(a[2] == 2 for a in s2), len(s2)); said('sol2', 6, len(W), len(s3), len(s2), ans)
# traps
strip = rects([(x, 1) for x in range(1, 7)])                                       # straightened: squares 1-3 = column above the corner, 4 = corner, 5-6 = row
bend = [a for a in strip if a[0] < 4 < a[0] + a[2] - 1]
assert C == [len(rr), len(rc), ans, len(rr) + len(rc), len(strip)] and len(strip) - len(bend) == ans
said('traps', 1, C[0]); said('traps', 2, C[1]); said('traps', 3, C[3], 2); said('traps', 4, C[4], 1, 6); said('traps', 5, len(bend))
# variant: T
BAR = {(x, 4) for x in range(1, 6)}; ST = {(3, y) for y in range(1, 5)}; T = rects(BAR | ST); b, s = rects(BAR), rects(ST)
assert set(T) == set(b) | set(s) and set(b) & set(s) == {(3, 4, 1, 1)} and len(T) == 24
said('variant', 1, 5); said('variant', 2, 4); said('variant-answer', 2, *[sum(a[2] == w for a in b) for w in range(1, 6)], len(b))
said('variant-answer', 3, 4, len(s)); said('variant-answer', 4, 1, len(b), len(s), 1); said('variant-answer', 5, len(T))
no_leak(ans, ('sol1-overlap', 5), len(T), ('variant-answer', 5))
print('answer 15 (C) | variant 24 | ok')
