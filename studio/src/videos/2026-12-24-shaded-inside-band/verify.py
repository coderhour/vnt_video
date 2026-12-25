"""2026-12-24-shaded-inside-band: re-derives the answer, every spoken number, the traps and the variant.
Run: python3 studio/src/videos/2026-12-24-shaded-inside-band/verify.py"""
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

from math import pi as PI, hypot
CH = [(32, 4), (48, 4), (16, 16), (64, 4), (48, 16)]; KEY = 1   # a + b*pi
def hull_area(cs, r, n=900):  # area within r of the box of centers (= inside a tight band), midpoint grid
    x0, x1 = min(c[0] for c in cs), max(c[0] for c in cs); y0, y1 = min(c[1] for c in cs), max(c[1] for c in cs)
    W, H = x1 - x0 + 2 * r, y1 - y0 + 2 * r; k = 0
    for i in range(n):
        x = x0 - r + (i + .5) * W / n; dx = max(x0 - x, 0, x - x1)
        for j in range(n):
            y = y0 - r + (j + .5) * H / n; k += hypot(dx, max(y0 - y, 0, y - y1)) <= r
    return k * W * H / n / n
r = 2; d = r + r; C4 = [(0, 0), (d, 0), (0, d), (d, d)]
num = hull_area(C4, r); val = lambda c: c[0] + c[1] * PI
assert abs(num - val(CH[KEY])) < .05 and min(CH, key=lambda c: abs(val(c) - num)) == CH[KEY]
mid = d * d; rect = d * r
assert (mid + 4 * rect, r * r) == CH[KEY]
said('question', ', '.join(pi(*c) for c in CH[:3])); said('question', pi(*CH[3]) + ', or ' + pi(*CH[4]))
said('sol1-straight', 'two plus two is ', d); said('sol1-straight', "that's ", mid)
said('sol1-straight', 'four by two, area ', rect); said('sol1-straight', 'four of them make ', 4 * rect)
assert 360 - 3 * 90 == 90 == 360 / 4
said('sol1-corners', 'pi times two squared is ', r * r, ' pi'); said('sol1-corners', pi(*CH[KEY]) + "! that's choice b")
box = (2 * d) ** 2; cut = 4 * r * r; assert box - cut == CH[KEY][0]
said('sol2', 'eight by eight: ', box); said('sol2', 'squares make ', cut); said('sol2', box, ' minus ', cut, ' is ', box - cut)
# traps
assert CH[0] == (4 * rect, r * r)                       # A no middle square
assert CH[4] == (mid + 4 * rect, 4 * r * r)             # E full circles at the corners
assert CH[3] == (box, r * r) and num < box < val(CH[3]) # D box plus a circle; region is less than 64
assert CH[2] == (mid, 4 * r * r)                        # C middle square + four full circles
assert F(1, 4) * r * r * 4 == r * r and rect - 2 * PI * r * r / 4 > 0   # quarter of each circle in the square; gaps along the band
for i, c in zip('ae', (CH[0], CH[4])): said('traps', f'choice {i}, ' + pi(*c))
for i, c in zip('dc', (CH[3], CH[2])): said('traps', f'choice {i}, ' + pi(*c))
# variant: three in a row, radius 3
R = 3; ln = 2 * 2 * R; tall = 2 * R; v = (ln * tall, R * R); assert v == (72, 9)
assert abs(hull_area([(0, 0), (6, 0), (12, 0)], R) - val(v)) < .1
assert ln == 2 * (R + R); said('variant-answer', 'three plus three, ', R + R, '. two jumps make ', ln); said('variant-answer', ln, ' long and ', tall, ' tall'); said('variant-answer', "that's ", ln * tall)
said('variant-answer', R * R, ' pi'); said('variant-answer', pi(*v))
print('OK 48 + 4pi =', round(num, 2), '; variant 72 + 9pi')
