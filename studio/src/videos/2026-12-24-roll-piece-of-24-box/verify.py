"""verify.py for amc_practice_amc8_mixed_template:c1-909 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}

def said(scene, line, *parts):
    """the 1-based caption line holds every computed part, as whole numbers, in this order"""
    c, pos = CAP[scene][line - 1], 0
    for p in parts:
        m = re.search(r'(?<![\d/])' + re.escape(str(p)) + r'(?![\d/])', c[pos:])
        assert m, (scene, line, p, c)
        pos += m.end()

def first(value, scene, line):
    """value is not on any caption between the choices and its reveal"""
    ids = list(CAP)
    for i in ids[ids.index('asked'):ids.index(scene) + 1]:
        for k, c in enumerate(CAP[i], 1):
            if i == scene and k >= line: return
            assert not re.search(r'(?<![\d/])' + re.escape(str(value)) + r'(?![\d/])', c), ('leak', i, k, c)

def pieces(*box, bottom=True):
    """painted-face count of every unit cube, cube by cube"""
    return [sum((v == 0 and (bottom or a != 2)) + (v == s - 1) for a, (v, s) in enumerate(zip(c, box)))
            for c in product(*map(range, box))]

def top(p): return sum(F(k, 6) for k in p) / len(p)

CH = [F(1, 4), F(1, 3), F(13, 36), F(5, 12), F(1, 2)]
p = pieces(2, 3, 4); faces, paint = 6 * len(p), sum(p)
assert top(p) == F(paint, faces) == CH[2] and CH.count(top(p)) == 1
said('question', 5, *CH)
said('sol1', 1, len(p), 6, faces); said('sol1', 3, faces)
s = [2 * 3, 2 * 4, 3 * 4]
said('sol1', 5, s[0], s[1], s[2]); said('sol1', 6, *s, sum(s), 2 * sum(s)); assert 2 * sum(s) == paint
said('sol1', 7, f'{paint}/{faces}', 4); assert (paint // 4, faces // 4) == (13, 36) and paint % 4 == faces % 4 == 0
said('sol1', 8, CH[2]); first(CH[2], 'sol1', 8)
# solution 2: painted share of the faces that point along each axis, by brute force
def share(axis, box):
    t = [(c[axis] == 0) + (c[axis] == box[axis] - 1) for c in product(*map(range, box))]
    return F(sum(t), 2 * len(t))
sh = [share(a, (2, 3, 4)) for a in range(3)]
assert sh == [F(1, 2), F(1, 3), F(1, 4)] and sum(sh) == F(13, 12) and sum(sh) / 3 == CH[2]
said('sol2', 3, 2 * 4, 2, '2/8', sh[2]); said('sol2', 4, 3, 2 * 3, 2, sh[1]); said('sol2', 5, 2, 2 * 2, 2, sh[0])
said('sol2', 7, *sh, *[int(12 * x) for x in sh], sum(sh)); said('sol2', 8, 3, CH[2])
# traps
n = {k: p.count(k) for k in range(4)}
assert n == {0: 0, 1: 4, 2: 12, 3: 8}
assert top([3] * 24) == CH[4]; said('traps', 1, CH[4], 3); said('traps', 2, n[3], len(p))
assert top([2] * 24) == CH[1] < CH[2]; said('traps', 3, CH[1], 2); said('traps', 4, n[3], n[1], CH[1])
left = 2 * (s[0] + s[2]); assert F(left, faces) == CH[0]; said('traps', 5, CH[0], f'{left}/{faces}')
over = 2 * (s[0] + s[2] + s[2]); assert F(over, faces) == CH[3]; said('traps', 6, CH[3]); said('traps', 7, over, over - paint)
# variant 2x2x5
q = pieces(2, 2, 5); a = top(q)
assert a == F(2, 5) == F(48, 120) and sum(q) == 48 and 6 * len(q) == 120 and (48 // 24, 120 // 24) == (2, 5)
assert a == sum(share(i, (2, 2, 5)) for i in range(3)) / 3
said('variant', 1, 2, 2, 5, len(q)); said('variant-answer', 1, 20, 6, 120); said('variant-answer', 2, 2, 4, 2 * 4)
said('variant-answer', 3, 4, 10, 40, 48); said('variant-answer', 4, '48/120', 24)
said('variant-answer', 5, a); first(a, 'variant-answer', 5)
print("OK: 13/36 (C); variant 2/5")
