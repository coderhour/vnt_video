"""Verify c2-151 (three cyclists) and every number the narration states."""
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

def solve(va, vb, wait_b, wait_c):
    """Step through time in minutes until Ben is level with Amy; return (Amy's hours, spot in km, Cal's speed)."""
    for m in range(wait_b * 60 + 1, 100 * 60):
        t = F(m, 60)
        if vb * (t - wait_b) >= va * t:
            assert vb * (t - wait_b) == va * t          # level exactly on a whole minute
            return t, va * t, va * t / (t - wait_c)
    raise AssertionError('never')

CH = [20, 24, 30, 40, 60]
VA, VB, WB, WC = 20, 30, 2, 3
t, spot, ans = solve(VA, VB, WB, WC)
assert (t, spot, ans) == (6, 120, 40) and ans == CH[3]
# Cal is behind both riders until that moment, for the right speed
assert all(ans * max(F(0), F(m, 60) - WC) < min(VA * F(m, 60), VB * (F(m, 60) - WB)) for m in range(WC * 60, int(t * 60)))
said('question', f'rides at {VA} kilometers', f'{WB} hours later and rides at {VB}', f'{WC} hours after Amy', '20, 24, 30, 40, or 60')
head = VA * WB; g = VB - VA
said('sol1-catch', f'for {WB} hours at {VA} per hour', f'{head} kilometers ahead', f'gains {g} kilometers', f'{head} over {g} is {head//g}',
     f'{t-WB} hours at {VB} per hour puts the spot {spot}', f'{WB} plus {t-WB} is {t} hours', f'{t} times {VA} is {spot}')
said('sol1-cal', f'{t} minus {WC} is {t-WC} hours', f'{spot} kilometers in {t-WC} hours', f'{ans} kilometers per hour! Choice D')
unsaid(120, ['intro', 'question', 'asked'])
# solution 2
assert F(VA, VB) == F(2, 3) and F(t, t - WB) == F(3, 2) and t == 3 * WB and (t - WC) * 2 == t and 2 * VA == ans
said('sol2', 'ratio of 2 to 3', f'rides just {t-WC} hours', 'is 3 to 2', f'makes {t} hours', f'2 times {VA} is {ans}')
# traps
def cal_behind_ben(v):          # Cal never reaches Ben: slower or equal, and he starts later
    return v <= VB and WC > WB
assert all(cal_behind_ben(v) for v in CH[:3]) and WC - WB == 1
assert spot / 2 == CH[4] and (t - WC) - spot / CH[4] == 1
said('traps', 'Choice E, 60', 'gave Cal 2 hours to ride instead of 3', 'one hour before Amy and Ben')
# variant
t2, s2, v = solve(18, 24, 1, 2)
assert (t2, s2, v) == (4, 72, 36) and v not in CH
said('variant', 'at 18 kilometers', 'one hour later and rides at 24', '2 hours after Amy')
said('variant-answer', '18 kilometers ahead', '24 minus 18 is 6', f'18 over 6 is {t2-1}', f'{t2-1} times 24 is {s2}', f'One plus {t2-1} is {t2} hours', f'{s2} over {t2-2}', f'{v} kilometers per hour!')
unsaid(36, ['variant', 'try2'])
print('OK', ans, v)
