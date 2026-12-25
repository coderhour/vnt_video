"""verify.py for amc_practice_amc8_counting_template:c1-781 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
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

CH = [64, 96, 125, 216, 512]
def stats(n): p = pieces(n, n, n); return {k: p.count(k) for k in range(7)} | {'all': len(p)}
S = {n: stats(n) for n in range(2, 21)}               # inside length m = n - 2
fit = [n for n in S if S[n][1] == 2 * S[n][2]]
assert fit == [2, 6] and S[2][0] == S[2][1] == S[2][2] == 0 and 0 not in CH   # n = 2 is the "zero of each" case, said in sol1 L8
assert S[6][0] == 64 == CH[0]
said('question', 5, *CH)
E = {m: S[m + 2][2] for m in range(1, 19)}; M = {m: S[m + 2][1] for m in range(1, 19)}
said('sol1', 2, 12, E[1]); said('sol1', 3, 6, M[1]); assert M[1] < 2 * E[1]
said('sol1', 4, 2, E[2], 2, 2, M[2]); assert E[2] == M[2]
said('sol1', 5, 3, E[3], 6, 9, M[3]); said('sol1', 6, 4, E[4], 6, 16, M[4]); assert M[4] == 2 * E[4]
assert F(M[2], E[2]) < F(M[3], E[3]) < 2 and all(M[m] > 2 * E[m] for m in range(5, 19)) and all(F(M[m], E[m]) == F(m, 2) for m in M)
said('sol1', 10, 4, 4, 4, 16, 4); said('sol1', 11, 4 * 16); first(64, 'sol1', 11)
assert 12 // 6 == 2 and [m for m in M if m * m == 2 * 2 * m] == [4]
said('sol2', 1, 6, 12, 2); said('sol2', 2, 2, 4); said('sol2', 4, 4, 4, 4); said('sol2', 5, 4, 4, 4, 64)
# traps
assert S[6][1] == CH[1] and S[6]['all'] == CH[3] == 6 ** 3 and (6 - 1) ** 3 == CH[2] and (6 + 2) ** 3 == CH[4]
said('traps', 1, 96); said('traps', 2, 216, 4, 2, 6); said('traps', 3, 125, 6); said('traps', 4, 5, 5, 5, 2); said('traps', 5, 512, 2, 6, 8, 8, 8)
# variant: five times, some of each kind
v = [n for n in S if S[n][2] and S[n][1] == 5 * S[n][2]]; assert v == [12]
a = S[12][0]; assert a == 1000 and a not in CH
said('variant', 1, 5); said('variant-answer', 1, 2, 5, 2, 10, 10); said('variant-answer', 2, 10, 10, 10, 10)
said('variant-answer', 3, 12, 10, S[12][2], 6, 100, S[12][1]); said('variant-answer', 5, a); first(a, 'variant-answer', 5)
print("OK: 64 (A); variant 1000")
