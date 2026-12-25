"""c1-361: gears 18 and 42, marked teeth touching; touches again in 100 small turns. Every spoken number is derived."""
import json, os
from math import lcm, gcd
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
CHOICES = [7, 14, 15, 18, 42]; INDEX = 1
def touches(a, b, turns):
    return sum(t % a == 0 and t % b == 0 for t in range(1, a * turns + 1))     # tooth by tooth, start excluded
a, b, n = 18, 42, 100
L = lcm(a, b); ans = touches(a, b, n); total = a * n
assert ans == 14 == CHOICES[INDEX]
say('question', 2, a, b); say('question', 4, n); say('question', 5, *CHOICES)
assert [k * b for k in range(1, 4)] == [42, 84, L] and 42 % a and 84 % a
say('sol1-repeat', 2, a, b); say('sol1-repeat', 3, a, b); say('sol1-repeat', 4, b, 2 * b, a); say('sol1-repeat', 5, L, L // a, a, L)
left = total - 10 * L; g = left // L; rest = left - g * L
assert 10 + g == ans and 0 < rest < L
say('sol1-total', 1, n, a, total); say('sol1-total', 2, L, 10, 10 * L); say('sol1-total', 3, left, g, g * L)
say('sol1-total', 4, rest); say('sol1-total', 5, ans)
p, q = L // a, L // b; assert (p, q) == (7, 3) and a == 6 * q and b == 6 * p
say('sol2', 2, a, b, a, q, b, p); say('sol2', 3, p, q, p * q); assert p * a == q * b == p * q * 6 and gcd(p, q) == 1
say('sol2', 4, q, p); say('sol2', 5, p, n, p, n // p, n % p); say('sol2', 6, n % p, ans)
assert -(-n // p) == 15 == ans + 1; say('traps', 1, ans + 1, n % p); say('traps', 2, ans + 1); say('traps', 3, p)
big = total // b; assert big == 42 and big - ans > big / 2; say('traps', 4, big, big)
say('traps', 6, a, a, a * p, n); assert a * p > n
a, b, n = 24, 30, 48; v = touches(a, b, n); L = lcm(a, b); p, q = L // a, L // b
assert v == 9 and a == 6 * q and b == 6 * p
say('variant', 1, a, b); say('variant', 2, n); say('variant-answer', 1, a, q, b, p); say('variant-answer', 2, p, q, L)
assert gcd(p, q) == 1; say('variant-answer', 3, q, p, p); say('variant-answer', 4, 'fives', n); say('variant-answer', 5, v); say('variant-answer', 6, v, p * v, n - p * v)
print('OK', ans, v)
