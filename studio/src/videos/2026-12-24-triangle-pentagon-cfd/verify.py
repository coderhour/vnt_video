"""Verify amc_practice_amc8_mock_test_template:c2-404 (2026-12-24-triangle-pentagon-cfd): recomputes the answer, the variant and every spoken number from coordinates."""
QID = 'amc_practice_amc8_mock_test_template:c2-404'
import json, os, re, sys
from math import cos, sin, radians, degrees, atan2, dist
R = '/home/brad/code/vnt_video/'
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
sys.path.insert(0, R + '.claude/skills/math-explainer/scripts')
import tts
bank, qid = QID.split(':')
raw = json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{bank}.json'))
def find(o):
    if isinstance(o, dict):
        if o.get('id') == qid and 'choices' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
Q = find(raw)
CH = [int(re.search(r'\d+', c).group()) for c in Q['choices']]
KEY = CH[Q['correct_index']]
LINES = [l for s in json.load(open(HERE + 'narration.json'))['scenes'] for l in s['lines']]
TEXT = '\n'.join(LINES)
ONES = ('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen '
        'seventeen eighteen nineteen').split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def W(n):
    "number -> spoken words"
    n = round(n)
    if n >= 100: return ONES[n // 100] + ' hundred' + (' ' + W(n % 100) if n % 100 else '')
    if n >= 20: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n]
used = set()
def say(tpl, *nums):
    "the narration contains this phrase, with every {} filled by a number computed here"
    p = tpl.format(*map(W, nums)); used.update(map(round, nums))
    assert p.lower() in TEXT.lower(), 'not in the narration: ' + p
def eq(a, b): return abs(a - b) < 1e-9
def ang(at, p, q):
    d = degrees(atan2(q[1]-at[1], q[0]-at[0]) - atan2(p[1]-at[1], p[0]-at[0])) % 360
    return min(d, 360 - d)
def poly(p, q, n):
    "regular n-gon, side p->q first, on the LEFT of p->q (y up)"
    v = [p, q]; h = atan2(q[1]-p[1], q[0]-p[0])
    while len(v) < n:
        h += radians(360 / n); v.append((v[-1][0] + dist(p, q)*cos(h), v[-1][1] + dist(p, q)*sin(h)))
    return v
def flip(v): return [(x, -y) for x, y in v]   # the same shape on the other side of AB
A, B = (0.0, 0.0), (1.0, 0.0)
corner = lambda n: 180 - 360 / n              # corner of a regular n-gon
for n in (3, 4, 5, 6):                        # ... confirmed on coordinates, and by cutting into n - 2 triangles
    assert eq(ang(B, A, poly(A, B, n)[2]), corner(n)) and eq((n - 2) * 180 / n, corner(n))
def nearest(x, xs): return min(xs, key=lambda c: abs(c - x))
def done(*extra):
    "every number of 9 or more that is spoken was computed above"
    used.update(extra)
    for l in LINES:
        for k in re.findall(r'\d+', tts.caption(l, True).replace('AMC 8', '')):
            assert int(k) < 9 or int(k) in used, (k, l)
    say('in degrees? ' + ', '.join(['{}'] * 4) + ', or {}?', *CH)
    print('OK', QID, 'answer', KEY, 'variant', VAR)

_, _, C, D, E = poly(A, B, 5); F = poly(A, B, 3)[2]
c5 = ang(A, B, E); ans = ang(F, C, D)
assert eq(ans, KEY)
say('so each turn is {}', 360/5); say('{} minus {}, {}', 180, 360/5, c5)
fbc, b = ang(B, F, C), ang(F, B, C)
say('takes {} of the {}, leaving {}', ang(B, A, F), c5, fbc); assert eq(c5 - 60, fbc)
assert eq(dist(B, F), dist(B, C)) and eq(dist(B, A), dist(B, F)) and eq(ang(C, F, B), b)
say('{} minus {} is {}. Each equal angle gets {}', 180, fbc, 180 - fbc, b)
assert eq(D[0], .5) and eq(F[0], .5) and eq(E[0] + C[0], 1) and eq(E[1], C[1])   # the fold
say('angle A F E is {} too', ang(F, A, E))
three = 60 + 2*b
say('Take away {}, {} and {}. That\'s {}, leaving {}', 60, b, b, three, 360 - three)
assert eq(ang(F, C, D), ang(F, D, E)) and eq((360 - three)/2, ans)
say('Half of {}', 360 - three); say('{} degrees!', ans); say('{} again!', ans)
# solution 2
fcd, fdc = ang(C, F, D), ang(D, F, C)
say('corner of {} loses the {} of angle B C F. That leaves {}', c5, b, fcd); assert eq(c5 - b, fcd)
say('{} over two is {}', c5, fdc); say('Take away {} and {}', fcd, fdc); assert eq(180 - fcd - fdc, ans)
# traps
O = (.5, sum(p[1] for p in (A, B, C, D, E))/5)
assert eq(ang(O, C, D), 72) and F[1] > O[1] and dist(F, C) < dist(O, C) and dist(F, D) < dist(O, D)
say('{} is what you\'d get if F were the pentagon\'s center: {} over five', 360/5, 360)
say('{} is what you\'d get if you copied {} to corner C: {} minus {} minus {}', 180 - fbc - fdc, fbc, 180, fbc, fdc)
say('angle at C is {}, not {}', fcd, fbc); say('{} is what you\'d get if you guessed a square corner', 90)
say('{} is what you\'d get if F C equaled F D, with {} at both', 180 - 2*fcd, fcd)
assert dist(F, D) < dist(F, C) and fdc > fcd; say('bigger: {}', fdc)
assert set(CH) == {72, 78, 84, 90, 96}
# variant: triangle outside the square
S = poly(A, B, 4); X = flip(poly(A, B, 3))[2]; VAR = round(ang(X, S[2], S[3]))
assert eq(ang(X, S[2], S[3]), VAR) and eq(dist(B, X), dist(B, S[2]))
ebc, bec = ang(B, X, S[2]), ang(X, B, S[2])
say('gives {} and the triangle gives {}. So angle E B C is {}', 90, 60, ebc); assert eq(ebc, 150)
say('left of {}: {} each', 180, bec); say('angle B E C is {}', bec); say('angle A E D is {} too', ang(X, A, S[3]))
say('Angle A E B is {}. Take {} away on each side', 60, bec); assert eq(60 - 2*bec, VAR)
# E C and E D cross side AB, so both really lie inside angle AEB
assert all(0 < X[0] + (P[0]-X[0]) * (-X[1])/(P[1]-X[1]) < 1 for P in S[2:])
say('{} degrees!', VAR)
# the figures as drawn (px, y down) are OFF scale: measuring them does not give the answer
PX = {'A': (370, 760), 'B': (670, 760), 'C': (762.7, 474.7), 'D': (520, 298.3), 'E': (277.3, 474.7), 'F': (520, 526)}
VPX = {'A': (1291, 520), 'B': (1549, 520), 'C': (1549, 220), 'D': (1291, 220), 'E': (1420, 780)}
m = ang(PX['F'], PX['C'], PX['D']); vm = ang(VPX['E'], VPX['C'], VPX['D'])
assert nearest(m, CH) != KEY and abs(vm - VAR) >= 2.5, (m, vm)
assert VAR != KEY
print(f'drawn angle {m:.1f} (nearest choice {nearest(m, CH)}), variant drawn {vm:.1f}')
done()
