"""Verify 2026-12-24-minute-hand-fifty-ahead (amc_practice_amc8_mixed_template:c1-651). Hand angles computed exactly, then matched to the narration."""
import json, math, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
L = {s['id']: s['lines'] for s in _N['scenes']}
_O = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_T = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    """whole number -> spoken words, as the script says them"""
    n = int(n)
    if n < 20: return _O[n]
    if n < 100: return _T[n // 10] + ('-' + _O[n % 10] if n % 10 else '')
    if n < 1000: return _O[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def half(x): return w(x) if x == int(x) else w(int(x)) + ' and a half'
def said(scene, line, *parts):
    """the computed values must be exactly what this line says"""
    for p in parts:
        assert p.lower() in L[scene][line].lower(), (scene, line, p, L[scene][line])
def hidden(word, *scenes):
    """the answer is not spoken before its reveal (the choice row aside)"""
    import re
    for s in scenes:
        for t in L[s]:
            if t.startswith('Is it '): continue
            assert not re.search(r'(?<![\w-])' + word + r'(?![\w-])(?! hundred)', t.lower()), (s, t)
from fractions import Fraction as F
mi = lambda t: F(6) * t                              # minute hand, t minutes after the hour
hr = lambda s, t: F(30) * s + F(t) / 2               # hour hand, start hour s
lead = lambda s, t: mi(t) - hr(s, t)
def solve(s, d):                                     # all t in [0,60) with the minute hand d ahead clockwise
    return [t for k in range(-2, 3) for t in [(F(30) * s + d + 360 * k) / F(11, 2)] if 0 <= t < 60]
C = [15, 18, 20, 22, 25]; S = solve(2, 50); assert S == [20] and C[2] == 20
said('question', 4, *[w(c) for c in C]); said('question', 2, w(50))
gain = F(6) - F(1, 2); said('sol1-speeds', 2, half(gain)); assert 360 // 60 == 6 and F(30, 60) == F(1, 2)
assert lead(2, 0) == -60 and 60 + 50 == 110 and 110 / gain == F(220, 11) == 20
said('sol1-gain', 1, w(-lead(2, 0)) + ' degrees behind'); said('sol1-gain', 2, w(110)); said('sol1-gain', 3, w(220), w(11))
said('sol1-gain', 5, 'on the ' + w(20 // 5), w(mi(20))); said('sol1-gain', 6, w(hr(2, 0)), w(hr(2, 20)), w(lead(2, 20)))
said('sol1-gain', 4, 'twenty minutes'); assert 'twenty minutes' not in ' '.join(sum((L[k] for k in ('intro', 'asked', 'sol1-speeds')), []) + L['sol1-gain'][:4])
# solution 2: ten-minute jumps
assert mi(10) == 60 and hr(0, 10) == 5 and 10 * gain == 55; said('sol2', 1, w(55))
assert [lead(2, t) for t in (0, 10, 20)] == [-60, -5, 50]
# traps
assert all(lead(2, t + 1) > lead(2, t) for t in range(60)) and lead(2, 60) < 360 - 60      # one time only
said('traps', 1, w(mi(15)), half(hr(2, 15))); said('traps', 2, half(lead(2, 15)))
assert 18 < F(110, 6) < F(37, 2); said('traps', 4, w(lead(2, 18)))
assert F(110) / (6 - 1) == C[3]; said('traps', 7, half(lead(2, 25)))
assert lead(2, 22) == 61
# variant
v = solve(5, 70); assert v == [40] and lead(5, 0) == -150 and 150 + 70 == 220 and 220 / gain == F(440, 11) == 40
j = [lead(5, t) for t in range(0, 41, 10)]; assert j == [-150, -95, -40, 15, 70]
said('variant-answer', 4, ', '.join(f"{w(abs(x))} {'ahead' if x > 0 else 'behind'}" for x in j)); said('variant-answer', 3, 'forty minutes')
assert 'forty minutes' not in ' '.join(L['variant'] + L['variant-answer'][:3])
# pre-pause sketch: hands drawn 80 degrees apart, not 50 and not any choice's lead
assert all(abs(80 - lead(2, c)) > 2 for c in C)
said('sol1-speeds', 0, w(360), w(6)); said('sol1-speeds', 1, w(30), 'one over two'); said('sol2', 2, w(60), 'only five behind'); said('sol2', 3, 'first five', 'other fifty')
said('variant', 1, w(70)); said('variant-answer', 0, 'five numbers', w(150)); said('variant-answer', 1, w(220)); said('variant-answer', 2, w(440), w(11))
print('answer', S[0], 'variant', v[0], 'OK')
# off-scale sketch before the pause: hands 80 deg apart, labelled 50, so no drawn angle can be used as a ruler for any choice
assert abs((180 - 100) - 50) > 15
