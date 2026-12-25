"""verify.py for amc_practice_amc8_counting_template:c1-769 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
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

def top(p): return sum(F(k, 6) for k in p) / len(p)   # pick a cube, then a face

CH = [F(1, 27), F(1, 9), F(1, 6), F(2, 9), F(1, 3)]
p = pieces(3, 3, 3); faces, paint = 6 * len(p), sum(p)
assert top(p) == F(paint, faces) == CH[4] and [CH.index(top(p))] == [4]
said('question', 5, *CH)
said('sol1', 2, len(p), 6, faces); said('sol1', 6, 3 * 3, 6, paint); assert 6 * 3 * 3 == paint
said('sol1', 7, f'{paint}/{faces}', faces); assert 3 * paint == faces
said('sol1', 8, CH[4]); first(CH[4], 'sol1', 8)
n = {k: p.count(k) for k in range(4)}
said('sol2', 2, n[3], 3, n[3], 3, n[3] * 3); said('sol2', 3, n[2], 2, n[2] * 2); said('sol2', 4, 6, n[1] * 1)
assert n[1] == 6 and n[0] == 1 and sum(n.values()) == 27
said('sol2', 6, n[3], n[2], n[1], len(p)); said('sol2', 7, n[3] * 3, n[2] * 2, n[1], paint)
# traps
assert top([1] * 27) == CH[2] and n[2] + n[3] > n[0] + n[1]           # one painted face each -> 1/6; "most have 2 or 3"
assert F(n[1], 27) == CH[3]; said('traps', 3, CH[3], n[1], 27)          # chance of a center cube
assert F(n[0], 27) == CH[0]; said('traps', 4, CH[0])
assert CH[1] * faces == 18 == 2 * 9; said('traps', 5, CH[1], 18, 2)
# variant: 4x4x4, bottom not painted
q = pieces(4, 4, 4, bottom=False); a = top(q)
assert a == F(5, 24) and sum(q) == 5 * 16 == 80 and 6 * len(q) == 384 and (80 // 16, 384 // 16) == (5, 24)
said('variant-answer', 1, 64, 6, 384); said('variant-answer', 2, 16, 5, 80); said('variant-answer', 3, '80/384', 16)
said('variant-answer', 4, a); first(a, 'variant-answer', 4)
print("OK: 1/3 (E); variant 5/24")
