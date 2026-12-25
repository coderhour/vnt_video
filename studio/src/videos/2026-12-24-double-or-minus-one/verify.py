"""Keys x2 and -1, from 1 to 100 in the fewest presses (mock c1-018)."""
import json, os
from itertools import product, permutations, combinations, combinations_with_replacement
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

CH = [8, 9, 10, 11, 12]; IDX = 2
def levels(start, depth):
    """every number (0 and negatives too) by its fewest presses; no upper cap"""
    seen = {start: 0}; cur = [start]
    for d in range(1, depth + 1):
        nxt = []
        for n in cur:
            for m in (2 * n, n - 1):
                if m not in seen: seen[m] = d; nxt.append(m)
        cur = nxt
    return seen
D = levels(1, 13)
def back(t):
    c = [t]
    while c[-1] != 1: c.append(c[-1] // 2 if c[-1] % 2 == 0 else c[-1] + 1)
    return c
C = back(100)
assert C == [100, 50, 25, 26, 13, 14, 7, 8, 4, 2, 1] and len(C) - 1 == 10 == D[100] == CH[IDX]
F = C[::-1]; dbl = [b == 2 * a and b != a - 1 for a, b in zip(F, F[1:])]
assert dbl.count(True) == 7 and dbl.count(False) == 3
assert 2 * 3 == 6 and 3 - 1 == 2
# the undo rule gives the fewest presses for every target we can check
assert all(len(back(t)) - 1 == D[t] for t in range(1, 1500) if t in D)
assert all(t in D for t in range(1, 129))
# solution 2: a minus one with k doubles still to come takes away 2**k
P = [2 ** k for k in range(12)]
assert 2 ** 6 == 64 < 100 and 2 ** 7 - 100 == 28
took = [2 ** sum(dbl[i + 1:]) for i, x in enumerate(dbl) if not x]
assert took == [16, 8, 4] and sum(took) == 28
say(' plus '.join(map(w, took)) + ' is ' + w(28))
assert 28 not in P and not any(a + b == 28 for a in P for b in P)
two = sorted({a + b for a in P for b in P}); assert max(x for x in two if x < 28) == 24 == 16 + 8 and min(x for x in two if x > 28) >= 32
assert not any(24 < x < 32 for x in two) and 16 + 16 == 32
assert 2 ** 8 == 256 and 256 - 100 == 156 and 156 not in P and 8 + 2 == 10
assert all(2 ** n > 100 and n + 1 >= 10 for n in range(9, 14))
need = next(m for m in range(1, 9) if any(sum(c) == 28 for c in combinations_with_replacement(P, m)))
assert need == 3 and 7 + need == 10                        # seven doubles need three minus ones
# every way to spend 8 or 9 presses fails, whatever the mix of doubles and minus ones
def ends(n):
    s = {1}
    for _ in range(n): s = {m for x in s for m in (2 * x, x - 1)}
    return s
assert 100 not in ends(8) | ends(9) and 100 in ends(10)
# traps
assert 7 + 1 == CH[0] and 7 + 2 == CH[1] and len(C) == CH[3]
assert 2 * 1 - 1 == 1 and 2 + D[100] == CH[4]
# variant
V = back(52); assert V == [52, 26, 13, 14, 7, 8, 4, 2, 1] and len(V) - 1 == 8 == D[52]
assert 64 - 52 == 12 == 8 + 4
f = V[::-1]; d = [b == 2 * a for a, b in zip(f, f[1:])]; assert d.count(True) == 6
assert [2 ** sum(d[i + 1:]) for i, x in enumerate(d) if not x] == [8, 4]
say('Ten presses'); say('Eight presses')
print('ok: 10 (C), variant 8')
