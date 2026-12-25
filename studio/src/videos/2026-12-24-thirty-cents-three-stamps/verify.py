"""c1-646: combinations of 3c, 5c, 10c stamps making 30c. Answer 7 (C). Variant (4c, 5c, 10c making 40c): 9."""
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
CH = [5, 6, 7, 8, 10]
def ways(a, total): return [(x, y, z) for z in range(total // 10 + 1) for y in range(total // 5 + 1) for x in range(total // a + 1) if a * x + 5 * y + 10 * z == total]
W = ways(3, 30); ans = len(W); assert ans == 7 == CH[2]
said('question', ls(CH, last=', or ')); assert (0, 6, 0) in W
hidden(7, ORDER[ORDER.index('asked'):ORDER.index('sol1-more')], 'seven')
# solution 1: by tens
by = [[y for x, y, z in W if z == t] for t in range(4)]
assert by == [[0, 3, 6], [1, 4], [2], [0]]
def bad(t): r = 30 - 10 * t; return [(y, r - 5 * y) for y in range(r // 5 + 1) if (r - 5 * y) % 3]
assert bad(0) == [(1, 25), (2, 20), (4, 10), (5, 5)] and bad(1) == [(0, 20), (2, 10), (3, 5)] and bad(2) == [(0, 10), (1, 5)]
said('sol1-none', ls([y for y, _ in bad(0)], last=' or ') + ' fives leave ' + ls([r for _, r in bad(0)], last=' or '))
said('sol1-more', ls([y for y, _ in bad(1)], last=' or ') + ' fives leave ' + ls([r for _, r in bad(1)], last=' or '))
said('sol1-more', ls([len(b) for b in by], sep=' plus ', last=' plus '))
# solution 2: by threes
th = {x: [z for a, y, z in W if a == x] for x in sorted({x for x, _, _ in W})}
assert th == {0: [0, 1, 2, 3], 5: [0, 1], 10: [0]} and 15 * 3 == 45 > 30
# traps
assert ans - len(by[3]) == 6 == CH[1] and ans - len(by[3]) - len(by[2]) == 5 == CH[0]
assert ans + 1 == 8 == CH[3]            # three tens counted a second time inside the two-tens case
assert 4 + 3 + 2 + 1 == 10 == CH[4] and [len(b) for b in by] != [4, 3, 2, 1]
# variant
Z = ways(4, 40); assert len(Z) == 9
assert {x: [z for a, y, z in Z if a == x] for x in sorted({a for a, _, _ in Z})} == {0: [0, 1, 2, 3, 4], 5: [0, 1, 2], 10: [0]}
assert [x for x in range(16) if 3 * x % 5 == 0] == [0, 5, 10, 15] and [x for x in range(15) if 4 * x % 5 == 0] == [0, 5, 10] and 4 * 10 == 40
said('traps', ls([4, 3, 2, 1])); hidden(9, ['variant', 'try2'], 'nine')
print('OK')
