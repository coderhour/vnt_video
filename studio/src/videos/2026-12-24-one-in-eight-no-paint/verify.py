"""verify.py for amc_practice_amc8_counting_template:c1-784 (run: python3 verify.py). Every spoken number is computed here, then looked up in the captions."""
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

CH = [24, 48, 54, 64, 96]
def stats(n): p = pieces(n, n, n); return {k: p.count(k) for k in range(7)} | {'all': len(p), 'paint': sum(p)}
S = {n: stats(n) for n in range(1, 21)}
share = {n: F(S[n][0], S[n]['all']) for n in S}
assert [n for n in S if share[n] == F(1, 8)] == [4] and S[4][1] == 24 == CH[0]
assert share[1] == share[2] == 0 and all(share[n] < share[n + 1] for n in range(2, 20))   # "a longer edge keeps a bigger share"
said('question', 3, F(1, 8)); said('question', 5, *CH)
said('sol1', 4, 3, 3, 3, 27, share[3]); assert S[3][0] == 1 and share[3] < F(1, 8)
said('sol1', 5, 4, 4, 4, S[4]['all'], 2, 2, 2, S[4][0]); said('sol1', 6, 8, 64, share[4])
said('sol1', 9, 4, 4, 2, 2, 4); said('sol1', 10, 6, 4); said('sol1', 11, 6 * 4); first('24', 'sol1', 11)
assert F(1, 2) ** 3 == F(1, 8) and F(4 - 2, 4) == F(1, 2)
said('sol2', 4, 2, 2, 4); said('sol2', 5, 6, 4, 24)
# traps
assert S[4]['all'] == CH[3]; said('traps', 1, 64)
assert 6 * 3 * 3 == CH[2]; said('traps', 2, 54, 3, 3, 6, 9); said('traps', 3, 4, 2, 2, 3)
assert S[4]['paint'] == 6 * 16 == CH[4] == 1 * S[4][1] + 2 * S[4][2] + 3 * S[4][3]; said('traps', 4, 96, 6, 16)
assert S[4][2] == 12 * 2 == 24 and S[4][1] + S[4][2] == CH[1]; said('traps', 6, 48); said('traps', 7, 12, 2, 24)
# variant
assert [n for n in S if share[n] == F(64, 125)] == [10] and F(4, 5) ** 3 == F(64, 125) and F(8, 10) == F(4, 5)
assert S[5]['all'] == 125 and S[5][0] == 27                      # the cube of 125 it is not
a = S[10][1]; assert a == 384 == 6 * 64 and a not in CH
assert a not in (S[10][0], S[10][2], S[10]['all'], S[10]['paint'])   # answering another question gives another number
said('variant', 1, F(64, 125)); said('variant-answer', 1, 125, 27); said('variant-answer', 2, F(64, 125), F(4, 5), F(4, 5), F(4, 5))
said('variant-answer', 3, F(4, 5), 2, 10); said('variant-answer', 4, 10, 10, 8, 8, 64); said('variant-answer', 5, 64)
said('variant-answer', 6, a); first(a, 'variant-answer', 6)
# the drawn cubes: edges, hidden blocks and coloured cells, read from Composition.tsx
SRC = open(os.path.join(D, 'Composition.tsx')).read()
proj = {m[1]: int(m[2]) for m in re.finditer(r'const (\w+) = mkProj\((\d+), \2, \2,', SRC)}
def boxes(scene):
    """(projection edge, drawn edge, offset or None) of every gridded box, in drawing order"""
    body = SRC[SRC.index(f'const {scene}: SceneComponent'):]; body = body[:body.index('\n};')]
    return [(proj[m[1]], int(m[2]), m[3] and int(m[3])) for m in re.finditer(r'<IsoBox p=\{(\w+)\} d=\{\[(\d+), \2, \2\]\}(?: off=\{\[(\d+), \3, \3\]\})?(?=[^\n]*(?:grid|VIOL))', body)]
assert boxes('Sol1') == [(1, 1, None), (2, 2, None), (3, 3, None), (3, 1, 1), (4, 4, None), (4, 2, 1)]
assert boxes('Traps') == [(4, 4, None)] * 3 and boxes('VAnswer') == [(5, 5, None), (5, 3, 1)]
for big, small, _ in [(3, 1, 1), (4, 2, 1), (5, 3, 1)]: assert small ** 3 == S[big][0]
for e, k in re.findall(r'<PeelBox p=[^\n]*? e=\{(\d+)\} k=\{([\d.]+)\}', SRC): assert (1 - 2 * F(k) / int(e)) in (F(1, 2), F(4, 5))
assert [(int(a), int(b)) for a, b in re.findall(r'<NetFace [^\n]*?cols=\{(\d+)\} rows=\{(\d+)\}', SRC)] == [(4, 4), (2, 2), (4, 4), (10, 10), (4, 4)]
assert [int(a) for a in re.findall(r'trimFill\((\d+),', SRC)] == [4, 4, 10, 4]
def faces(c, n): return sum((v == 0) + (v == n - 1) for v in c)
for n in (4, 10):                                                # clsOf / trimFill: middle, edge, corner cells on the 3 visible faces
    for i, j in product(range(n), repeat=2):
        rim = (i in (0, n - 1)) + (j in (0, n - 1))
        for cube in ((i, j, n - 1), (i, n - 1, j), (n - 1, i, j)): assert faces(cube, n) == 1 + rim
assert "paint={['top']}" in SRC and "bi && bj ? 'corner' : bi || bj ? 'edge' : 'mid'" in SRC
print("OK: 24 (A); variant 384")
