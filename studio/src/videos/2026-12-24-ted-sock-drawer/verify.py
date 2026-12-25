"""10 socks of each of 4 colours: fewest to be sure of 3 pairs (c1-868)."""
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

CH = [6, 7, 8, 9, 10]; IDX = 3
pairs = lambda h: sum(c // 2 for c in h)
L = (10,) * 4                                              # red, blue, green, black
three = lambda h: pairs(h) >= 3
assert fewest_sure(L, three) == 9 == CH[IDX] and biggest_fail(L, three) == 8
assert 2 * 2 + 4 == 8
h = (5, 1, 1, 1); assert sum(h) == 8 and pairs(h) == 2 and h[0] // 2 == 2 and h[0] % 2 == 1
for i in range(4): assert pairs([c + (j == i) for j, c in enumerate(h)]) == 3
# EVERY failing hand of 8 has a single of each colour, so any next sock makes the third pair
assert all(all(c % 2 for c in g) for g in hands(L) if sum(g) == 8 and not three(g))
# solution 2
assert max(sum(c % 2 for c in g) for g in hands(L)) == 4
assert 9 - 4 == 5 and min(2 * pairs(g) for g in hands(L) if sum(g) == 9) == 6 and 6 // 2 == 3
assert min(2 * pairs(g) for g in hands(L) if sum(g) == 8) == 4
assert [n // 2 for n in (2, 4, 3)] == [1, 2, 1]            # asked scene
# traps
assert 3 * 2 == CH[0] and 3 * 2 + 1 == CH[1]
g = (5, 1, 1, 0); assert sum(g) == 7 and pairs(g) == 2; say('five red, one blue and one green')
assert CH[2] == biggest_fail(L, three) and 8 + 2 == CH[4]
# variant: 5 colours, 8 each, 4 pairs
V = (8,) * 5; four = lambda h: pairs(h) >= 4
assert fewest_sure(V, four) == 12 and biggest_fail(V, four) == 11 == 3 * 2 + 5
g = (7, 1, 1, 1, 1); assert sum(g) == 11 and pairs(g) == 3
say('Nine socks'); say('Twelve socks')
print('ok: 9 (D), variant 12')
