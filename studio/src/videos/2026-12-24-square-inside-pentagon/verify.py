"""Verify amc_practice_amc8_geometry_template:c1-109 (2026-12-24-square-inside-pentagon): recomputes the answer, the variant and every spoken number from coordinates."""
QID = 'amc_practice_amc8_geometry_template:c1-109'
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

Pn = poly(A, B, 5); Sq = poly(A, B, 4); E, (F, G) = Pn[4], Sq[2:]
C, D = Pn[2:4]
c5, c4 = ang(A, E, B), ang(A, G, B)
gap, ans = ang(A, E, G), ang(E, A, G)
assert eq(ans, KEY) and eq(gap, c5 - c4) and eq(dist(A, E), dist(A, G)) and eq(ang(G, A, E), ans)
say('Three times {} is {}', 180, 3*180); say('{} divided by five is {}', 540, c5)
say('there is {} degrees', c5); say('fills {} of them. That leaves {} degrees', c4, gap)
say('{} minus {}. That\'s {} degrees', 180, gap, 180 - gap); say('{} degrees!', (180 - gap)/2)
# solution 2: every tested choice
for c, end in ((72, 'Too small'), (78, 'Closer, but still too small'), (81, 'It fits')):
    assert c in CH; say('{} twice, plus {}, is {}. ' + end, c, gap, 2*c + gap)
assert [c for c in CH if eq(2*c + gap, 180)] == [KEY]
# traps
say('{} is angle E A G', gap); say('{} is what you\'d get if you did {} minus {}', 180 - c5, 180, c5)
assert eq(180 - c5, 360/5)                       # = the turn at a pentagon corner
assert not any(eq(180 - c5, a) for a in (gap, ans))   # and no angle of triangle AEG
say('comes up {} degrees short', 180 - 2*78 - gap)
say('{} is what you\'d get if you found the answer, then took it from {}', 180 - ans, 180)
say('two angles of {} make {}', 99, 198); assert 198 > 180
assert set(CH) == {18, 72, 78, 81, 99}
# variant: hexagon, square inside
H6 = poly(A, B, 6); Hh = poly(A, B, 4)[3]; VAR = round(ang(H6[5], A, Hh))
assert eq(ang(H6[5], A, Hh), VAR) and eq(dist(A, H6[5]), dist(A, Hh)) and eq(ang(A, H6[5], Hh), 30)
say('Four times {} is {}', 180, 4*180); say('each one is {} degrees', 720/6)
say('takes {} of the {}. That leaves {}', 90, 120, 30); say('share the other {}', 180 - 30); say('{} degrees!', VAR)
# the figures as drawn (px, y down) are OFF scale: measuring them does not give the answer
PX = {'A': (380, 790), 'B': (732, 790), 'C': (854, 444), 'D': (556, 246), 'E': (258, 444), 'F': (732, 438), 'G': (380, 438)}
VPX = {'A': (1281, 780), 'B': (1559, 780), 'C': (1699, 500), 'D': (1559, 220), 'E': (1281, 220), 'F': (1141, 500), 'G': (1559, 457), 'H': (1281, 457)}
m = ang(PX['E'], PX['A'], PX['G']); vm = ang(VPX['F'], VPX['A'], VPX['H'])
assert nearest(m, CH) != KEY and abs(vm - VAR) >= 2.5, (m, vm)
assert VAR != KEY
print(f'drawn angle {m:.1f} (nearest choice {nearest(m, CH)}), variant drawn {vm:.1f}')
done()
