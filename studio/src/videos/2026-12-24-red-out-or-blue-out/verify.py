"""verify.py for amc_practice_amc8_mixed_template:c1-159 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product, combinations
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
QID = 'amc_practice_amc8_mixed_template:c1-159'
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

def boxes(f_red, f_blue, top=400):
    """every box (reds, blues) that fits both stories"""
    return [(r, b) for r in range(1, top) for b in range(1, top) if F(r - 1, r + b - 1) == f_red and F(r, r + b - 1) == f_blue]
S = boxes(F(1, 6), F(1, 5)); assert S == [(6, 25)]
r, b = S[0]; ans = r + b; left = ans - 1
assert ans == CH[Q['correct_index']] == 31
said('question', 3, '1/6'); said('question', 4, '1/5'); said('question', 5, *CH); said('asked', 1, 2)
said('sol1', 3, 2); said('sol1', 4, '1/6', '1/5')
mul = [k for k in range(1, 1000) if k % 6 == 0 and k % 5 == 0]
said('sol1', 5, 6, 5, *mul[:3]); said('sol1', 6, 30, '1/6', 30 // 6, '1/5', 30 // 5); assert 30 // 5 - 30 // 6 == 1
said('sol1', 7, 60, 60 // 6, 60 // 5, 60 // 5 - 60 // 6); gap = [k // 5 - k // 6 for k in mul]; assert gap == sorted(set(gap)) and gap.count(1) == 1
said('sol1', 8, left); said('sol1', 9, ans); first(ans, 'sol1', 9); said('sol1', 10, r, r - 1, left, r, left)
assert F(1, 5) == F(6, 30) and F(1, 6) == F(5, 30) and F(1, 5) - F(1, 6) == F(1, 30)
said('sol2', 1, '1/5', '1/6'); said('sol2', 2, '1/5', '6/30', '1/6', '5/30', '1/30'); said('sol2', 4, '1/30'); said('sol2', 5, 30, 30, ans)
# traps
assert CH == [b, left, ans, 6 * r, 37]
said('traps', 1, left); said('traps', 2, b, ans, r); said('traps', 3, 36, r, '1/6'); said('traps', 4, '1/6', r - 1)
said('traps', 5, 37, 36, '1/5', 36); assert 36 % 5
# variant
V = boxes(F(1, 8), F(1, 7)); assert V == [(8, 49)]
w = 56; assert sum(V[0]) == w + 1 == 57 and min(k for k in range(1, 999) if k % 56 == 0) == next(k for k in range(1, 999) if k % 8 == 0 and k % 7 == 0) == w
said('variant', 1, '1/8'); said('variant', 2, '1/7'); said('variant-answer', 2, 8, 7, w); said('variant-answer', 3, '1/8', w, w // 8, '1/7', w // 7)
said('variant-answer', 5, w + 1); first(57, 'variant-answer', 5); assert 57 not in CH
said('recap', 2, 2)
finish()
print('OK: 31 (C); variant 57')
