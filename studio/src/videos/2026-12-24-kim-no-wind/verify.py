"""Verify c2-142 (bike ride with and against the wind) and every number the narration states."""
import json, os, sys
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(HERE, 'narration.json')))
CAP = {s['id']: [(N.get('captions', {}).get(t) or tts.caption(t, True)).replace('\u00a0', ' ').replace('\u2060', '') for t in s['lines']] for s in N['scenes']}
def said(scene, *parts):
    """Every part (built from computed values) is spoken in this scene."""
    text = ' '.join(CAP[scene])
    for p in parts:
        assert str(p) in text, (scene, p)
def unsaid(value, scenes):
    import re
    for s in scenes:
        assert not re.search(rf'(?<!\d){value}(?!\d)', ' '.join(CAP[s])), ('leak', value, s)

def calm(t_with, t_against):
    """No-wind time: solve own + wind = 1/t_with, own - wind = 1/t_against (path = 1)."""
    own = (F(1, t_with) + F(1, t_against)) / 2
    wind = F(1, t_with) - own
    assert own > wind > 0 and own - wind == F(1, t_against)
    return 1 / own

CH = [24, 25, 30, 48, 50]
P, Q = 20, 30
ans = calm(P, Q)
assert ans == 24 == CH[0]
# brute force: whole-minute times whose speed is equally far from both windy speeds
assert [t for t in range(1, 200) if F(1, P) - F(1, t) == F(1, t) - F(1, Q)] == [ans]
said('question', f'in {P} minutes', f'in {Q} minutes', '24, 25, 30, 48, or 50')
unsaid(24, ['intro', 'asked', 'sol1-blocks'])
N_ = 120
a, c = F(N_, P), F(N_, Q); mid = (a + c) / 2
assert N_ % P == N_ % Q == 0 and (a, c, mid, N_ / mid) == (6, 4, 5, ans)
said('sol1-blocks', f'{P} and {Q} both go into {N_}', f'{N_} blocks in {P} minutes', f'{a} blocks per minute', f'{N_} blocks in {Q} minutes', f'{c} blocks per minute')
said('sol1-middle', f'Halfway between {c} and {a} is {mid}', f'{N_} blocks at {mid} per minute', f'{ans} minutes! Choice A')
# solution 2
n1, n2 = F(60, P), F(60, Q)
assert n1 + n2 == 5 and 120 / (n1 + n2) == ans
said('sol2', f'covers {n1} trips', f'covers {n2} trips', f'{n1} plus {n2} is {n1+n2}', f'120 over {n1+n2} is {ans} minutes')
# traps
assert F(P + Q, 2) == CH[1] and Q == CH[2] and 2 * ans == CH[3] and P + Q == CH[4]
assert ans < Q and P + Q > 2 * ans
said('traps', f'average of {P} and {Q}', f'only {P} minutes', f'hurts her for {Q}', f'{ans} plus {ans}', f'{P} plus {Q}')
# variant
P2, Q2, M = 12, 36, 36
v = calm(P2, Q2); a2, c2 = F(M, P2), F(M, Q2)
assert v == 18 and (a2, c2) == (3, 1) and M / ((a2 + c2) / 2) == v and not {v, P2, Q2} & {*CH, P, Q}
said('variant', f'in {P2} minutes', f'in {Q2} minutes')
said('variant-answer', f'{P2} and {Q2} both go into {M}', f'{M} over {P2} is {a2}', f'{M} over {Q2} is just {c2} block', f'between {c2} and {a2} is {(a2+c2)/2}', f'{M} blocks at {(a2+c2)/2} per minute', f'{v} minutes!')
unsaid(18, ['variant', 'try2'])
# figures before the pause: the only drawn speeds are the schematic arrows (own 220 px, wind 100 px) in `asked`; read as a ruler they miss 24 by more than 5 minutes
for est in (F(P * (220 + 100), 220), F(Q * (220 - 100), 220)):
    assert abs(est - ans) > 5, ('ruler', est)
print('OK', ans, v)
