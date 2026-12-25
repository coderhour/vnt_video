"""3 of 6 corners of a regular hexagon; P(center strictly inside)"""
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

from math import cos, sin, pi
def kinds(n):
    P = [(cos(2 * pi * i / n), sin(2 * pi * i / n)) for i in range(n)]; r = {'in': [], 'on': [], 'out': []}
    for t in combinations(range(n), 3):
        A = [P[i] for i in t]; c = [A[i][0] * A[(i + 1) % 3][1] - A[i][1] * A[(i + 1) % 3][0] for i in range(3)]
        r['on' if min(map(abs, c)) < 1e-9 else 'in' if min(c) > 0 else 'out'].append(t)
        g = gaps(t, n)     # the gap rule used in Solution 2, variant and recap
        assert (t in r['in']) == (2 * max(g) < n)
        if r['on'] and r['on'][-1] == t: assert 2 * max(g) == n
    return r
def gaps(t, n): return (t[1] - t[0], t[2] - t[1], n - t[2] + t[0])
r = kinds(6); N = sum(map(len, r.values())); p = F(len(r['in']), N)
ch = [F(1, 20), F(1, 10), F(1, 5), F(1, 2), F(7, 10)]
assert p == ch[1] and N == 20 and [len(r[k]) for k in ('on', 'out', 'in')] == [12, 6, 2]
said('Is it one over', *map(fr, ch)); said('One over ten.', fr(p)); said('In order: six', w(120)); said('But each triangle', w(20))
opp = [t for t in combinations(range(6), 3) if any(b - a == 3 for a, b in combinations(t, 2))]
assert set(opp) == set(r['on']) and 3 * 4 == 12; said('Three opposite pairs', w(12))
assert all(sorted(gaps(t, 6)) == [1, 1, 4] for t in r['out']) and all(gaps(t, 6) == (2, 2, 2) for t in r['in'])
assert [g for g in {gaps(t, 6) for t in combinations(range(6), 3)} if max(g) < 3] == [(2, 2, 2)]
assert all(sum(b - a == 3 for a, b in combinations(t, 2)) <= 1 for t in combinations(range(6), 3))   # never two opposite pairs
said('Twelve plus six', w(18), w(2))
# traps
assert F(12 + 2, 20) == ch[4]; assert F(1, 20) == ch[0]; assert F(4, 20) == ch[2]; assert F(10, 20) == ch[3]
said('Choice E', fr(ch[4]), w(12 + 2)); said('Choice A', fr(ch[0])); said('Choice D', fr(ch[3])); said('Choice C', fr(ch[2]), w(4), w(len(r['in'])))
# variant
r = kinds(7); v = F(len(r['in']), 35); assert sum(map(len, r.values())) == 35 and v == F(2, 5) and v not in ch and not r['on']
c = {}
for t in r['in']: c.setdefault(tuple(sorted(gaps(t, 7), reverse=True)), []).append(t)
assert {k: len(x) for k, x in c.items()} == {(3, 3, 1): 7, (3, 2, 2): 7}
said("That's three, three and one", 'three, two and two'); said('Seven corners give', w(7), w(14)); said('Seven times six', w(210), w(35)); said('Two over five.', fr(v))
print('OK', p, v)
