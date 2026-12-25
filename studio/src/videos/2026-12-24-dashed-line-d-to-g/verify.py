"""Verify amc_practice_amc8_mock_test_template:c2-703 (2026-12-24-dashed-line-d-to-g): recomputes the answer, the variant and every spoken number from coordinates."""
QID = 'amc_practice_amc8_mock_test_template:c2-703'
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

_, _, E, F, G = poly(A, B, 5); _, _, C, D = flip(poly(A, B, 4))
c5 = ang(A, B, G); top = ang(A, D, G); ans = ang(D, A, G)
assert eq(ans, KEY) and eq(dist(A, D), dist(A, G)) and eq(ang(G, A, D), ans) and eq(top, 360 - c5 - 90)
say('so each turn is {}', 360/5); say('{} minus {}, {}', 180, 360/5, c5)
say('one full turn: {}', 360); say('The square takes {}, and the pentagon takes {}', 90, c5); say('outside both shapes: {} degrees', top)
say('{} minus {} leaves {}', 180, top, 180 - top); say('{} degrees!', ans)
# solution 2: A to the middle of DG
M = ((D[0]+G[0])/2, (D[1]+G[1])/2)
assert eq(ang(M, A, D), 90) and eq(ang(A, D, M), top/2)
say('{} over two is {}', top, top/2); say('add to {}, so take {} away', 90, top/2); say('{} again!', 90 - top/2)
# traps
say('{} is half the angle at A', top/2); say('{} is both equal angles together', 2*ans)
say('{} minus {} is {}, and half of that is {}', 180, c5, 180 - c5, (180 - c5)/2); say('it\'s {}', top)
say('{} is too big. Two of them make {}, and there are only {}', 27, 54, 180 - top); assert 2*27 > 180 - top
assert set(CH) == {9, 18, 27, 36, 81}
# variant: hexagon and pentagon back to back
F6 = poly(A, B, 6)[5]; I = flip(poly(A, B, 5))[4]; VAR = round(ang(F6, A, I)); g = ang(A, F6, I)
assert eq(ang(F6, A, I), VAR) and eq(dist(A, F6), dist(A, I)) and g < 180
say('six times: {} degrees each. So each corner is {}', 360/6, 120)
say('hexagon\'s {} and the pentagon\'s {}', 120, c5); say('{} minus both of those leaves {}', 360, 360 - 120 - c5); assert eq(g, 132)
say('share the other {}', 180 - g); say('{} degrees!', VAR)
# the figures as drawn (px, y down) are OFF scale: measuring them does not give the answer
PX = {'A': (400, 570), 'B': (642, 570), 'C': (642, 812), 'D': (400, 812), 'E': (763, 368), 'F': (521, 207), 'G': (279, 368)}
VPX = {'A': (1346, 517), 'B': (1494, 517), 'C': (1568, 368), 'D': (1494, 220), 'E': (1346, 220), 'F': (1272, 368), 'G': (1539, 679), 'H': (1420, 780), 'I': (1301, 679)}
m = ang(PX['D'], PX['A'], PX['G']); vm = ang(VPX['F'], VPX['A'], VPX['I'])
assert nearest(m, CH) != KEY and abs(vm - VAR) >= 2.5, (m, vm)
assert VAR != KEY
print(f'drawn angle {m:.1f} (nearest choice {nearest(m, CH)}), variant drawn {vm:.1f}')
done()
