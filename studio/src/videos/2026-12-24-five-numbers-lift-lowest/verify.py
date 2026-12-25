"""c2-530: five whole numbers, mean 6, median 7, only mode 8; largest smallest number. Every spoken number is derived."""
import json, os
from math import lcm
from itertools import count
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = {s['id']: s['lines'] for s in json.load(open(HERE + '/narration.json'))['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def say(scene, line, *parts):
    """The spoken line (1-based) contains every part, in order; the parts are built from computed numbers."""
    t = TEXT[scene][line - 1].lower(); i = 0
    for p in parts:
        p = (w(p) if isinstance(p, int) else p).lower()
        j = t.find(p, i); assert j >= 0, (scene, line, p, t); i = j + len(p)
def lists(n, total, lo=0):
    if n == 1:
        if total >= lo: yield (total,)
        return
    for x in range(lo, total // n + 1):
        for r in lists(n - 1, total - x, x): yield (x,) + r
def only_mode(L, m):
    c = Counter(L); return all(c[m] > k for x, k in c.items() if x != m)
def good(mean, med, mode):
    return [L for L in lists(5, 5 * mean) if L[2] == med and only_mode(L, mode)]
CHOICES = [1, 2, 3, 4, 7]; INDEX = 2
mean, med, mode = 6, 7, 8
G = good(mean, med, mode); ans = max(L[0] for L in G)
assert ans == 3 == CHOICES[INDEX] and all(L[3] == L[4] == mode for L in G)
best, = [L for L in G if L[0] == ans]; total = 5 * mean; forced = med + 2 * mode; rest = total - forced
say('question', 2, mean, med); say('question', 3, mode); say('question', 5, *CHOICES)
say('sol1-forced', 1, mean, total); say('sol1-forced', 2, mode); say('sol1-forced', 3, med, mode)
say('sol1-forced', 4, med, mode, mode, forced, rest); say('sol1-split', 1, rest)
assert (ans + 1) * 2 > rest; say('sol1-split', 2, ans + 1, ans + 1, 2 * (ans + 1)); say('sol1-split', 3, ans + 1); say('sol1-split', 4, ans)
say('sol1-split', 5, *best, total); assert Counter(best)[mode] == 2 and len(set(best)) == 4
assert not any(L[0] in (4, 7) for L in G)
low = (4, 5, med, mode, mode); assert not only_mode((4, 4, med, mode, mode), mode)
say('sol2', 4, 4, 5, med, mode, mode, sum(low)); assert sum(low) > total
say('sol2', 5, ans, *best, total)
for line, c in ((1, 1), (2, 2)):
    L, = [L for L in G if L[0] == c]; say('traps', line, c, *L)
say('traps', 3, best[1]); say('traps', 4, med)
mean, med, mode = 12, 14, 17
G = good(mean, med, mode); v = max(L[0] for L in G); assert v == 5
best, = [L for L in G if L[0] == v]; total = 5 * mean; rest = total - med - 2 * mode
say('variant', 1, mean, med); say('variant', 2, mode); say('variant-answer', 1, total, med, mode)
say('variant-answer', 2, med, med + 2 * mode, rest)
assert rest == 12 and not only_mode((6, 6, med, mode, mode), mode)
say('variant-answer', 3, rest // 2, rest // 2, rest); say('variant-answer', 4, rest // 2); say('variant-answer', 5, v); say('variant-answer', 6, *best, total, mode)
import re
before = [l for k in ('intro', 'question', 'asked', 'try1', 'sol1-forced') for l in TEXT[k]] + TEXT['sol1-split'][:3]
assert not any(re.search(r'(?<!-)\bthree\b', l.lower()) for l in before if l != TEXT['question'][4])      # the answer is not heard early
print('OK', ans, v)
