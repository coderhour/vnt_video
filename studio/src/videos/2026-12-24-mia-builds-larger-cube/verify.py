"""verify.py for amc_practice_amc8_geometry_template:c1-675 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product, combinations
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
QID = 'amc_practice_amc8_geometry_template:c1-675'
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + QID.split(':')[0] + '.json'))['questions'] if q['id'] == QID.split(':')[1])
CH = [int(re.search(r'\d+', c).group()) for c in Q['choices']]

def nums(c): return re.findall(r'\d+/\d+|\d+[½¼]?', c.replace('AMC 8', ''))

def said(scene, line, *parts):
    """the digits in the 1-based caption line are EXACTLY these computed values, in this order"""
    assert nums(CAP[scene][line - 1]) == [str(p) for p in parts], (scene, line, parts, CAP[scene][line - 1])
    SEEN.add((scene, line))
SEEN = set()

def first(value, scene, line):
    """value is not on any caption between the choices and its reveal"""
    ids = list(CAP)
    for i in ids[ids.index('asked'):ids.index(scene) + 1]:
        for k, c in enumerate(CAP[i], 1):
            if i == scene and k >= line: return
            assert str(value) not in nums(c), ('leak', i, k, c)

def finish(*skip):
    """no caption with a digit may go unchecked"""
    for s, L in CAP.items():
        for k, c in enumerate(L, 1): assert not nums(c) or (s, k) in SEEN or (s, k) in skip, ('unchecked', s, k, c)

# question: every pair of whole edges with ratio 3/2 and 152 more cubes
fit = [(a, b) for a in range(1, 200) for b in range(a, 400) if 2 * b == 3 * a and b**3 - a**3 == 152]
assert fit == [(4, 6)]
a, b = fit[0]; X = b**3 - a**3; ans = b**3
assert ans == CH[Q['correct_index']] == 216
said('question', 3, '1½'); said('question', 4, X); said('question', 5, *CH)
# solution 1: even edges, added cubes grow
add = {e: (3 * e // 2)**3 - e**3 for e in range(2, 100, 2)}
assert list(add.values()) == sorted(add.values()) and [e for e in add if add[e] <= X] == [2, 4]
said('sol1', 2, '1½'); said('sol1', 3, 2, 2, 3)
said('sol1', 4, 3, 3, 3, 27, 2, 2, 2, 8, add[2]); assert add[2] < X
said('sol1', 5, a, a, a // 2, b); said('sol1', 6, a, a, a, a**3); said('sol1', 7, X, a**3, b, b, b); assert a**3 + X == b**3
said('sol1', 8, ans); first(ans, 'sol1', 8); said('sol1', 9, X)
# solution 2: blocks of edge a/2
blk = 3**3 - 2**3; per = X // blk; assert X % blk == 0 and per == (a // 2)**3 == 8
said('sol2', 1, 2); said('sol2', 2, '1½', 3); said('sol2', 3, 2, 2, 2, 2**3); said('sol2', 4, 3, 3, 3, 3**3, blk)
said('sol2', 5, blk, X, per); said('sol2', 6, 27, per, 27 * per); assert 27 * per == ans
# traps
assert CH == [X, ans, X * 3 // 2, 2 * X, 7**3]
said('traps', 1, X, a**3); said('traps', 2, CH[2], '1½'); said('traps', 3, '1½'); said('traps', 4, 2 * X, X); said('traps', 5, X, a**3)
r = CH[4] - X; assert 5**3 < r < 6**3
said('traps', 6, CH[4], 7, 7, 7); said('traps', 7, r, 5, 6)
# variant: ratio 5/4, 488 more
v = [(p, q) for p in range(1, 200) for q in range(p, 400) if 4 * q == 5 * p and q**3 - p**3 == 488]
assert v == [(8, 10)] and 1000 not in CH and 8**3 not in CH
vb = 5**3 - 4**3; assert 488 == vb * 8
said('variant', 1, '1¼'); said('variant', 2, 488); said('variant-answer', 1, 4, 5); said('variant-answer', 2, 4**3, 5, 5, 5, 5**3)
said('variant-answer', 3, vb, 488, vb, 488 // vb); said('variant-answer', 4, 125, 8); said('variant-answer', 5, 125 * 8); assert 125 * 8 == 10**3
first(1000, 'variant-answer', 5)
assert ans > 3 * a**3; said('recap', 2, 3)
# off-scale pre-pause figure: cubes drawn with edges 300 and 400 (true ratio 1.5), no grid
assert abs(400 / 300 - 1.5) > .1 and min(CH, key=lambda c: abs(c - X / (1 - (300 / 400)**3))) != ans
finish()
print('OK: 216 (B); variant 1000')
