"""2026-12-24-corner-squares-pile-up: re-derives the answer, every spoken number, the traps and the variant.
Run: python3 studio/src/videos/2026-12-24-corner-squares-pile-up/verify.py"""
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

CH = [4, 16, 20, 24, 36]; KEY = 3
def layers(big, s):  # unit cells of the big square -> area for each number of covering squares
    c = {}
    for x, y in product(range(big), repeat=2):
        n = sum(ox <= x < ox + s and oy <= y < oy + s for ox in (0, big - s) for oy in (0, big - s))
        c[n] = c.get(n, 0) + 1
    return c
L = layers(8, 5); assert set(L) == {1, 2, 4}
ans = L[2]; assert ans == CH[KEY]
said('question', *sum([[v, ', '] for v in CH[:4]], []), 'or ', CH[4])
# solution 1
end = 8 - 5; mid = 8 - 2 * end
said('sol1-split', 'eight minus five, ', end); said('sol1-split', end, ' and ', end, ' make ', 2 * end)
said('sol1-split', 'eight minus ', 2 * end, ' is ', mid); said('sol1-split', end, ', ', mid, ', ', end)
piece = mid * end; assert 4 * piece == ans and L[1] == 4 * end ** 2 and L[4] == mid ** 2
said('sol1-count', mid, ' by ', end, ', so its area is ', piece); said('sol1-count', ans, ', choice d')
assert w(ans) not in ' '.join(SC[k] for k in ('intro', 'asked', 'sol1-split'))
# the middle piece of each side is covered by exactly the two squares on that side; the center by all four; a corner by its own
who = lambda x, y: {(ox, oy) for ox in (0, 3) for oy in (0, 3) if ox <= x < ox + 5 and oy <= y < oy + 5}
for i, j in product(range(end), range(end, end + mid)):
    assert who(j, i) == {(0, 0), (3, 0)} and who(j, 7 - i) == {(0, 3), (3, 3)} and who(i, j) == {(0, 0), (0, 3)} and who(7 - i, j) == {(3, 0), (3, 3)}
assert all(len(who(x, y)) == 4 for x in (3, 4) for y in (3, 4)) and all(who(x, y) == {(0, 0)} for x in range(3) for y in range(3))
# solution 2: total paper
tot = 4 * 25; assert tot == sum(k * v for k, v in L.items()) == 100
said('sol2', 'four times twenty-five is ', tot); said('sol2', end ** 2, ' each, make ', L[1]); said('sol2', "that's ", 4 * L[4])
rest = tot - L[1] - 4 * L[4]; assert rest == 2 * ans
said('sol2', tot, ' minus ', L[1], ', minus ', 4 * L[4], ', is ', rest)
# traps
strip = mid * 8
assert L[1] == CH[4] and L[4] == CH[0] and strip == CH[1]
assert 2 * strip - 3 * L[4] == CH[2] and 2 * strip - 2 * L[4] == ans
said('traps', 'both strips make ', 2 * strip); said('traps', 'take ', L[4], ' off twice. that leaves ', 2 * strip - 2 * L[4])
# variant 11, 8
M = layers(11, 8); e = 11 - 8; m = 11 - 2 * e; assert M[2] == 4 * e * m == 60
said('variant-answer', 'eleven minus eight is ', e); said('variant-answer', 'leaves ', m); said('variant-answer', e, ' by ', m, ', area ', e * m)
said('variant-answer', M[2], ' square units')
# off-scale figure: big 640 px, small 370 px
big, s = 640, 370; a = 4 * (big - s) * (2 * s - big)
near = [min(CH, key=lambda c: abs(c - a / u ** 2)) for u in (big / 8, s / 5)]
assert ans not in near, near
print('OK', ans, 'variant', M[2], 'ruler guesses', near)
