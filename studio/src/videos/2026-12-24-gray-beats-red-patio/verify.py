import json, os
from itertools import product, combinations
from math import comb
from fractions import Fraction as F
D = os.path.dirname(os.path.abspath(__file__)) + '/'
Q, QID, IDX = 'amc_practice_amc8_mixed_template', 'c1-847', 2
q = next(x for x in json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + Q + '.json'))['questions'] if x['id'] == QID)
CH = [int(c.strip('\\()')) for c in q['choices']]
TXT = ' '.join(l for s in json.load(open(D + 'narration.json'))['scenes'] for l in s['lines']).lower()
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(t, *a):  # the narration says this, with the DERIVED numbers filled in as words
    t = t.format(*[w(x) if isinstance(x, int) else x for x in a]).lower()
    assert t in TXT, 'not in narration: ' + t
lst = lambda xs: ', '.join(map(w, xs))

def tiles(n):  # count edge / inside tiles by position
    red = sum(1 for x in range(n) for y in range(n) if x in (0, n-1) or y in (0, n-1)); return n*n - red, red
def solve(d): return [n for n in range(1, 120) if tiles(n)[0] - tiles(n)[1] == d]
assert solve(56) == [12] and CH[q['correct_index']] == 144 and q['correct_index'] == IDX
said('or {}?', CH[-1]); said('is it {}, {}, {}, {}, or {}?', *CH)
g, r = tiles(6); said('That\'s {} gray tiles. The whole patio has {}, so the other {} are red', g, 36, r); assert r > g
g, r = tiles(8); said('{} gray, and {} red. Gray leads by {}', g, r, g - r)
for n in (10, 11): g, r = tiles(n); said('Side {}: {} gray, {} red. Gray leads by {}', n, g, r, g - r)
g, r = tiles(12); said('Side {}: {} gray, {} red. The lead is {}', 12, g, r, g - r)
for n in range(6, 119):  # each step up: +4 red, a lot more gray, so the lead grows
    a, b = tiles(n), tiles(n + 1); assert b[1] - a[1] == 4 and b[0] - a[0] > 8
# solution 2: gray n x n, red = 4n + 4; n(n-4) = lead + 4
for n in range(4, 60): g, r = tiles(n + 2); assert r == 4*n + 4 and g - r == n*(n-4) - 4
assert [n for n in range(5, 999) if n*(n-4) == 60] == [10]; said('or {} tiles', 60)
# traps
assert CH[0] == tiles(12)[0] and CH[1] == (10 + 1)**2 and CH[4] == (12 + 2)**2 and CH[3] == 13**2
g, r = tiles(13); said('That has {} gray and {} red. The lead there is {}', g, r, g - r)
# variant
assert solve(136) == [16]; g, r = tiles(16); assert [n for n in range(5, 999) if n*(n-4) == 140] == [14]
said('{} plus four, or {} tiles', 136, 140); said('Sixteen times sixteen is… {} tiles!', 256); said('{} gray minus {} red is {}', g, r, g - r)
# pre-pause sample patio is 6 x 6: not a choice, and red (not gray) is ahead
assert 36 not in CH
src = open(D + 'Composition.tsx').read()
before = src[src.index('const Intro:'):src.index('const Ring:')]  # every scene up to the pause draws only the sample
assert 'const SAMPLE = 6;' in src and before.count('<Patio n=') == before.count('<Patio n={SAMPLE}') == before.count('<Sample ') == 4
print('OK')
