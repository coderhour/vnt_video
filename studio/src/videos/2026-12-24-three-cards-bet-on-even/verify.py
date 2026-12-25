"""cards 1..9, draw 3; P(sum even)"""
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
    S = list(combinations(range(1, n + 1), 3)); c = [sum(1 for s in S if sum(x % 2 for x in s) == k) for k in range(4)]
    assert all((sum(s) % 2 == 0) == (sum(x % 2 for x in s) in (0, 2)) for s in S)
    return S, c, sum(1 for s in S if sum(s) % 2 == 0)
S, c, g = run(9); p = F(g, len(S))
ch = [F(1, 21), F(3, 7), F(10, 21), F(1, 2), F(11, 21)]
assert p == ch[4] and len(S) == 84 == 504 // 6 and c == [4, 30, 40, 10] and g == 44
said('Is it one over', *map(fr, ch)); said('Eleven over twenty-one.', fr(p))
said('Draw two, four and nine', w(2 + 4 + 9), w(2 + 3 + 9))
said('Zero odd cards: take three of', f'{w(c[0])} sets'); said('Two odd cards: five', w(5 * 4 // 2)); said('The third card', f'{w(c[2])} sets')
said('Four plus forty', w(g), w(84)); assert F(44 // 4, 84 // 4) == p
said('One odd card', f'{w(4 * 3 // 2)} pairs', f'{w(c[1])} sets'); said('Three odd cards', w(60), f'{w(c[3])} sets')
said('Thirty plus ten', w(c[1] + c[3]), w(84 - 40)); assert 84 - 40 == g
# traps
assert F(c[2], 84) == ch[2]; assert F(c[0], 84) == ch[0]; assert F(36, 84) == ch[1] and 36 < c[2]; assert F(42, 84) == ch[3] != p
said('Choice D', fr(ch[3])); said("But it's forty-four", w(g), w(84 - g)); said('Choice C', fr(ch[2]), w(c[2])); said('It forgets', w(c[0]), ls((2, 4, 6)))
said('Choice A', fr(ch[0]), w(c[0])); said('Choice B', fr(ch[1]), w(36), w(c[2]))
# variant
S, c, g = run(7); v = F(g, len(S))
assert len(S) == 35 and c[0] == 1 and c[2] == 18 == 6 * 3 and v == F(19, 35) and v not in ch
said('Seven times six', w(210), w(35)); said('Two odd cards: four', w(6), w(18)); said('Nineteen over thirty-five.', fr(v))
said('The odd cards are', 'one, three, five and seven', 'two, four and six')
print('OK', p, v)
