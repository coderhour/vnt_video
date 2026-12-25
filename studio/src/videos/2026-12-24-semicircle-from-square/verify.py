"""semicircle-from-square: recompute the answer, every trap as spoken, and the variant; check the spoken numbers against narration.json."""
import json, math, os, re, sys
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))['questions'] if q['id'] == 'c2-529')
near = lambda a, b: abs(a - b) < 1e-9
def cap(scene, i): t = S[scene][i - 1]; return N['captions'].get(t) or caption(t, True)
def nums(scene, i): return [int(x) for x in re.findall(r'\d+', cap(scene, i))]
def said(scene, i, *want):
    got = nums(scene, i)
    for w in want: assert w in got, (scene, i, w, cap(scene, i))

def r2(area):
    s = math.isqrt(area); assert s * s == area
    # search the center on the diameter: both top corners (0,s), (s,s) equally far only from the middle
    xs = [x / 8 for x in range(8 * s + 1) if near(x / 8 * x / 8, (s - x / 8) ** 2)]; assert xs == [s / 2]
    v = (s // 2) ** 2 + s * s; assert (s * s + (2 * s) ** 2) == 4 * v        # mirror trick: diameter squared
    return s, v
C = [int(re.search(r'\d+', x).group()) for x in Q['choices']]; s, v = r2(16); ans = v // 2
assert (s, v, ans) == (4, 20, 10) and C[Q['correct_index']] == ans and Q['correct_index'] == 1 and nums('question', 5) == C
said('triangle', 3, 4, 2); said('triangle', 4, 2, 4); said('pyth', 2, 4, 16, v); said('answer', 1, v); said('answer', 2, ans)
said('mirror', 3, s, 2 * s); said('mirror', 5, s * s, (2 * s) ** 2, 4 * v); said('mirror', 6, 4 * v, v)
assert C == [s * s // 2, ans, s * s, v, s * s + s * s]
said('traps', 1, C[0], s, s * s); said('traps', 2, 4, 2); assert 4 ** 2 + 2 ** 2 > 4 ** 2; said('traps', 3, C[2]); said('traps', 4, C[3]); said('traps', 5, C[4]); said('traps', 6, 16, 32)
s, v = r2(64); assert (s, v) == (8, 80); said('variant-answer', 1, 8, 64, 4); said('variant-answer', 2, 16, 64, v); said('variant-answer', 4, v // 2)
assert 64 == 4 * 16 and v // 2 == 4 * ans; said('variant-answer', 5, 4, ans, v // 2)
# off-scale figure (brief): square 400 px, half ellipse 420 px wide each side; the top corners stay on it and the ruler does not land on B
a = 420; h = 200 / math.sqrt(1 - (200 / a) ** 2) * 2; assert near((200 / a) ** 2 + (400 / h) ** 2, 1); assert round(h) == 455
ruler = (a / 400 * 4) ** 2 / 2; assert min(C, key=lambda c: abs(c - ruler)) == 8

print('OK')
