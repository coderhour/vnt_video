"""5 cherry, 7 lime, 9 lemon: fewest for at least 2 of each of two flavours (c1-865)."""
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

CH = [5, 10, 11, 12, 13]; IDX = 3
ok = lambda h: sum(c >= 2 for c in h) >= 2
L = (5, 7, 9); N = ('cherry', 'lime', 'lemon')
assert fewest_sure(L, ok) == 12 == CH[IDX] and biggest_fail(L, ok) == 11
assert ok((2, 2, 0)) and ok((0, 3, 6)) and not ok((1, 4, 0))
wild = [L[i] + 2 for i in range(3)]; assert wild == [7, 9, 11] and max(wild) == biggest_fail(L, ok)
for i in range(3):
    g = [L[j] if j == i else 1 for j in range(3)]; assert not ok(g) and sum(g) == wild[i]
    o = [N[j] for j in range(3) if j != i]
    say(f'All {w(L[i])} {N[i]}, plus one {o[0]} and one {o[1]}, makes {w(wild[i])} candies')
assert ok((2, 1, 9)) and ok((1, 2, 9))                     # the next candy is cherry or lime
# solution 2
for h in hands(L):
    if sum(h) == 12:
        s = sorted(h); assert s[2] <= 9 and s[0] + s[1] >= 3 and s[1] >= 2 and s[2] >= s[1]
assert 12 - 9 == 3 and 11 - 9 == 2
# traps
assert 2 * 2 + 1 == CH[0] and not ok((0, 0, 5))
assert 9 + 1 == CH[1] and not ok((1, 0, 9)) and not ok((0, 1, 9))
assert 9 + 1 + 1 == CH[2] and 9 + 2 + 2 == CH[4]
# variant
V = (6, 8, 11, 3)
assert fewest_sure(V, ok) == 15 and biggest_fail(V, ok) == 14 == 11 + 3 and not ok((1, 1, 11, 1))
say('six cherry, eight lime, eleven lemon and three mint'); say('Twelve candies'); say('Fifteen candies')
# recap rule: biggest group in full, one of every other group (every group has at least 2)
for Q in product(range(2, 7), repeat=3): assert biggest_fail(Q, ok) == max(Q) + 2
# pre-pause figures (asked hands: 2+2, 3+6, 4+1 candies) draw true counts: none equals the answer
assert all(n != 12 for n in (2 + 2, 3 + 6, 4 + 1)) and 4 + 1 + 4 + 9 + 5 != 12
# bags and rows drawn in Composition.tsx hold the question's counts (thumb: one of each flavor is outside the bag)
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
for name, n in (('BAG3', L), ('BAG4', V), ('BAGT', tuple(c - 1 for c in L))): assert f'const {name} = mkPts({list(n)},' in SRC, name
assert 'items={rep(LE, 9, wd(scene, 1' in SRC  # recap: the biggest group in full
print('ok: 12 (D), variant 15')
