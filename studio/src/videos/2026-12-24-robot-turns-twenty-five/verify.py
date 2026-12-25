"""Verify 2026-12-24-robot-turns-twenty-five (amc_practice_amc8_mixed_template:c1-660). Every number is simulated, then matched to the narration."""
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
import cmath
from fractions import Fraction as F
def pts(x, n):
    p, P = 0j, [0j]
    for i in range(n): p += cmath.exp(1j * math.radians(i * x)); P.append(p)
    return P
def first(x, limit=400):
    P = pts(x, limit); k = next(k for k in range(1, limit + 1) if abs(P[k]) < 1e-7)
    for a, b in zip(P[1:k - 1], P[2:k]):       # no crossing of the start mid-walk
        d = b - a; t = max(0, min(1, -(a * d.conjugate()).real)); assert abs(a + t * d) > 1e-6
    return k
C = [14, 15, 25, 72, 360]; ans = first(25); assert ans == C[3] == 72
said('question', 4, *[w(c) for c in C]); said('question', 1, w(25))
# corners on one circle, 25 degrees apart round it
P = pts(25, 72); r = 1 / (2 * math.sin(math.radians(12.5))); o = complex(.5, 1 / (2 * math.tan(math.radians(12.5))))
assert all(abs(abs(p - o) - r) < 1e-9 for p in P)
assert all(abs(math.degrees(cmath.phase((b - o) / (a - o))) - 25) < 1e-6 for a, b in zip(P, P[1:]))
# solution 1: full turns and what is left over
left = [360 * k % 25 for k in range(1, 6)]; assert left[-1] == 0 and 0 not in left[:-1]
said('sol1-find', 0, w(360), w(left[0]) + ' degrees left over'); said('sol1-find', 1, w(720), w(left[1]) + ' left over')
said('sol1-find', 2, 'three full turns leave ' + w(left[2]), 'four full turns leave ' + w(left[3])); said('sol1-find', 3, 'five full turns', w(5 * 360))
assert 4 * 25 == 100 and 18 * 100 == 1800 and 18 * 4 == ans; said('sol1-find', 5, w(ans) + ' meters')
hidden('seventy-two', 'intro', 'question', 'asked', 'sol1-circle'); assert 'seventy-two' not in ' '.join(L['sol1-find'][:5])
# solution 2
f = F(25, 360); assert f == F(5, 72) and math.gcd(5, 72) == 1 and min(n for n in range(1, 400) if (n * f).denominator == 1) == 72
# traps
assert 360 // 25 == C[0] and 360 // 25 + 1 == C[1]
said('traps', 1, w(14 * 25), w(360 - 14 * 25) + ' degrees short'); said('traps', 2, w(15 * 25), w(15 * 25 - 360) + ' degrees too many')
assert all(abs(P[k]) > .3 for k in (14, 15, 25))
homes = [k for k in range(1, 361) if k * 25 % 360 == 0]; assert homes[-1] == 360 and len(homes) == 5      # "fifth time home"
# variant
v = first(32); assert v == 45 and F(32, 360) == F(4, 45)
l = [360 * k % 32 for k in range(1, 5)]; assert l[3] == 0
said('variant-answer', 0, f'leaves {w(l[0])} degrees, two leave {w(l[1])}, and three leave {w(l[2])}'); said('variant-answer', 1, w(4 * 360))
assert 1440 // 32 == v; said('variant-answer', 3, w(v) + ' meters'); assert w(v) not in ' '.join(L['variant'] + L['variant-answer'][:3])
# pre-pause sketch: turn drawn as 37 degrees
assert first(37) == 360
# solution 2 and the variant's fraction, as spoken
said('sol2', 0, 'twenty-five over three hundred sixty'); said('sol2', 1, f'{w(f.numerator)} over {w(f.denominator)}'); said('sol2', 4, w(ans))
_g = F(32, 360); said('variant-answer', 4, f'{w(_g.numerator)} over {w(_g.denominator)}'); said('variant', 0, w(32)); said('traps', 6, 'fifth time')
print('answer', ans, 'variant', v, 'OK')
