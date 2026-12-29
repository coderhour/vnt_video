"""octagon-back-to-square: recompute the answer, every trap as spoken, and the variant; check the spoken numbers against narration.json."""
import json, math, os, re, sys
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))['questions'] if q['id'] == 'c1-516')
near = lambda a, b: abs(a - b) < 1e-9
def cap(scene, i): t = S[scene][i - 1]; return N['captions'].get(t) or caption(t, True)
def nums(scene, i): return [int(x) for x in re.findall(r'\d+', cap(scene, i))]
def said(scene, i, *want):
    got = nums(scene, i)
    for w in want: assert w in got, (scene, i, w, cap(scene, i))

q = math.sqrt(2)
def side(t):
    """bisect the cut length x of a square until the slanted cut equals t; the middle part must be t too"""
    lo, hi = 0, t
    for _ in range(100):
        x = (lo + hi) / 2; lo, hi = (x, hi) if math.hypot(x, x) < t else (lo, x)
    S = 2 * x + t; P = [(x, 0), (S - x, 0), (S, x), (S, S - x), (S - x, S), (x, S), (0, S - x), (0, x)]
    assert all(near(math.dist(P[i], P[i - 1]), t) for i in range(8))                                    # 8 equal sides
    c = (S / 2, S / 2); assert all(near(math.dist(p, c), math.dist(P[0], c)) for p in P)                    # all on one circle: regular
    return x, S
val = lambda s: (lambda m: int(m[1]) + int(m[2]) * q)(re.search(r'(\d+)\+(\d+)\\sqrt\{2\}', s))
C = [val(c) for c in Q['choices']]; x, S4 = side(4)
assert near(x, 2 * q) and near(S4, 4 + 4 * q) and near(C[Q['correct_index']], S4) and Q['correct_index'] == 1
assert cap('question', 5) + ' ' + cap('question', 6) == '4 + 2√2, 4 + 4√2, or 8 + 2√2? Or is it 8 + 4√2, or 4 + 8√2?'
assert [val(f'{a}+{b}\\sqrt{{2}}') for a, b in re.findall(r'(\d) \+ (\d)√2', cap('question', 5) + cap('question', 6))] == C
assert near(2 * x * x, 16) and near(x * x, 8); said('sol1-leg', 1, 4, 16); said('sol1-leg', 2, 16, 8)
assert cap('sol1-answer', 2) == '4 + 4√2.' and 1.4 < q < 1.5 and 9.6 < S4 < 10 and 4 + 4 * 1.5 == 10
assert near(math.hypot(4, 4), 2 * x) and near(2 * x, 4 * q)                                             # slid corners: a square of side 4, diagonal = 2 legs
assert near(4 + x, C[0]) and near(4 + 2 * (4 * q), C[4]) and near(4 + 4 + x, C[2]) and near(4 + 4 + 2 * x, C[3]) and x < 4 and near(4 / q, x)
for i, k in enumerate('AECD', 1): j = i if i < 3 else i + 1; assert cap('traps', j).startswith('Choice ' + k)
x, S6 = side(6); assert near(x * x, 18) and near(x, 3 * q) and near(S6, 6 + 6 * q); said('variant-answer', 1, 36, 18); assert cap('variant-answer', 4) == '6 + 6√2.'
# off-scale figure (brief): square 560 px, straight octagon sides 200 px (labelled), legs 180 px
assert min(C, key=lambda c: abs(c - 560 / 200 * 4)) != C[1]

# the drawn figure (constants read from Composition.tsx): regular octagon, corners complete the square
T = open(D + '/Composition.tsx').read()
SQ, LS, LQ = (int(re.search(rf'const {k} = (\d+)', T)[1]) for k in ('SQ', 'L_S', 'L_Q'))
def drawn(name, L):
    """evaluate octV / tris exactly as the scene code writes them"""
    body = re.search(rf'const {name} = .*?=> (\[.*?\n?\]);\n', T, re.S)[1]
    return eval(body, {'SQ': SQ, 'L': L})
area = lambda p: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / 2
for L in (LS, LQ):
    o, t = drawn('octV', L), drawn('tris', L)
    assert area(o) + sum(map(area, t)) == SQ * SQ                                                       # the four corners fill the square exactly
    assert all(tuple(p) in {tuple(z) for z in o} for tri in t for p in tri[1:])                         # each corner sits on an octagon cut
    assert {tuple(tri[0]) for tri in t} == {(0, 0), (SQ, 0), (SQ, SQ), (0, SQ)}
o = drawn('octV', LS); e = [math.dist(o[i], o[i - 1]) for i in range(8)]; c = [math.dist(p, (SQ / 2, SQ / 2)) for p in o]
assert max(e) - min(e) < 0.1 and max(c) - min(c) < 0.1 and abs(LS / (SQ - 2 * LS) - q / 2) < 0.001        # true scale: regular within 0.1 px
# reworded lines (sol2 L5, recap L2)
assert cap('sol2', 5) == 'Add the side of the octagon, 4, and the side of the big square is 4 + 4√2 again!' and near(4 + math.hypot(4, 4), S4)
assert cap('recap', 2) == 'Two of those legs together are the side of the octagon times √2.' and near(2 * side(4)[0], 4 * q) and near(2 * side(6)[0], 6 * q)
assert 4 * q < 4 * 1.5 == 6 and '< 1\\\\dfrac12' in T and '< 1.5' not in T                                # size check shown as the voice says it

print('OK')
