"""2026-12-24-four-corner-rectangles: re-derives the answer, every spoken number, the traps and the variant.
Run: python3 studio/src/videos/2026-12-24-four-corner-rectangles/verify.py"""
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

CH = [16, 36, 42, 48, 84]; KEY = 1
def corners(W, H, w_, h_, x, y):  # small rectangle's lower left corner at (x, y)
    return x * y + (W - w_ - x) * y + x * (H - h_ - y) + (W - w_ - x) * (H - h_ - y)
def every(W, H, a, b, n=7):  # all positions on a fine grid strictly inside
    return {corners(W, H, a, b, F(i, n), F(j, n)) for i in range(1, (W - a) * n) for j in range(1, (H - b) * n)}
S = every(10, 10, 4, 4); assert len(S) == 1
ans = S.pop(); assert ans == CH[KEY]
said('question', *sum([[v, ', '] for v in CH[:4]], []), 'or ', CH[4])
gap = 10 - 4; said('sol1-edges', 'ten minus four, ', gap); assert 1 + 5 == 2 + 4 == gap
said('sol1-join', gap, ' wide and ', gap, ' tall'); said('sol1-join', ans, ', choice b')
# the four pieces tile the gap x gap square: left/right widths x, gap - x and heights y, gap - y (cells counted once)
for x, y in product(range(1, gap), repeat=2):
    cells = [(i, j) for (x0, x1) in ((0, x), (x, gap)) for (y0, y1) in ((0, y), (y, gap)) for i in range(x0, x1) for j in range(y0, y1)]
    assert len(cells) == len(set(cells)) == ans
bar = 10 * 4; plus = 2 * bar - 16; assert 100 - plus == ans
said('sol2', "that's ", bar); said('sol2', bar, ' plus ', bar, ', minus sixteen, is ', plus); said('sol2', 'take away ', plus)
# traps
out = 100 - 16; sides = out - ans
assert CH[0] == 4 * 4 and CH[4] == out and CH[3] == sides == 4 * gap * 2 and CH[2] == out / 2 and sides != ans
said('traps', 'choice e, ', out); said('traps', 'choice d, ', sides); said('traps', 'half of ', out)
# variant 13 x 10 with 5 x 3
T = every(13, 10, 5, 3, 3); assert len(T) == 1
v = T.pop(); said('variant-answer', 'thirteen minus five, ', 13 - 5); said('variant-answer', 'ten minus three, ', 10 - 3)
said('variant-answer', 8, ' by ', 7); said('variant-answer', v, ' square units'); assert v == 56
# off-scale figure: big 600 px, small 180 px, small square's box x 290..470, y 360..540 in the big one x 160..760, y 110..710
assert 470 - 290 == 540 - 360 == 180
px = corners(600, 600, 180, 180, 290 - 160, 710 - 540)
near = [min(CH, key=lambda c: abs(c - px / u ** 2)) for u in (600 / 10, 180 / 4)]
assert ans not in near, near
print('OK', ans, 'variant', v, 'ruler guesses', near)
