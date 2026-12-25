"""four-moons-square: recompute the answer, every trap as spoken, and the variant; check the spoken numbers against narration.json."""
import json, math, os, re, sys
from itertools import combinations
D = os.path.dirname(os.path.abspath(__file__)); R = D.split('/studio/')[0]
sys.path.insert(0, R + '/.claude/skills/math-explainer/scripts')
from tts import caption
N = json.load(open(D + '/narration.json')); S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))['questions'] if q['id'] == 'c1-723')
near = lambda a, b: abs(a - b) < 1e-9
def cap(scene, i): t = S[scene][i - 1]; return N['captions'].get(t) or caption(t, True)
def nums(scene, i): return [int(x) for x in re.findall(r'\d+', cap(scene, i))]
def said(scene, i, *want):
    got = nums(scene, i)
    for w in want: assert w in got, (scene, i, w, cap(scene, i))

from fractions import Fraction as F
def solve(a, b):
    """all areas as (rational, coefficient of pi)"""
    d2 = a * a + b * b; r2 = F(d2, 4); halves = 2 * F(a * a, 4) / 2 + 2 * F(b * b, 4) / 2
    assert halves == r2                                    # circle = half circles
    return d2, r2, halves, a * b
def crescents(a, b, n=1500):
    """numeric: points in an outward half circle but outside the circle, by midpoint columns"""
    R = math.hypot(a, b) / 2; tot = 0
    for w, h in ((a, b), (b, a)):                          # half circle on a side of length w, h/2 from the center
        for i in range(n):
            x = -w / 2 + w * (i + .5) / n; tot += 2 * (h / 2 + math.sqrt(w * w / 4 - x * x) - math.sqrt(R * R - x * x)) * w / n
            assert h / 2 + math.sqrt(w * w / 4 - x * x) >= math.sqrt(R * R - x * x) - 1e-12       # cap inside its half circle
    return tot
d2, r2, halves, ans = solve(6, 6); C = [int(re.search(r'\d+', x).group()) for x in Q['choices']]
assert (d2, r2, halves, ans) == (72, 18, 18, 36) and abs(crescents(6, 6) - ans) < .02 and C[Q['correct_index']] == ans and Q['correct_index'] == 2
assert nums('question', 5) == C
said('sol1-circle', 2, d2); said('sol1-circle', 3, d2, 18); said('sol1-circle', 4, 18); said('sol1-halves', 1, 6, 3, 9); said('sol1-halves', 2, 2 * 9); said('sol1-answer', 2, ans)
# solution 2: cap = slice - triangle = (4.5 pi) - 9; crescent = half circle - cap
slice_, tri, half = F(18, 4), F(36, 4), F(9, 2); assert slice_ == half == F(9, 2) and tri == 9 and 4 * tri == ans
said('sol2', 2, 18); said('sol2', 3, 9); said('sol2', 4, 9); said('sol2', 5, 9, ans)
assert C == [ans // 4, ans // 2, ans, ans * 3 // 2, ans * 2] and C[4] == d2
said('traps', 1, C[0]); said('traps', 2, C[1]); said('traps', 3, C[4]); said('traps', 4, C[3])
d2, r2, halves, v = solve(12, 16); assert (d2, r2, v) == (400, 100, 192) and 6 * 6 + 8 * 8 == r2 and abs(crescents(12, 16) - v) < .1
said('variant-answer', 1, 144, 256, d2); said('variant-answer', 2, 20, 10, 100); said('variant-answer', 3, 6, 8); said('variant-answer', 4, 36, 64, 100); said('variant-answer', 5, 12, 16); said('variant-answer', 6, v)

print('OK')
