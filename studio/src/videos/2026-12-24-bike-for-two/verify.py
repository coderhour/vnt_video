"""Verify c2-035 (one bike, two travelers) and every number the narration states."""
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

def times(D, bike, walk, x):
    """Minutes for the first rider (bikes x, walks the rest) and the second (walks x, bikes the rest)."""
    return 60 * (F(x) / bike + F(D - x) / walk), 60 * (F(x) / walk + F(D - x) / bike)

def ties(D, bike, walk):
    """Try every drop point on a 1/20 km grid: keep those where both arrive together."""
    out = [F(k, 20) for k in range(0, 20 * D + 1) if len(set(times(D, bike, walk, F(k, 20)))) == 1]
    return out                      # the difference of the two times is linear in x, so one tie = the only tie

CH = [120, 150, 180, 240, 360]
D, b, w = 12, 12, 4
[x] = ties(D, b, w)
ans = times(D, b, w, x)[0]
assert x == 6 and ans == CH[0] == 120
said('question', '120, 150, 180, 240, or 360', '12 kilometers per hour', '4 kilometers per hour')
unsaid(6, ['intro', 'question', 'asked'])
B, W = 60 // b, 60 // w
said('sol1-rates', f'60 over {b} is {B} minutes', f'60 over {w} is {W} minutes', f'{W-B} minutes quicker')
said('sol1-tie', f'Half of {D} is {x}', f'{x} times {B} is {x*B} minutes', f'{x} times {W} is {x*W} minutes', f'{x*B} plus {x*W}', f'{ans} minutes')
assert 'Choice A' in CAP['sol1-tie'][-1] and '120' not in ' '.join(CAP['sol1-tie'][:-1])
for k in range(0, D * 20 + 1):      # the two times always add to the same total
    assert sum(times(D, b, w, F(k, 20))) == D * (B + W)
said('sol2', f'{B} plus {W} is {B+W} minutes', f'{D} times {B+W}', f'add up to {D*(B+W)}', f'Half of that is {ans}')
# traps
assert D * (B + W) == CH[3] and D * W == CH[2] and 2 * D * W == CH[4]
ana, bo = times(D, b, w, 9)
assert (ana, bo) == (90, CH[1]) and (9 * W, 3 * B) == (135, 15) and (9 * B, 3 * W) == (45, 45)
said('traps', f'{9*W} minutes', f'3 in {3*B} more', f'{9*B} plus {3*W}', f'just {ana} minutes')
# variant
D2, b2, w2 = 20, 15, 6
[x2] = ties(D2, b2, w2)
v = times(D2, b2, w2, x2)[0]
B2, W2 = 60 // b2, 60 // w2
assert v == 140 and x2 == 10 and v not in CH
said('variant-answer', f'60 over {b2}, {B2} minutes', f'60 over {w2}, {W2} minutes', f"That's {x2} kilometers", f'{x2} times {B2} is {x2*B2}', f'{x2} times {W2} is {x2*W2}', f'{v} minutes')
unsaid(140, ['variant', 'try2'])
# pre-pause figure: the drop point is drawn at 72% of the road; reading it as a ruler must not give the answer
later = max(times(D, b, w, F(72, 100) * D))
assert min(CH, key=lambda c: abs(c - later)) != ans, later
print('OK', ans, v)
