"""10 cards of each of 4 colours: fewest for two of one colour and two of another (c1-864)."""
import json, os
from itertools import product, permutations, combinations
from functools import lru_cache
T = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes'] for l in s['lines']]
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def w(n):
    """number -> spoken words"""
    if n < 20: return W[n]
    if n >= 100: return W[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
def say(text):
    """the derived wording must be spoken in one line (case ignored)"""
    assert any(text.lower() in l.lower() for l in T), 'not spoken: ' + text

def hands(L): return product(*[range(c + 1) for c in L])
def biggest_fail(L, ok): return max(sum(h) for h in hands(L) if not ok(h))
def fewest_sure(L, ok):
    bad = {sum(h) for h in hands(L) if not ok(h)}          # sizes that can still fail
    return next(n for n in range(sum(L) + 1) if all(m not in bad for m in range(n, sum(L) + 1)) and n not in bad)

CH = [5, 8, 13, 14, 17]; IDX = 3
def reach(m): return lambda h: sum(c >= m for c in h) >= 2
L = (10,) * 4; ok = reach(2)
assert fewest_sure(L, ok) == 14 == CH[IDX] and biggest_fail(L, ok) == 13 == 10 + 3
assert ok((2, 2, 0, 0)) and not ok((4, 0, 0, 0))
h = (10, 1, 1, 1); assert sum(h) == 13 and not ok(h)
for i in (1, 2, 3): assert ok([c + (j == i) for j, c in enumerate(h)])
# solution 2: at least three colours sit at 0 or 1, each leaving 9+ behind
bad = [g for g in hands(L) if not ok(g)]
assert min(sum(c <= 1 for c in g) for g in bad) == 3 and 10 - 1 == 9
assert min(40 - sum(g) for g in bad) == 27 == 3 * 9 and 40 - 27 == 13 and sum(L) == 40
# traps
one = lambda h: max(h) >= 2
assert fewest_sure(L, one) == CH[0] == 4 + 1 and not ok((2, 1, 1, 1))
assert 2 * 4 == CH[1] and not ok((8, 0, 0, 0))
assert CH[2] == 13 and all(ok(g) for g in hands(L) if sum(g) == CH[4])
# variant: 12 each, three and three
V = (12,) * 4; assert sum(V) == 48
assert fewest_sure(V, reach(3)) == 19 and biggest_fail(V, reach(3)) == 18 == 12 + 3 * 2
assert not reach(3)((12, 2, 2, 2))
say('Fourteen cards'); say('Nineteen cards')
print('ok: 14 (D), variant 19')
