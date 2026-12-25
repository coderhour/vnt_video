"""2026-12-24-firewood-four-logs: re-derives the answer, every spoken number, the traps and the variant.
Run: python3 studio/src/videos/2026-12-24-firewood-four-logs/verify.py"""
import json, os
from fractions import Fraction as F
from itertools import product
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in D['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, *parts):  # the words with computed numbers must be in that scene
    t = ''.join(p if isinstance(p, str) else w(p) for p in parts)
    assert t in SC[scene], (scene, t)
def pi(a, b): return f'{w(a)} plus {w(b)} pi' if b != 1 else f'{w(a)} plus pi'

from math import pi as PI, cos, sin, hypot
CH = [(20, 10), (40, 5), (40, 10), (40, 20), (80, 10)]; KEY = 2   # a + b*pi
def band(cs, r, n=3600):  # length of the convex hull of the circles
    P = sorted({(round(x + r * cos(2 * PI * k / n), 12), round(y + r * sin(2 * PI * k / n), 12)) for x, y in cs for k in range(n)})
    def half(Q):
        h = []
        for p in Q:
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0: h.pop()
            h.append(p)
        return h
    H = half(P)[:-1] + half(P[::-1])[:-1]
    return sum(hypot(H[i][0] - H[i - 1][0], H[i][1] - H[i - 1][1]) for i in range(len(H)))
val = lambda c: c[0] + c[1] * PI
r = 5; d = r + r; C4 = [(0, 0), (d, 0), (0, d), (d, d)]; num = band(C4, r)
assert abs(num - val(CH[KEY])) < .01 and (4 * d, 2 * r) == CH[KEY]
said('question', ', '.join(pi(*c) for c in CH[:3])); said('question', pi(*CH[3]) + ', or ' + pi(*CH[4]))
said('sol1-straight', 'five plus five, ', d, ' centimeters'); said('sol1-straight', 'four times ten is ', 4 * d)
assert 3 * 90 == 270 and 360 - 270 == 90 == 360 / 4
said('sol1-bends', 'three nineties are two hundred seventy'); said('sol1-bends', 'two times pi times five is ', 2 * r, ' pi')
said('sol1-bends', pi(*CH[KEY]) + ' centimeters')
side = 2 * d; box = 4 * side; off = r + r
said('sol2', 'ten plus ten, so the box is ', side, ' wide'); said('sol2', 'around it is ', box)
said('sol2', box, ' minus ', 4 * off, ' leaves ', box - 4 * off); assert box - 4 * off == CH[KEY][0]
# traps
assert CH[0] == (2 * d, 2 * r) and CH[1] == (4 * d, r) and CH[3] == (4 * d, 2 * 2 * r) and CH[4] == (4 * side, 2 * r)
for i, c in zip('abde', (CH[0], CH[1], CH[3], CH[4])): said('traps', f'choice {i}, ' + pi(*c))
said('traps', "that's ", side, ' on each side')
# variant: 3 by 3, radius 4
R = 4; J = 2 * R; v = (4 * 2 * J, 2 * R); assert v == (64, 8)
assert abs(band([(J * i, J * j) for i in range(3) for j in range(3)], R) - val(v)) < .01
said('variant-answer', 'four plus four, ', J); said('variant-answer', 'straight part is ', 2 * J, ', and four of them make ', 8 * J)
said('variant-answer', 'two times pi times four is ', 2 * R, ' pi'); said('variant-answer', pi(*v) + ' centimeters')
print('OK 40 + 10pi =', round(num, 2), '; variant 64 + 8pi')
