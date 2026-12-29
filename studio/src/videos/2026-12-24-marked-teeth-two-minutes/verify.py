"""amc8_number_theory c1-377: marked teeth on 45- and 60-tooth gears. Answer 10 (index 1). Variant 9."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(D + '/narration.json'))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


def ws(ns, end=' and '):
    ns = [w(n) for n in ns]
    return ', '.join(ns[:-1]) + end + ns[-1]


def said(text):
    """The narration really speaks this (derived) text."""
    assert any(text.lower() in l.lower() for l in LINES), text


from fractions import Fraction as F
CHOICES = [8, 10, 11, 30, 40]; CORRECT = 1


def touches(a, b, big_turn, total):
    """Step tooth by tooth: a mark is at the spot when its gear has moved whole turns. Times of new touches in (0, total]."""
    per_sec = F(b, big_turn); out = []; n = 1
    while F(n) / per_sec <= total:
        if n % a == 0 and n % b == 0: out.append(F(n) / per_sec)
        n += 1
    return out


t = touches(45, 60, 4, 120)
assert len(t) == CHOICES[CORRECT] == 10 and t[0] == 12 and t[-1] == 120
assert all(y - x == 12 for x, y in zip(t, t[1:]))
first = next(n for n in range(60, 9999, 60) if n % 45 == 0)
assert first == 180 == 4 * 45 == 3 * 60
said(' '.join(w(n).capitalize() + (', yes!' if n % 45 == 0 else ', no.') for n in range(60, first + 1, 60)))
# solution 2
assert F(60, 4) == 15 and F(45, 15) == 3
assert next(s for s in range(1, 99) if s % 3 == 0 and s % 4 == 0) == 12 == t[0]
# traps
assert len(t) + 1 == CHOICES[2]
assert F(120, 4) == CHOICES[3]
assert F(60, 45) % 1 == F(1, 3)      # small gear after one big turn
assert F(120, 3) == CHOICES[4]
from math import gcd
assert gcd(45, 60) == 15 and F(120, 15) == CHOICES[0] and 15 % 4 != 0
said('Choice C, ' + w(11)); said('Choice D, ' + w(30)); said('Choice E, ' + w(40)); said('Choice A, ' + w(8))
assert 15 % 4 == 3 and [n for n in range(3, 99, 3) if n % 4 == 0][0] == 12
said('greatest common factor, ' + w(gcd(45, 60)))
# variant
v = touches(16, 40, 5, 90)
assert len(v) == 9 and v[0] == 10 and 40 % 16 and 80 == 5 * 16 == 2 * 40 and 9 not in CHOICES
said(f'divides {w(80)}: {w(80 // 16)} times {w(16)}')
said(f'{w(80)} teeth is {w(80 // 40)} turns of the big gear. Two turns take {w(int(v[0]))} seconds')
said('Nine times!')
# figure: pitch radii in the true ratio 45:60, so equal tooth size
assert F(210, 280) == F(45, 60) and F(120, 300) == F(16, 40)
# drawn gears (Composition.tsx: phase, dir, rot): at the spot the teeth of one gear always sit half a tooth off the other's
from math import pi
for q in range(0, 4 * 180 + 1):
    n = q / 4
    small = 2 * pi * n / 45                          # tooth 0 of the small gear, turning clockwise from the right
    big = pi + pi / 60 - 2 * pi * n / 60             # tooth 0 of the big gear, turning the other way from the left
    gap = small * 45 / (2 * pi) - (pi - big) * 60 / (2 * pi)   # heights along the pitch circles, in teeth
    assert abs(gap % 1 - 0.5) < 1e-9
    assert (n % 45 == 0 and n % 60 == 0) == (n % 180 == 0)
# motion: every moving gear in Composition.tsx turns at most 1/5 tooth a frame, so the rims never strobe
import re
W = json.load(open(D + '/words.json'))
TL = {s['id']: s for s in json.load(open(D + '/../../../public/' + os.path.basename(D) + '/timeline.json'))['scenes']}
SRC = open(D + '/Composition.tsx').read()
IDS = {'Intro': 'intro', 'Teeth': 'sol1-teeth', 'Lcm': 'sol1-lcm', 'Time': 'sol1-time', 'Sol2': 'sol2', 'VarAnswer': 'variant-answer'}
NS = {}


def word(sid, i, x, nth=0):
    return TL[sid]['lines'][i]['from'] + [f for a, f in W[f'{sid}:{i}'] if a == x][nth]


for comp, body in re.findall(r"^const (\w+): SceneComponent = (.*?)^(?:\};|\);)", SRC, re.S | re.M):
    m = re.search(r"const n = (rp|roll)\(f, (.*)\);", body)
    assert ('n={n}' in body) == bool(m) == (comp in IDS), comp
    if not m: continue
    sid = IDS[comp]
    env = {'w': lambda i, x, nth=0, sid=sid: word(sid, i, x, nth), **{f'L{i}': l['from'] for i, l in enumerate(TL[sid]['lines'])}}
    env.update({k: eval(e, env) for k, e in re.findall(r"(t\d+) = (w\([^)]*\))", body)})
    args = eval('[' + m[2] + ']', env)
    if m[1] == 'rp':
        xs, ns = args; seg = [(x, y, a, b) for x, y, a, b in zip(xs, xs[1:], ns, ns[1:])]
    else:
        seg = args[0]
    assert all(y > x and 0 <= F(b - a, y - x) <= F(1, 5) for x, y, a, b in seg), (comp, seg)
    NS[comp] = seg
assert set(NS) == set(IDS)
assert F(2, 30) <= F(1, 5) and SRC.count('n={(2 * f) / 30}') == 1      # recap
# the marks are home when the voice says so
assert NS['Teeth'][-1][1::2] == (word('sol1-teeth', 2, 'spot'), 45)
assert [s[3] for s in NS['Lcm']] == [60, 120, 180] and NS['Lcm'][-1][1] <= word('sol1-lcm', 1, 'yes')
assert NS['Time'] == [(0, word('sol1-time', 1, 'twelve'), 120, 180)] and 180 / F(15) == 12
assert [s[1::2] for s in NS['Sol2']] == [(word('sol2', 2, 'three'), 45), (word('sol2', 3, 'four'), 60)]
assert F(45, 15) == 3 and F(60, 15) == 4
assert [s[3] for s in NS['VarAnswer']] == [40, 80] and NS['VarAnswer'][-1][1] <= word('variant-answer', 0, 'five')
assert F(225, 60) == 15 / F(4) and 225 % 45 == 0     # figure at 15 s
print('ok', len(t), len(v))
