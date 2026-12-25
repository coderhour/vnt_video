"""3 nickels, 2 dimes, 1 quarter; three at random; P(exactly 25 cents)"""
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

def groups(n, d, q): return list(combinations([5] * n + [10] * d + [25] * q, 3))
G = groups(3, 2, 1); good = [g for g in G if sum(g) == 25]; p = F(len(good), len(G))
ch = [F(1, 20), F(1, 10), F(3, 20), F(1, 5), F(3, 10)]
assert p == ch[2] == F(3, 20) and len(G) == 20
said('Is it one over', *map(fr, ch)); said('Three over twenty.', fr(p))
said('In order: six', w(6), w(5), w(4), w(6 * 5 * 4)); said('One hundred twenty over six', w(120 // 6))
# quarter always overshoots; nickels/dimes totals by number of dimes
assert min(sum(g) for g in G if 25 in g) > 25
tot = {g.count(10): sum(g) for g in G if 25 not in g}
assert tot == {0: 15, 1: 20, 2: 25}
said('So all three coins are nickels', w(tot[0])); said('One dime and two nickels', w(tot[1]), w(tot[2]))
assert all(sorted(g) == [5, 10, 10] for g in good); said('So there are three good', w(len(good)))
# one at a time
perms = list(permutations([5] * 3 + [10] * 2 + [25], 3)); one = [F(perms.count(o), len(perms)) for o in ((5, 10, 10), (10, 5, 10), (10, 10, 5))]
assert one == [F(1, 20)] * 3 and F(3, 6) * F(2, 5) * F(1, 4) == F(1, 20) and 3 * 2 * 1 == 6 and 6 * 5 * 4 == 120 and sum(one) == p
said('Three over six, times', 'two over five', 'one over four', 'six over one hundred twenty')
# traps
assert F(len({tuple(sorted(g)) for g in good}), 20) == ch[0]
assert F(2, 20) == ch[1]; assert F(len(good) + 1, 20) == ch[3]; assert F(3 * 2, 20) == ch[4]
said('Choice A', fr(ch[0])); said('Choice B', fr(ch[1]), w(2), w(20)); said('Choice D', fr(ch[3]), w(len(good) + 1)); said('Choice E', fr(ch[4]), w(3 * 2))
# variant
G = groups(4, 2, 1); good = [g for g in G if sum(g) == 40]
assert max(sum(g) for g in G if 25 not in g) == 25 and all(sorted(g) == [5, 10, 25] for g in good)
v = F(len(good), len(G)); assert v == F(8, 35) and len(G) == 35 == 7 * 6 * 5 // 6 and v not in ch
said('Eight over thirty-five.', fr(v)); said('Seven times six', w(210), w(35)); said('Four nickels times two', w(4 * 2))
print('OK', p, v)
