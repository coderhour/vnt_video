"""Verify c2-080 (moving walkway) and every number the narration states."""
import json, os, sys
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(HERE, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
def said(scene, *parts):
    """Every part (built from computed values) is spoken in this scene."""
    text = ' '.join(CAP[scene])
    for p in parts:
        assert str(p) in text, (scene, p)
def unsaid(value, scenes):
    import re
    for s in scenes:
        assert not re.search(rf'(?<!\d){value}(?!\d)', ' '.join(CAP[s])), ('leak', value, s)

def still(t_with, t_against, length):
    """Belt speed and standing time for any pretend length."""
    a, c = F(length, t_with), F(length, t_against)
    belt = (a - c) / 2
    walk = (a + c) / 2
    assert walk > belt > 0 and length / (walk + belt) == t_with and length / (walk - belt) == t_against
    return a, c, walk, belt, length / belt

CH = [45, 60, 90, 120, 180]
P, Q = 30, 90
assert len({still(P, Q, L)[4] for L in range(1, 500)}) == 1          # the length doesn't matter
a, c, walk, belt, ans = still(P, Q, 90)
assert (a, c, walk, belt, ans) == (3, 1, 2, 1, 90) and ans == CH[2]
# independent brute force: the only whole-second standing time that fits both walks
fits = [t for t in range(1, 1000) if F(1, P) - F(1, t) == F(1, Q) + F(1, t)]
assert fits == [ans]
said('question', f'in {P} seconds', f'takes {Q} seconds', ', '.join(map(str, CH[:4])) + f', or {CH[4]}')
said('sol1-speeds', f'{P} and {Q} both go into 90', f'{a} feet per second', 'one foot per second')
said('sol1-gap', f'{a} minus one, is {a-c} feet per second', f'Half of {a-c} is one', f'{ans} seconds! Choice C')
assert still(P, Q, 180)[:4] == tuple(2 * v for v in (a, c, walk, belt)) and still(P, Q, 180)[4] == ans
assert not any(k in ' '.join(CAP['sol1-gap'][:-2]) for k in ('90 seconds',))
# solution 2: lengths covered in 90 s each way
L1, L2 = F(90, P), F(90, Q)
assert (L1, L2, (L1 - L2) / 2) == (3, 1, 1)
said('sol2', f'covers {L1} lengths', 'just one length', f'gap is {L1-L2} lengths')
# traps
assert 90 / (a - c) == CH[0]            # gap not halved
assert F(P + Q, 2) == CH[1] and P + Q == CH[3]
assert 2 * F(90, CH[1]) == 3 != a - c      # standing time 60 would need a gap of 3, not 2
half2 = (a - c) / 4
assert 90 / half2 == CH[4] and half2 == F(1, 2) and 2 * half2 == 1 != a - c
said('traps', f'90 feet at {a-c} feet per second is {CH[0]} seconds', f'average of {P} and {Q}', f'{P} plus {Q}')
# variant
a2, c2, w2, b2, v = still(20, 100, 100)
assert (a2, c2, w2, b2, v) == (5, 1, 3, 2, 50) and v not in CH
said('variant', 'takes 20 seconds', '100 seconds against')
said('variant-answer', f'100 over 20 is {a2} feet', f'{a2} minus one, is {a2-c2}', f'{b2} feet per second', f'{v} seconds')
unsaid(50, ['variant', 'try2'])
print('OK', ans, v)
