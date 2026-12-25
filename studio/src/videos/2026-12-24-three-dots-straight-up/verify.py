"""c2-077: gears 18, 24, 30; fewest whole turns of A until all dots are up. Every spoken number is derived."""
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
CHOICES = [4, 12, 15, 18, 20]; INDEX = 4
def solve(g):
    t = next(t for t in count(1) if all(t % n == 0 for n in g))      # step one tooth at a time
    return t, [t // n for n in g]
def pair(a, b):
    return next(k for k in count(1) if a * k % b == 0)               # turns of a until b is home too
A, B, C = G = (18, 24, 30)
T, (ta, tb, tc) = solve(G)
assert T == lcm(*G) and ta == 20 == CHOICES[INDEX]
assert not any(all(k * A % n == 0 for n in G) for k in CHOICES[:4])
say('question', 2, A, B, C); say('question', 6, *CHOICES[:4], ta)
say('sol1-teeth', 3, A, B, C)
assert 2*3*3 == A and 2*2*2*3 == B and 2*3*5 == C and 8*9*5 == T
say('sol1-multiple', 1, A, 2, 3, 3); say('sol1-multiple', 2, B, 2, 2, 2, 3, C, 2, 3, 5)
say('sol1-multiple', 3, B, 'three twos', A, 'two threes', C, 'a five'); assert all(2**3 * 3**2 * 5 % n == 0 for n in G)
say('sol1-multiple', 4, 8, 9, 8, 9, 5, T)
say('sol1-turns', 1, A); say('sol1-turns', 2, T, A); say('sol1-turns', 3, ta); say('sol1-turns', 4, T, B, tb, T, C, tc)
ab, ac = pair(A, B), pair(A, C)
say('sol2', 2, B, *[A * k for k in range(1, ab + 1)]); say('sol2', 3, A * ab, A * ab // B, B, ab)
assert ac == ab + 1                                                  # "next is ninety"
say('sol2', 4, C, A * ac, A * ac // C, C); say('sol2', 5, A * ac, ac, A, ac)
assert lcm(ab, ac) == ta; say('sol2', 6, ab, ac, ta)
say('traps', 1, tb, tc); say('traps', 2, A); say('traps', 3, ab, A * ab)
assert all(A * k % C for k in range(1, ab + 1)) and not any(A * k % B == 0 for k in range(1, ab)); say('traps', 4, C, A * ab)
assert {ab, tb, tc, A} == set(CHOICES[:4])
# variant
A, B, C = G = (24, 16, 42); T, (ta, tb, tc) = solve(G); ab, ac = pair(A, B), pair(A, C)
assert ta == 14 == lcm(ab, ac)
say('variant', 1, A, B, C); say('variant-answer', 1, *[A * k for k in range(1, ab + 1)], A * ab, A * ab // B, B)
say('variant-answer', 2, ab); say('variant-answer', 3, A, C, A * ac, ac); say('variant-answer', 4, ab, ac)
say('variant-answer', 5, ta); say('variant-answer', 6, T, tb, tc)
print('OK', CHOICES[INDEX], ta)
