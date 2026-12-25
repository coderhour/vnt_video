"""verify.py for amc_practice_amc8_counting_template:c1-765 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import product, combinations
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(D, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
QID = 'amc_practice_amc8_counting_template:c1-765'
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

def pieces(n):
    """cube by cube: (bare, exactly one painted face)"""
    p = [sum((v == 0) + (v == n - 1) for v in c) for c in product(range(n), repeat=3)]
    return p.count(0), p.count(1)
P = {n: pieces(n) for n in range(1, 21)}
tie = [n for n in P if P[n][0] == P[n][1]]
assert tie == [1, 2, 8] and P[1] == P[2] == (0, 0) and not {1, 8} & set(CH)      # tiny cubes: sol1 L10
assert all(P[n] == ((n - 2)**3, 6 * (n - 2)**2) for n in range(2, 21))           # one layer per side
n = 8; m = n - 2; ans = n**3
assert ans == CH[Q['correct_index']] == 512
said('question', 2, 6); said('question', 5, *CH); said('asked', 2, 2)
said('sol1', 6, 6, 6); said('sol1', 7, m, n); said('sol1', 8, n, n, n * n, n); said('sol1', 9, ans); first(ans, 'sol1', 9); said('sol1', 10, 1, 2)
# solution 2: every choice is a cube
E = [round(c ** (1 / 3)) for c in CH]; assert [e**3 for e in E] == CH
said('sol2', 1, *E); said('sol2', 2, 2)
said('sol2', 3, 4, *P[4], 5, *P[5]); said('sol2', 4, 6, *P[6], 7, *P[7])
said('sol2', 5, 8, 6, 6, 6, 6, 36, P[8][0]); assert P[8] == (6**3, 6 * 36)
assert [e for e in E if P[e][0] == P[e][1]] == [8]; said('sol2', 6, 8, 8**3)
# traps
assert CH[2] == P[8][0] and CH[3] == (m + 1)**3 and P[4][1] == 3 * P[4][0] and P[5][1] == 2 * P[5][0]
said('traps', 1, 216); said('traps', 2, 343, 6); said('traps', 3, 2); said('traps', 4, 64, 3); said('traps', 5, 125)
# variant: twice as many bare, some of each kind
v = [k for k in P if P[k][1] and P[k][0] == 2 * P[k][1]]; assert v == [14] and all((k - 2)**3 != 12 * (k - 2)**2 for k in range(15, 1000))
said('variant-answer', 1, 6); said('variant-answer', 2, 12, 12); said('variant-answer', 3, 14); said('variant-answer', 4, 14, 14, 14 * 14, 14)
said('variant-answer', 5, 14**3); first(14**3, 'variant-answer', 5); assert 14**3 == 2744 and 2744 not in CH
said('recap', 2, 2)
finish()
print('OK: 512 (E); variant 2744')
