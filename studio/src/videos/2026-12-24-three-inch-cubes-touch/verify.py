"""c1-544: box 2 x 3 x 4 feet inside, 3-inch cubes: how many touch a side? 696. Variant: 1 x 2 x 3 feet, 4-inch cubes."""
import re
from itertools import product

import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
_L = {s['id']: s['lines'] for s in _n['scenes']}


def said(scene, i, *bits):
    """Every computed value must be in the shown caption of that line (numbers converted by the shared caption code)."""
    import sys
    sys.path.insert(0, '/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts')
    import tts
    t = _L[scene][i]; c = _n['captions'].get(t) or tts.caption(t, True)
    for b in bits:
        assert re.search(r'(?<![\d/])' + re.escape(str(b)) + r'(?![\d/])', c), (scene, i, b, c)


CH = [381, 696, 832, 840, 1536]; CORRECT = 1


def count(feet, inch):
    d = [f * 12 // inch for f in feet]; assert all(f * 12 % inch == 0 for f in feet)
    sides = [sum((x == 0) + (x == n - 1) for x, n in zip(c, d)) for c in product(*map(range, d))]
    return d, len(sides), sum(s > 0 for s in sides), sum(sides), max(sides)


d, tot, touch, faces, mx = count((2, 3, 4), 3); hid = tot - touch; a, b, c = d
assert touch == CH[CORRECT] == 696 and mx == 3
said('question', 1, 2, 3, 4); said('question', 2, 3); said('question', 4, *CH)
said('sol1-total', 0, 12, 12 // 3); said('sol1-total', 1, a, b, c); said('sol1-total', 2, a, b, a * b, c, tot)
said('sol1-inside', 2, a, a-2, b, b-2, c, c-2); assert (a-2)*(b-2)*(c-2) == hid; said('sol1-inside', 3, a-2, b-2, c-2, hid)
said('sol1-inside', 4, tot, hid); said('sol1-inside', 5, touch)
caps_, long_, short_ = 2*a*b, 2*b*(c-2), 2*(a-2)*(c-2); assert caps_ + long_ + short_ == touch
said('sol2', 1, a*b, caps_); said('sol2', 2, c-2); said('sol2', 3, b, c-2, long_); said('sol2', 4, a-2); said('sol2', 5, a-2, c-2, short_); said('sol2', 6, caps_, long_, short_, touch)
# traps
assert faces == CH[2]; said('traps', 0, faces); assert hid == CH[3]; said('traps', 2, hid); assert tot == CH[4]; said('traps', 3, tot)
w = (a-1)*(b-1)*(c-1); assert tot - w == CH[0]; said('traps', 4, CH[0]); said('traps', 5, a-1, b-1, c-1, w, CH[0])
# variant
d, tot, touch, *_ = count((1, 2, 3), 4); assert d == [3, 6, 9] and touch == 134
said('variant', 0, 2, 3); assert 'four-inch cubes' in _L['variant'][1]
said('variant-answer', 0, 3, 6, 9); said('variant-answer', 1, 18, 9, tot); said('variant-answer', 2, 1, 4, 7, tot - touch); said('variant-answer', 3, tot, tot - touch); said('variant-answer', 4, touch)


def near(px, cube):                                            # pre-pause box, off scale: cubes counted with the drawn cube
    n = [round(p / cube) for p in px]; t = n[0]*n[1]*n[2]; return t - (n[0]-2)*(n[1]-2)*(n[2]-2)


v = near((300, 340, 380), 60); assert min(CH, key=lambda c: abs(c - v)) != 696, v
v = near((280, 320, 360), 50); assert abs(v - 134) > 15, v
# added by the checker
# sol2 piece by piece on the real cubes, each cube once; trap C: an edge cube is counted twice, a corner cube 3 times
A, B, C = 8, 12, 16; allc = set(product(range(A), range(B), range(C)))
slabs = {p for p in allc if p[2] in (0, C-1)}; lw = {p for p in allc - slabs if p[0] in (0, A-1)}; sw = {p for p in allc - slabs - lw if p[1] in (0, B-1)}
assert (len(slabs), len(lw), len(sw)) == (192, 336, 168)
faces_of = lambda p: sum(x in (0, n-1) for x, n in zip(p, (A, B, C)))
assert faces_of((0, 0, 5)) == 2 and faces_of((0, 0, 0)) == 3 and sum(faces_of(p) == 3 for p in allc) == 8
print('OK: 696; variant 134')
