"""verify.py for amc_practice_amc8_number_theory_template:c1-141 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product, combinations
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
QID = 'amc_practice_amc8_number_theory_template:c1-141'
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

def divs(n):
    return sorted({d for i in range(1, int(n**.5) + 1) if n % i == 0 for d in (i, n // i)})
def cube(n): return round(n ** (1 / 3))**3 == n
M = 12**4; DV = divs(M); C = [d for d in DV if cube(d)]
assert len(C) == CH[Q['correct_index']] == 6
def expo(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
e2, e3 = expo(M, 2), expo(M, 3); assert 2**e2 * 3**e3 == M
said('question', 3, 12); said('question', 5, *CH); said('asked', 1, 12, 4); said('asked', 2, 3, 2, 2, 2, 8); said('asked', 3, 12)
said('sol1', 1, 12, 2, 2, 3); said('sol1', 2, 12, 4, e2, e3); said('sol1', 4, 3); said('sol1', 5, 3)
o2, o3 = sorted({expo(d, 2) for d in C}), sorted({expo(d, 3) for d in C})
assert max(o2) + 3 > e2 and max(o3) + 3 > e3 and len(o2) * len(o3) == len(C)
said('sol1', 6, e2, *o2, max(o2) + 3, len(o2)); said('sol1', 7, e3, *o3, max(o3) + 3, len(o3)); said('sol1', 8, len(o2), len(o3))
said('sol1', 9, len(C)); said('sol1', 10, *[3**j * 2**i for j in o3 for i in o2]); assert sorted(3**j * 2**i for j in o3 for i in o2) == C
# solution 2: roots
roots = [r for r in range(1, 100) if M % r**3 == 0]
assert roots == divs(12) and max(expo(r, 2) for r in roots) == 2 and max(expo(r, 3) for r in roots) == 1
said('sol2', 2, 3); said('sol2', 3, e2, 2); said('sol2', 4, e3, 3); said('sol2', 5, 2, 3, 12, 12); said('sol2', 6, *roots, len(roots), len(C))
# traps
assert CH[4] == len(DV) == (e2 + 1) * (e3 + 1); said('traps', 1, len(DV), e2 + 1, e3 + 1)
assert CH[3] == len(o2) * len([0, 1, 2]); said('traps', 2, 9, 3, 3, 0, 1, 2); said('traps', 3, 1, 2, 3)
lost = [d for d in C if expo(d, 2) == 6]; assert len(C) - len(lost) == CH[1] and lost == [64, 64 * 27]
said('traps', 4, 4, 6, lost[0], 64, 27)
only3 = [d for d in C if d % 2]; assert len(only3) == CH[0]; said('traps', 5, 2); said('traps', 6, *only3)
# variant
V = 18**5; VC = [d for d in divs(V) if cube(d)]
v2, v3 = sorted({expo(d, 2) for d in VC}), sorted({expo(d, 3) for d in VC}); assert len(VC) == len(v2) * len(v3) == 8 and 8 not in CH
said('variant', 1, 18); said('variant-answer', 1, 18, 2, 3, 3, 5, expo(V, 2), expo(V, 3))
said('variant-answer', 2, expo(V, 2), *v2, 6, len(v2)); said('variant-answer', 3, expo(V, 3), *v3, 12, len(v3)); assert max(v2) + 3 > expo(V, 2) and max(v3) + 3 > expo(V, 3)
said('variant-answer', 4, len(v2), len(v3)); said('variant-answer', 5, len(VC))
said('recap', 2, 3, 3); assert M == 12 * 12 * 12 * 12
finish(('intro', 1))
print('OK: 6 (C); variant 8')
