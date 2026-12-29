"""Verify amc_practice_amc8_geometry_template:c1-122 (2026-12-24-pentagon-two-shapes-outside): recomputes the answer, the variant and every spoken number from coordinates."""
QID = 'amc_practice_amc8_geometry_template:c1-122'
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

_, _, C, D, E = poly(A, B, 5); F = flip(poly(A, B, 3))[2]
G, H = poly(C, B, 4)[3], poly(C, B, 4)[2]            # square on BC, on the side away from the pentagon
assert eq(ang(B, C, H), 90) and dist(H, E) > dist(C, E)
c5 = ang(B, A, C); gap = ang(B, F, H); ans = ang(F, B, H)
assert eq(ans, KEY) and all(eq(dist(B, P), 1) for P in (F, A, C, H)) and eq(ang(H, B, F), ans)
say('so each turn is {}', 360/5); say('{} minus {}, {}', 180, 360/5, c5)
assert eq(gap, 360 - c5 - 90 - 60)
say('takes {}, and the square takes {}', c5, 90); say('takes {}, because three equal corners share {}', 180/3, 180)
say('that\'s {}. The gap left over, angle F B H, is {} degrees', c5 + 150, gap); say('one full turn: {}', 360)
say('{} minus {} is {}', 180, gap, 180 - gap); say('{} degrees!', ans)
# solution 2: B to the middle of FH
M = ((F[0]+H[0])/2, (F[1]+H[1])/2)
assert eq(ang(M, B, F), 90) and eq(ang(B, F, M), gap/2)
say('{} over two is {}', gap, gap/2); say('add to {}, so take {} away', 90, gap/2); say('{} again!', 90 - gap/2)
# traps
say('{} is half of {}', gap/2, gap); say('{} is the whole gap', gap)
say('{} minus {} is {}, and half of that is {}', 180, c5, 180 - c5, (180 - c5)/2)
g2 = 360 - c5 - 60 - 60
say('{} is what you\'d get if you counted {} for the square\'s corner too', (180 - g2)/2, 60)
say('makes the gap {}, and half of the other {} is {}. But a square has corners of {}', g2, 180 - g2, (180 - g2)/2, 90)
assert set(CH) == {24, 36, 39, 51, 102}
# variant: hexagon in the middle
H6 = poly(A, B, 6); I = poly(H6[2], B, 4)[2]; VAR = round(ang(F, B, I)); g = ang(B, F, I)
assert eq(ang(F, B, I), VAR) and eq(dist(B, I), dist(B, F)) and eq(g, 360 - 120 - 60 - 90)
say('six times: {} degrees each. So each corner is {}', 360/6, 120)
say('take {}, {} and {} away from {}. The gap is {}', 120, 60, 90, 360, g); say('share the other {}', 180 - g); say('{} degrees!', VAR)
# true scale: every shape is regular, and the outer ones lie outside the middle one and off each other
def inside(p, P): return all((Q2[0]-Q1[0])*(p[1]-Q1[1]) - (Q2[1]-Q1[1])*(p[0]-Q1[0]) > 1e-9 for Q1, Q2 in zip(P, P[1:] + P[:1]))
for n in (5, 6):
    MID = poly(A, B, n); TRI = [B, A, flip(poly(A, B, 3))[2]]; SQ = poly(MID[2], B, 4)
    for S_ in (MID, TRI, SQ):
        k = len(S_)
        assert all(eq(dist(S_[i-1], S_[i]), 1) and abs(ang(S_[i], S_[i-1], S_[(i+1) % k]) - corner(k)) < 1e-6 for i in range(k))
        assert inside(tuple(sum(c)/k for c in zip(*S_)), S_)   # the inside test sees this winding
    pts = TRI + SQ + [tuple(sum(c)/len(S_) for c in zip(*S_)) for S_ in (TRI, SQ)]
    assert not any(inside(p, MID) for p in pts) and not any(inside(p, TRI) for p in SQ)
assert abs(ang((233.6, 514.3), (560, 250), (886.4, 514.3)) - KEY) < 0.1   # HalfTri in the scenes is true to scale
# the figures as drawn (px, y down) are OFF scale: measuring them does not give the answer
PX = {'A': (300, 590), 'B': (542, 590), 'C': (590, 352), 'D': (421, 212), 'E': (252, 352), 'F': (421, 832), 'G': (828, 401), 'H': (780, 638)}
VPX = {'A': (1212, 577), 'B': (1435, 577), 'C': (1547, 423), 'D': (1435, 268), 'E': (1212, 268), 'F': (1100, 423), 'G': (1323, 732), 'I': (1628, 667), 'H': (1740, 512)}
m = ang(PX['F'], PX['B'], PX['H']); vm = ang(VPX['G'], VPX['B'], VPX['I'])
assert nearest(m, CH) != KEY and abs(vm - VAR) >= 2.5, (m, vm)
assert VAR != KEY
print(f'drawn angle {m:.1f} (nearest choice {nearest(m, CH)}), variant drawn {vm:.1f}')
done()
