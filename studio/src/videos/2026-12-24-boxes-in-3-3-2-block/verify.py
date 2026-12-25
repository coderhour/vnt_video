"""verify.py for amc_practice_amc8_mixed_template:c1-911 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product, combinations
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
QID = 'amc_practice_amc8_mixed_template:c1-911'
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

def spans(k): return [(i, j) for i in range(k) for j in range(i + 1, k + 1)]
def count(l, w, h):
    """distinct sets of unit cubes that form a full box"""
    S = set()
    for lo in product(range(l), range(w), range(h)):
        for hi in product(range(lo[0], l), range(lo[1], w), range(lo[2], h)):
            S.add(frozenset(product(*[range(p, q + 1) for p, q in zip(lo, hi)])))
    return len(S)
ans = count(3, 3, 2); assert ans == CH[Q['correct_index']] == 108
s3, s2 = len(spans(3)), len(spans(2)); by = [sum(j - i == k for i, j in spans(3)) for k in (1, 2, 3)]
said('question', 2, 3, 3, 2); said('question', 5, *CH); said('asked', 2, 2, 2)
said('sol1', 2, 3, by[0]); said('sol1', 3, 2, by[1], 3, s3); assert by == [3, 2, 1]
said('sol1', 4, 3, s3); said('sol1', 5, 2, s2); said('sol1', 6, s3, s3, s3 * s3); said('sol1', 7, s2, s3 * s3, s2); said('sol1', 8, ans)
first(ans, 'sol1', 8); assert s3 * s3 * s2 == ans
pairs = lambda k: len(list(combinations(range(k), 2)))
said('sol2', 2, 3, 4, 2); said('sol2', 3, 2); said('sol2', 4, 1, 4, 1, 3, 4 * 3); said('sol2', 5, 12, pairs(4), 4, pairs(4)); said('sol2', 6, 3, pairs(3))
said('sol2', 7, pairs(4), pairs(4), pairs(3), ans); assert (pairs(4), pairs(3)) == (s3, s2) == (6, 3)
# traps
assert CH == [s3 * s2, s3 * s3, 3 * s3 * s2, ans, s3 * s3 * 4]
said('traps', 1, 18, s3, s2, s3); said('traps', 2, 36, s3, s3); said('traps', 3, 54, 3, s3, s2, 3); said('traps', 4, 3, 4, pairs(4), 3)
said('traps', 5, 144, 4); said('traps', 6, 2, s2)
# variant
v = count(4, 2, 3); t = [len(spans(k)) for k in (4, 2, 3)]; assert v == t[0] * t[1] * t[2] == 180 and v not in CH
said('variant', 1, 4, 2, 3); said('variant-answer', 1, 4, 4, 3, 2, 1, t[0]); said('variant-answer', 2, 2, 2, 1, t[1]); said('variant-answer', 3, 3, 3, 2, 1, t[2])
said('variant-answer', 4, *t); said('variant-answer', 5, v); first(v, 'variant-answer', 5)
said('recap', 1, 3)
finish()
print('OK: 108 (D); variant 180')
