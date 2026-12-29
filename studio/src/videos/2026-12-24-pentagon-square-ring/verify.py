"""pentagon-square-ring: recompute the answer, every trap as spoken, and the variant; check the spoken numbers against narration.json."""
import json, math, os, re, sys
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))['questions'] if q['id'] == 'c1-129')
near = lambda a, b: abs(a - b) < 1e-9
def cap(scene, i): t = S[scene][i - 1]; return N['captions'].get(t) or caption(t, True)
def nums(scene, i): return [int(x) for x in re.findall(r'\d+', cap(scene, i))]
def said(scene, i, *want):
    got = nums(scene, i)
    for w in want: assert w in got, (scene, i, w, cap(scene, i))

def shape(n):
    """regular n-gon side 1, squares outward: outer corners in order, and all numeric angles"""
    r = .5 / math.sin(math.pi / n); P = [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n)) for k in range(n)]; out = []
    for k in range(n):
        a, b = P[k], P[(k + 1) % n]; dx, dy = b[0] - a[0], b[1] - a[1]          # counterclockwise: outward = (dy, -dx)
        out += [(a[0] + dy, a[1] - dx), (b[0] + dy, b[1] - dx)]
    return P, out
def ang(a, o, b):
    u = (a[0] - o[0], a[1] - o[1]); v = (b[0] - o[0], b[1] - o[1])
    return math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v)))
def solve(n):
    P, o = shape(n); A = [ang(o[i - 1], o[i], o[(i + 1) % len(o)]) for i in range(len(o))]
    assert len(o) == 2 * n and all(abs(a - A[0]) < 1e-6 for a in A)
    corner = 180 * (n - 2) // n; gap = 360 - corner - 90 - 90; base = (180 - gap) // 2
    assert abs(ang(o[1], P[1], o[2]) - gap) < 1e-6 and abs(ang(P[1], o[1], o[2]) - base) < 1e-6      # the gap triangle, measured
    assert abs(A[0] - (90 + base)) < 1e-6 and (2 * n - 2) * 180 == 2 * n * (90 + base)               # both solutions
    return corner, gap, base, 90 + base
c, g, b, ans = solve(5)
C = [int(re.search(r'\d+', x).group()) for x in Q['choices']]
assert (c, g, b, ans) == (108, 72, 54, 144) and C[Q['correct_index']] == ans and Q['correct_index'] == 3
assert nums('question', 5) == C
said('sol1-corner', 3, 3, 180, 3 * 180, c); said('sol1-gap', 2, c, 90); said('sol1-gap', 3, 360, c, 90, g); said('sol1-base', 2, 180, g, 180 - g)
said('sol1-base', 3, 180 - g, b); said('sol1-answer', 2, 90, b); said('sol1-answer', 3, ans)
said('sol2', 5, 8, 180, 8 * 180); assert 8 * 180 / 10 == ans; said('sol2', 6, ans)
traps = {'A': c, 'C': 45 + 90, 'B': 90 + g // 2, 'E': 90 + g}
assert {k: C['ABCDE'.index(k)] for k in traps} == traps
said('traps', 1, traps['A']); said('traps', 2, traps['C'], 45, 90); said('traps', 4, traps['B'], g, g // 2); said('traps', 5, traps['E'], g, 90); said('traps', 6, b)
c, g, b, v = solve(6); assert (c, g, b, v) == (120, 60, 60, 150)
said('variant-answer', 1, 4 * 180, c); said('variant-answer', 2, 360, c, 90, g); said('variant-answer', 3, 180 - g, b, 90); said('variant-answer', 4, v)

# solution 2: a 72 degree turn and a left-right flip each map the ten outer corners onto themselves; together they reach every corner from one
P5, o = shape(5); rot = lambda p, t: (p[0] * math.cos(t) - p[1] * math.sin(t), p[0] * math.sin(t) + p[1] * math.cos(t))
idx = lambda p: next(i for i, q in enumerate(o) if math.dist(p, q) < 1e-9)                 # fails if a corner misses
o = [rot(p, math.pi / 2) for p in o]; turn = [idx(rot(p, 2 * math.pi / 5)) for p in o]; flip = [idx((-p[0], p[1])) for p in o]
reach = {0}
while True:
    new = reach | {turn[i] for i in reach} | {flip[i] for i in reach}
    if new == reach: break
    reach = new
assert len(reach) == 10 and any(flip[i] == i + 1 and i % 2 == 0 for i in range(10))          # one square's two outer corners swap
fan = lambda n: len([k for k in range(1, n - 1)]); assert (fan(5), fan(10), fan(6)) == (3, 8, 4)   # triangles from one corner

# the drawn figures: regular polygon, true squares on its sides, nothing overlaps (separating-axis test)
def apart(A, B):
    for X in (A, B):
        for p, q in zip(X, X[1:] + X[:1]):
            n = (p[1] - q[1], q[0] - p[0]); a, b = ([v[0] * n[0] + v[1] * n[1] for v in Y] for Y in (A, B))
            if max(a) <= min(b) + 1e-9 or max(b) <= min(a) + 1e-9: return True
    return False
for n in (5, 6):
    P, o = shape(n); sq = [[P[k], P[(k + 1) % n], o[2 * k + 1], o[2 * k]] for k in range(n)]
    assert all(near(math.dist(P[k], P[(k + 1) % n]), 1) and near(ang(P[k - 1], P[k], P[(k + 1) % n]), 180 - 360 / n) for k in range(n))
    assert all(near(math.dist(s[i], s[(i + 1) % 4]), 1) and near(ang(s[i - 1], s[i], s[(i + 1) % 4]), 90) for s in sq for i in range(4))
    assert all(apart(s, P) for s in sq) and all(apart(a, b) for a, b in combinations(sq, 2))
# cues: "sixty" is also in "three hundred sixty", so the gap's 60 must wait for the second one
W = [w for w, _ in json.load(open(D + '/words.json'))['variant-answer:1']]; assert W.count('sixty') == 2 and W.index('leaves') < len(W) - 1 - W[::-1].index('sixty')

print('OK')
