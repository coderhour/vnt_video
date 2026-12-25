"""two-crossed-squares: recompute the answer, every trap as spoken, and the variant; check the spoken numbers against narration.json."""
import json, math, os, re, sys
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json'))['questions'] if q['id'] == 'c1-512')
near = lambda a, b: abs(a - b) < 1e-9
def cap(scene, i): t = S[scene][i - 1]; return N['captions'].get(t) or caption(t, True)
def nums(scene, i): return [int(x) for x in re.findall(r'\d+', cap(scene, i))]
def said(scene, i, *want):
    got = nums(scene, i)
    for w in want: assert w in got, (scene, i, w, cap(scene, i))

def tris(segs):
    """segs = full straight lines of the drawing (integer endpoints). A triangle = 3 segments crossing pairwise in 3 different points."""
    from fractions import Fraction as F
    def X(s, t):
        (a, b), (c, d) = s, t; r = (b[0] - a[0], b[1] - a[1]); u = (d[0] - c[0], d[1] - c[1]); k = r[0] * u[1] - r[1] * u[0]
        if not k: return None
        p = F((c[0] - a[0]) * u[1] - (c[1] - a[1]) * u[0], k); q = F((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0], k)
        return (a[0] + p * r[0], a[1] + p * r[1]) if 0 <= p <= 1 and 0 <= q <= 1 else None
    T = set()
    for a, b, c in combinations(segs, 3):
        p = [X(a, b), X(b, c), X(a, c)]
        if None not in p and len(set(p)) == 3: T.add(frozenset(p))
    return T
area2 = lambda t: (lambda a, b, c: abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])))(*t)
box = [((0, 0), (2, 0)), ((0, 1), (2, 1)), ((0, 0), (0, 1)), ((1, 0), (1, 1)), ((2, 0), (2, 1))]
dg = [((0, 0), (1, 1)), ((0, 1), (1, 0)), ((1, 0), (2, 1)), ((1, 1), (2, 0))]
T = tris(box + dg); ans = len(T); C = [int(re.search(r'\d+', x).group()) for x in Q['choices']]
assert ans == 18 and C[Q['correct_index']] == ans and Q['correct_index'] == 4 and nums('question', 4) == C
left = [t for t in T if max(p[0] for p in t) <= 1]; right = [t for t in T if min(p[0] for p in t) >= 1]; both = [t for t in T if t not in left and t not in right]
size = lambda L: {k: sum(area2(t) * 2 == k for t in L) for k in {area2(t) * 2 for t in L}}          # 1 = one piece, 2 = half a square, 4 = giant
assert size(left) == size(right) == {1: 4, 2: 4} and size(both) == {4: 2}
assert {frozenset(t) for t in both} == {frozenset({(0, 0), (2, 0), (1, 1)}), frozenset({(0, 1), (2, 1), (1, 0)})}
said('sol1-one', 6, 8); said('sol1-both', 1, 16); said('sol1-total', 1, 16, 2); said('sol1-total', 2, ans)
# solution 2: every triangle has a right angle; sort by the longest side
by = {'diagonal': 0, 'outer': 0, 'wall': 0, 'full': 0}
for t in T:
    d = sorted(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, a, b) for a, b in combinations(t, 2)); assert d[0][0] + d[1][0] == d[2][0]
    L, a, b = d[2]; by['diagonal' if a[0] != b[0] and a[1] != b[1] else 'full' if L == 4 else 'wall' if a[0] == b[0] == 1 else 'outer'] += 1
    assert L in (1, 2, 4)                                                              # never half a diagonal (1/2)
assert by == {'diagonal': 8, 'outer': 6, 'wall': 2, 'full': 2}
said('sol2', 3, 8); said('sol2', 5, 6, 2, 8); said('sol2', 8, 8, 2, ans)
small = sum(area2(t) * 2 == 1 for t in T)
assert C[:4] == [small, small + 4, len(left) + len(right), len(left) + len(right) + 1] and len(left) == small == 8
for i in range(4): said('traps', i + 1, C[i])
V = tris(box + [d for d in dg if d != ((1, 0), (2, 1))])                                # bottom left -> top right of the right square
vl = [t for t in V if max(p[0] for p in t) <= 1]; vr = [t for t in V if min(p[0] for p in t) >= 1]
assert (len(vl), len(vr), len(V)) == (8, 2, 11) and frozenset({(0, 0), (2, 0), (1, 1)}) in V
said('variant-answer', 4, 8, 2); said('variant-answer', 5, len(V))

# only four directions, and any three of them hold a perpendicular pair
way = {(1, 0) if a[1] == b[1] else (0, 1) if a[0] == b[0] else (1, (b[1] - a[1]) // (b[0] - a[0])) for a, b in box + dg}
assert len(way) == 4 and all(any(u[0] * w[0] + u[1] * w[1] == 0 for u, w in combinations(c3, 2)) for c3 in combinations(way, 3))
assert [l for l in box + dg if min(l[0][0], l[1][0]) < 1 < max(l[0][0], l[1][0])] == box[:2]      # only the top and bottom edges pass the wall

print('OK')
