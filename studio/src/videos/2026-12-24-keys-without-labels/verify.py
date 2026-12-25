"""5 keys, 5 locks: fewest tries sure to match all (c1-861)."""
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

CH = [5, 10, 15, 20, 25]; IDX = 1

def full_minimax(n):
    """exact game value: best plan against the worst luck, over every state (small n)"""
    @lru_cache(None)
    def f(S):
        if len(S) == 1: return 0
        best = 99
        for k in range(n):
            for l in range(n):
                y = frozenset(p for p in S if p[k] == l); no = S - y
                if y and no: best = min(best, 1 + max(f(y), f(no)))
        return best
    return f(frozenset(permutations(range(n))))
assert [full_minimax(n) for n in (2, 3, 4)] == [1, 3, 6]

def plan(p):
    """our plan: key by key, skip matched locks, never test the last lock left"""
    left = list(range(len(p))); per = []
    for k in range(len(p)):
        t = 0
        for l in left[:-1]:
            t += 1
            if p[k] == l: break
        per.append(t); left.remove(p[k])
    return per
def worst(n):
    P = [plan(p) for p in permutations(range(n))]
    return max(map(sum, P)), [max(c) for c in zip(*P)]
tot, per = worst(5)
assert per == [4, 3, 2, 1, 0] and tot == sum(per) == 10 == CH[IDX]
say(' plus '.join(map(w, per)))

# Lower bound for n = 5, exact: with 'miss' as the answer whenever a miss is possible, the misses alone must leave one matching.
off = {(i, j): 1 << b for b, (i, j) in enumerate((i, j) for i in range(5) for j in range(5) if i != j)}
masks = sorted({sum(off[i, p[i]] for i in range(5) if p[i] != i) for p in permutations(range(5))} - {0}, key=lambda m: bin(m).count('1'))
def forced(ms): return all(m & ms for m in masks)
assert not any(forced(sum(c)) for c in combinations(off.values(), 9))     # 9 misses never settle it
assert any(forced(sum(c)) for c in [tuple(off[i, j] for i, j in off if i < j)])   # 10 can

def pairs(n): return len(list(combinations(range(n), 2)))
assert pairs(5) == 5 * 4 // 2 == 10
# a miss (key i in lock of key j) belongs to exactly one pair, so pairs need separate misses
assert len({(i, j) for i, j in off}) == 2 * pairs(5)
say('five times four is twenty'); say('Half of twenty is ten pairs')

# a hit we already knew leaves the consistent matchings unchanged; swapping an untested pair keeps every miss true
allp = list(permutations(range(5))); ident = tuple(range(5))
for i, j in combinations(range(5), 2):
    miss = [c for c in off if set(c) != {i, j}]               # every other possible miss made
    fits = [p for p in allp if all(p[a] != b for a, b in miss)]
    swap = list(ident); swap[i], swap[j] = j, i
    assert sorted(fits) == sorted([ident, tuple(swap)])       # still two matchings: not sure

# traps
assert 5 * 1 == CH[0] and 5 - 1 == 4                       # one miss leaves four locks
assert sum(range(1, 6)) == CH[2]; say(' plus '.join(w(i) for i in range(5, 0, -1)))
assert CH[2] - tot == 5; say("five extra tries")
assert 5 * 4 == CH[3] and 5 * 5 == CH[4]

# variant: 7 keys
v, vp = worst(7)
assert vp == [6, 5, 4, 3, 2, 1, 0] and v == pairs(7) == 7 * 6 // 2 == 21 and 7 * 6 == 42
say(', '.join(w(i) for i in vp[1:-1]) + ' and zero'); say('Twenty-one tries')
print('ok: 10 (B), variant 21')
