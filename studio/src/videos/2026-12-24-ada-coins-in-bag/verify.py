"""6 pennies, 5 nickels, 4 dimes: fewest coins to be sure of 25 cents"""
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

from itertools import product
def solve(p, n, d, t):
    H = [(a + b + c, a + 5 * b + 10 * c, (a, b, c)) for a, b, c in product(range(p + 1), range(n + 1), range(d + 1))]
    lo = {k: min(h[1:] for h in H if h[0] == k) for k in range(p + n + d + 1)}
    return next(k for k in lo if all(lo[j][0] >= t for j in range(k, len(lo)))), lo, H
a, lo, H = solve(6, 5, 4, 25); ch = [3, 9, 10, 11, 15]
assert a == ch[2] == 10; said('Three, nine, ten', *map(w, ch)); said('Ten coins!')
assert lo[9] == (21, (6, 3, 0)) and lo[10][0] == 26
assert max(h[0] for h in H if h[1] < 25) == 9
said('Now add nickels', *[w(6 + 5 * i) for i in (1, 2, 3)]); said('A fourth nickel', w(26)); said('Six pennies and three nickels', w(9), w(lo[9][0])); said('Now add one more', w(lo[10][0]))
tot = 6 + 25 + 40; assert tot == 71; said('All fifteen coins', w(tot))
hi = lambda k: max(h[1] for h in H if h[0] == k)
assert (hi(5), hi(6)) == (45, 50) == (4 * 10 + 5, 4 * 10 + 2 * 5) and tot - hi(5) == 26 and tot - hi(6) == 21
said('If Ada takes ten', w(hi(5))); said('Seventy-one minus', w(hi(5)), w(26)); said('If she takes nine', w(hi(6))); said('Then she has only', w(21))
assert all(h[1] >= 26 for h in H if h[0] == 10)   # 'no grab of this size can be worth less'
# traps
assert min(h[0] for h in H if h[1] >= 25) == 3 and hi(3) == 30 and lo[3][0] == 3          # A lucky grab
assert 6 + 25 // 5 == ch[3] and 6 + 4 * 5 >= 25 > 6 + 3 * 5                               # D pennies ignored
assert 6 + 5 + 4 == ch[4]
said('Choice A', w(ch[0]), w(hi(3)), w(lo[3][0]) + ' cents'); said('Choice B', w(ch[1])); said('Choice D', w(ch[3])); said('Choice E', w(ch[4]))
# variant
v, lo, H = solve(3, 7, 5, 50); assert v == 12 and lo[11] == (48, (3, 7, 1)) and lo[12][0] == 58 and v not in ch
said('Twelve coins!'); said("That's thirty-eight", w(3 + 35), w(48)); said('A second dime', w(58)); said('Three plus seven', w(11)); said('Cheapest coins first', w(35))
print('OK', a, v)
