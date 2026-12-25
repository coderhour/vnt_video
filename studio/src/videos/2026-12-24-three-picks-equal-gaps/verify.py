"""3 different numbers from 1..9; P(arithmetic sequence)"""
import json, os, re, sys
from fractions import Fraction as F
from itertools import combinations, permutations
L = [t for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes'] for t in s['lines']]
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ('-' + U[n % 10] if n % 10 else '')
    return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def fr(f): return f'{w(f.numerator)} over {w(f.denominator)}'
def said(start, *parts):
    """The one line starting with `start` contains every (derived) part."""
    m = [t for t in L if t.startswith(start)]
    assert len(m) == 1, (start, m)
    for p in parts: assert str(p).lower() in m[0].lower(), (p, m[0])
def ls(xs): return ', '.join(w(x) for x in xs)

def run(n):
    S = list(combinations(range(1, n + 1), 3)); return S, [s for s in S if s[1] - s[0] == s[2] - s[1]]
S, good = run(9); p = F(len(good), len(S))
ch = [F(1, 7), F(1, 6), F(4, 21), F(2, 9), F(8, 21)]
assert p == ch[2] and len(S) == 84 == 504 // 6 and len(good) == 16
said('One over seven, one', *map(fr, ch)); said('Four over twenty-one.', fr(p))
assert (2, 5, 8) in good and (1, 2, 4) not in good
by = {d: [s for s in good if s[1] - s[0] == d] for d in range(1, 9)}
assert [len(by[d]) for d in range(1, 9)] == [7, 5, 3, 1, 0, 0, 0, 0]
for d, k in ((1, 'Steps of one'), (2, 'Steps of two')):
    said(k, ls(by[d][0]), ls(by[d][-1]), f'one to {w(by[d][-1][0])}', w(len(by[d])) + ' sets')
said('Steps of three', *(ls(s) for s in by[3]), 'three sets'); said('Steps of four', ls(by[4][0]), 'One set')
said('Steps of five', ls((1, 6, 11))); said('Seven plus five', ' plus '.join(w(len(by[d])) for d in (1, 2, 3, 4)), w(16)); said('Sixteen over eighty-four', w(16 // 4))
def ends(n):
    P = list(combinations(range(1, n + 1), 2))
    return [q for q in P if q[0] % 2 == q[1] % 2 == 1], [q for q in P if q[0] % 2 == q[1] % 2 == 0]
o, e = ends(9); assert {(s[0], s[2]) for s in good} == set(o + e) and len(good) == len(o + e)
assert (len(o), len(e)) == (10, 6); said('Five odd numbers', w(10)); said('Four even numbers', w(6)); said('Ten plus six', w(16))
assert all(((a + b) % 2 == 0) == (a % 2 == b % 2) for a in range(1, 10) for b in range(a + 1, 10))   # 'only when' both odd / both even
assert (2 + 8) / 2 == 5 and (2 + 7) / 2 == 4.5
# traps
assert F(len(by[1]) + len(by[2]), 84) == F(12, 84) == ch[0]; assert F(2 * 16, 84) == ch[4]
assert F(14, 84) == ch[1]; assert (ch[3] * 84).denominator != 1
said('Choice A', fr(ch[0]), w(len(by[1]) + len(by[2]))); said('Choice E', fr(ch[4]), w(2 * len(good))); said('Choice B', fr(ch[1]), 'fourteen', w(len(good))); said('Choice D', fr(ch[3]))
# variant
S, good = run(11); o, e = ends(11); v = F(len(good), len(S))
assert (len(S), len(o), len(e), len(good)) == (165, 15, 10, 25) and 11 * 10 * 9 == 990 and v == F(5, 33) and v not in ch
said('Eleven times', w(990), w(165)); said('Six odd numbers', w(15)); said("That's twenty-five", w(165)); said('Five over thirty-three.', fr(v))
print('OK', p, v)
