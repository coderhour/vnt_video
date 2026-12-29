import json, os
from fractions import Fraction as F
from itertools import combinations, product
from math import gcd, comb
SCENES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']
NAR = {s['id']: ' '.join(s['lines']) for s in SCENES}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n//10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n//100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, text):
    """the narration of this scene contains this text, built from COMPUTED numbers"""
    assert text.lower() in NAR[scene].lower(), (scene, text)
def hidden(answer, scenes):
    for s in scenes: assert w(answer) not in NAR[s].lower().replace('-style', ''), (s, answer)

# amc_practice_amc8_counting_template:c1-545: crossing points of a convex hexagon's diagonals
def cross(o, a, b): return (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0])
def study(P):
    n = len(P); assert all(cross(P[i], P[(i+1)%n], P[(i+2)%n]) > 0 for i in range(n)), 'convex'
    D = [(i, j) for i, j in combinations(range(n), 2) if (j-i) % n not in (1, n-1)]
    X = {}
    for (a, b), (c, d) in combinations(D, 2):
        A, B, C, E = P[a], P[b], P[c], P[d]
        if len({a,b,c,d}) == 4 and cross(A,B,C)*cross(A,B,E) < 0 and cross(C,E,A)*cross(C,E,B) < 0:
            t = F(cross(C,E,A), cross(C,E,A)-cross(C,E,B))
            X.setdefault((A[0]+t*(B[0]-A[0]), A[1]+t*(B[1]-A[1])), []).append(((a,b),(c,d)))
    return D, X
# the figure of brief.md (px, y up): convex, no three diagonals through one point
P = [(850,330),(640,700),(270,650),(60,360),(230,60),(670,40)]
D, X = study(P); ans = len(X)
choices, ci = [9,12,15,18,20], 2
assert all(len(v) == 1 for v in X.values()) and len(D) == 9 and ans == 15 == choices[ci]
pts = [(float(a), float(b)) for a, b in X]
gap = min(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for a, b in combinations(pts, 2)); assert gap > 30, gap
said('question', ', '.join(map(w, choices[:-1])) + ', or ' + w(choices[-1]))
per = {d: sum(d in v[0] for v in X.values()) for d in D}
lon = [d for d in D if d[1]-d[0] == 3]; sho = [d for d in D if d not in lon]
assert len(lon) == 3 and len(sho) == 6 and {per[d] for d in lon} == {4} and {per[d] for d in sho} == {3}
assert 3*4 == 12 and 6*3 == 18 and sum(per.values()) == 30 == 2*ans
said('sol1-total', w(ans) + ' crossings')
assert comb(6,4) == comb(6,2) == 6*5//2 == ans and len({tuple(sorted(v[0][0]+v[0][1])) for v in X.values()}) == ans
# traps
assert len(D) == 9 and comb(6,3) == 20
for L, v in zip('AEBD', (9,20,12,18)): assert choices['ABCDE'.index(L)] == v; said('traps', f'Choice {L}, {w(v)}')
hidden(ans, ['intro','asked','try1','sol1-long','sol1-short'])
# variant: nine corners on a convex curve with no triple point
Q = [(103,74),(80,102),(43,103),(11,84),(1,50),(11,20),(40,4),(75,11),(101,38)]
DQ, XQ = study(Q); assert all(len(v) == 1 for v in XQ.values())
assert len(XQ) == comb(9,4) == 9*8*7*6//24 == 3*7*6 == 126 and 9*8//24 == 3 and 4*3*2 == 24
said('variant-answer', w(126) + ' crossings'); hidden(126, ['variant','try2'])
assert comb(5,4) == 5
split = lambda d: sorted((d[1]-d[0]-1, 5-(d[1]-d[0])))
assert all(split(d) == [2,2] and per[d] == 2*2 for d in lon) and all(split(d) == [1,3] and per[d] == 1*3 for d in sho)
# Composition.tsx draws exactly this hexagon (px = (90 + x, 848 - y)) and this nine-corner shape (y flipped)
import re
_src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
_pts = lambda name: [tuple(map(int, m)) for m in re.findall(r'\[(-?\d+), (-?\d+)\]', re.search(r'const %s: Pt\[\] = (.*)' % name, _src).group(1))]
assert _pts('P') == [(90 + x, 848 - y) for x, y in P], _pts('P')
assert all(140 <= 848 - y and 848 - y <= 830 for x, y in P) and all(150 <= 90 + x <= 1000 for x, y in P)
assert _pts('QRAW') == Q, _pts('QRAW')
_q = [(6*float(a), 6*float(b)) for a, b in XQ]  # scale 6 on screen: crossings clearly apart, nothing looks like a triple point
gapQ = min(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for a, b in combinations(_q, 2)); assert gapQ > 12, gapQ
print('OK', ans, 'C; variant 126; min gap between crossings', round(gap))
