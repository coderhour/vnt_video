"""c3-173: five whole numbers, mean 8, median 8, only mode 5; largest number. Every spoken number is derived."""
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
CHOICES = [11, 13, 14, 17, 22]; INDEX = 1
mean, med, mode = 8, 8, 5
G = good(mean, med, mode); ans = max(L[4] for L in G)
assert ans == 13 == CHOICES[INDEX] and all(L[:3] == (5, 5, 8) for L in G)
best, = [L for L in G if L[4] == ans]; total = 5 * mean; front = 2 * mode + med; rest = total - front
say('question', 2, mean, med); say('question', 3, mode); say('question', 5, *CHOICES); say('asked', 1, med); say('asked', 2, mode)
say('sol1-forced', 1, mean, total); say('sol1-forced', 3, mode, med); say('sol1-forced', 4, mode, mode, med, front, rest)
assert not only_mode((5, 5, 8, 8, 14), 5) and min(L[3] for L in G) == med + 1
say('sol1-fourth', 1, med); say('sol1-fourth', 2, med); say('sol1-fourth', 3, med + 1, rest, med + 1); say('sol1-fourth', 4, ans)
say('sol1-fourth', 5, *best, total, med, mode)
below = 2 * (mean - mode); assert best[3] + best[4] - 2 * mean == below == 6
say('sol2', 2, mean - mode, mean, below); say('sol2', 3, mean, below); say('sol2', 4, med, below, below - 1); say('sol2', 5, below - 1, mean, ans)
assert best[3] - mean == 1 and best[4] - mean == below - 1      # one step for the fourth, the rest for the last
assert sum(x - mean for x in best) == 0      # the five blocks drawn on the sol2 beam balance on 8
say('traps', 1, rest - med, med); assert rest - med == 14
say('traps', 3, rest); assert rest == 22
three = 3 * mode + med; assert total - three == 17 and sorted((5, 5, 5, 8, 17))[2] == 5
say('traps', 4, total - three, mode, total, three); say('traps', 5, mode, med)
assert rest / 2 == 11 and not only_mode((5, 5, 8, 11, 11), 5); say('traps', 6, rest // 2, rest)
assert not any(L[4] in (11, 14, 17, 22) for L in G)
mean, med, mode = 12, 11, 7
G = good(mean, med, mode); v = max(L[4] for L in G); assert v == 23 and all(L[:3] == (7, 7, 11) for L in G)
best, = [L for L in G if L[4] == v]; total = 5 * mean; front = 2 * mode + med; rest = total - front
say('variant', 1, mean, med); say('variant', 2, mode); say('variant-answer', 1, total, 'sevens', med); say('variant-answer', 2, mode, mode, med, front, rest)
say('variant-answer', 3, med, med + 1); say('variant-answer', 4, rest, med + 1); say('variant-answer', 5, v); say('variant-answer', 6, *best, total, mode)
print('OK', ans, v)
