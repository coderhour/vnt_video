"""c2-839: amounts that 5c and 7c stamps cannot make. Answer 12 (C). Variant (3c and 8c): 7."""
import json, os
from itertools import product, combinations
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']).lower() for s in _n['scenes']}
ORDER = [s['id'] for s in _n['scenes']]
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TT = '. . twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return TT[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, text):
    """the spoken scene contains this text, built from computed numbers"""
    assert text.lower() in SC[scene], (scene, text)
def ls(xs, sep=', ', last=None):
    xs = [w(x) for x in xs]
    return sep.join(xs) if last is None else sep.join(xs[:-1]) + last + xs[-1]
def hidden(n, scenes, phrase):
    for s in scenes: assert phrase.lower() not in SC[s], ('leak', s, n)
CH = [10, 11, 12, 13, 23]
N = 500
def fails(a, b):
    can = {a * i + b * j for i in range(N // a + 1) for j in range(N // b + 1)}
    return [n for n in range(1, N) if n not in can]
F = fails(5, 7); ans = len(F)
assert ans == 12 == CH[2] and F == [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]
said('question', ls(CH, last=', or '))
assert 5 + 2 * 7 == 19 and 8 in F and 8 - 5 == 3 and 8 - 7 == 1 and 3 in F and 1 in F
hidden(12, ORDER[ORDER.index('asked'):ORDER.index('sol1-run')], 'twelve')
# solution 1: every mark from 0..4 sevens; the run 24..28; the unmarked list
marks = {7 * s + 5 * f for s in range(5) for f in range(6)}
assert {17, 22, 27} <= {7 + 5 * f for f in range(6)} and {19, 24} <= {14 + 5 * f for f in range(6)} and 26 == 21 + 5 and 28 == 4 * 7
assert set(range(24, 29)) <= marks and max(F) == 23; said('sol1-run', ls(range(24, 29)))
assert [n for n in range(1, 24) if n not in marks] == F
said('sol1-run', ls(F[:8]) + ". that's " + w(8)); said('sol1-run', ls(F[8:], last=' and ') + ". that's " + w(4) + ' more')
# solution 2: first number that works in each column of a 5-wide chart
def cols(a, b):
    out = []
    for s in range(a):
        first = b * s if s else a
        above = [n for n in range(1, first) if n % a == first % a]
        assert all(n in fails(a, b) for n in above); out.append((first, len(above)))
    assert len({f % a for f, _ in out}) == a
    return out
C = cols(5, 7); assert C == [(5, 0), (7, 1), (14, 2), (21, 4), (28, 5)] and 1 + 2 + 4 + 5 == ans
# traps
assert max(F) == 23 == CH[4] and 23 - ans == 11 == CH[1]
assert len([f for f in F if f not in (18, 23)]) == 10 == CH[0] and ans + 1 == 13 == CH[3] and 24 == 2 * 5 + 2 * 7
# variant
G = fails(3, 8); assert len(G) == 7 and cols(3, 8) == [(3, 0), (8, 2), (16, 5)]
assert [n for n in G if n % 3 == 2] == [2, 5]
c = [n for n in G if n % 3 == 1]; assert len(c) == 5 and c[0] == 1 and c[-1] == 13
can = [n for n in range(1, 60) if n not in F]
assert next(n for n in can if all(n + k in can for k in range(5))) == 24   # first five in a row; four in a row (19-22) is not enough
assert set(range(19, 23)) <= set(can) and 23 in F
said('sol2', 'no sevens: five. one seven: seven. then fourteen, twenty-one and twenty-eight')
said('sol2', ls([n for _, n in C if n], sep=' plus ', last=' plus ') + ' is ' + w(ans)); hidden(7, ['variant', 'try2'], 'seven')
print('OK')
