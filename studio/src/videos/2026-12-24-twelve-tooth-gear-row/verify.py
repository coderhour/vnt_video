"""c1-379: gears 12, 20, 45; fewest full turns of the 12-tooth gear. Every spoken number is derived."""
import json, os
from math import lcm
from itertools import count
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = {s['id']: s['lines'] for s in json.load(open(HERE + '/narration.json'))['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def say(scene, line, *parts):
    """The spoken line (1-based) contains every part, in order; the parts are built from computed numbers."""
    t = TEXT[scene][line - 1].lower(); i = 0
    for p in parts:
        p = (w(p) if isinstance(p, int) else p).lower()
        j = t.find(p, i); assert j >= 0, (scene, line, p, t); i = j + len(p)
CHOICES = [4, 9, 15, 60, 180]; INDEX = 2
def solve(g):
    t = next(t for t in count(1) if all(t % n == 0 for n in g))
    return t, [t // n for n in g]
A, B, C = G = (12, 20, 45)
T, (ta, tb, tc) = solve(G)
assert T == lcm(*G) and ta == 15 == CHOICES[INDEX]
say('question', 2, A, B, C); say('question', 5, *CHOICES); say('sol1-teeth', 3, A, B, C); say('sol1-multiple', 1, A, B, C)
assert 2*2*3 == A and 2*2*5 == B and 3*3*5 == C and 4*9*5 == T
say('sol1-multiple', 2, A, 2, 2, 3, B, 2, 2, 5); say('sol1-multiple', 3, C, 3, 3, 5)
for p in (2, 3, 5): assert (T // p) % A or (T // p) % B or (T // p) % C      # "nothing extra": no factor can be dropped
say('sol1-multiple', 5, 4, 9, 4, 9, 5, T)
say('sol1-turns', 1, A); say('sol1-turns', 2, T, A); say('sol1-turns', 3, ta); say('sol1-turns', 4, T, B, tb, tc)
m = [C * k for k in range(1, tc + 1)]
assert len(m) == 4 and m[0] % 2 and m[2] % 2 and m[1] / A == 7.5 and m[-1] == T and all(x % A for x in m[:-1])
say('sol2', 1, C); say('sol2', 2, m[0], A); say('sol2', 3, m[1], A, 'seven and a half'); say('sol2', 4, m[2])
say('sol2', 5, m[3], ta, 'twelves', tb, 'twenties', ta)
say('traps', 1, tb, tc); say('traps', 3, T)
two = lcm(A, B); assert two == 60 and two % C; say('traps', 4, two, A, B, two)
assert {tc, tb, two, T} == set(CHOICES) - {ta}
for k in (60, 180): assert all(k * A % n == 0 for n in G) and k > ta     # they bring all home, later
say('traps', 6, two, ta); assert divmod(two, C) == (1, 15)      # big gear 120 degrees past home
A, B, C = G = (14, 20, 35); T, (ta, tb, tc) = solve(G); m = [C * k for k in range(1, tc + 1)]
assert ta == 10 and len(m) == 4 and m[0] % 2 and m[2] % 2 and m[1] % A == 0 and m[1] % B and m[3] == T
say('variant', 1, A, B, C); say('variant-answer', 1, m[0], A, B); say('variant-answer', 2, m[1], A, B, m[1])
say('variant-answer', 3, m[2], T, A, B); say('variant-answer', 4, T, A); say('variant-answer', 5, ta); say('variant-answer', 6, tb, tc)
print('OK', CHOICES[INDEX], ta)
