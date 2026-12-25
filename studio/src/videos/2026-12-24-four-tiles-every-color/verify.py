import json, os
from itertools import product, combinations
from math import comb
from fractions import Fraction as F
D = os.path.dirname(os.path.abspath(__file__)) + '/'
Q, QID, IDX = 'amc_practice_amc8_counting_template', 'c1-731', 0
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

def rows(n): return [r for r in product('RWB', repeat=n) if all(a != b for a, b in zip(r, r[1:]))]
def full(rs): return [r for r in rs if len(set(r)) == 3]
all4 = rows(4); ans = len(full(all4)); bad = [r for r in all4 if len(set(r)) < 3]
assert ans == CH[q['correct_index']] and q['correct_index'] == IDX
said('is it {}, {}, {}, {}, or {}?', *CH)
said('Three times two times two times two is {} rows', len(all4)); assert len(all4) == 3 * 2**3
assert all(len(set(r)) == 2 and r[0] == r[2] and r[1] == r[3] for r in bad)   # no one-color row, all alternate
said('Three times two is {} bad rows', len(bad)); said('{} minus {}. So the number of rows is… {} rows!', len(all4), len(bad), ans)
assert tuple('RWRB') in full(all4) and tuple('RWRW') in bad                    # the asked examples
# solution 2: twins
sp = sorted({tuple(i + 1 for i in range(4) if r.count(r[i]) == 2) for r in full(all4)})
assert sp == [(1, 3), (1, 4), (2, 4)]
O = {1: 'first', 2: 'second', 3: 'third', 4: 'last'}; said('{}, {}, or {}. That\'s {} ways', *[f'{O[a]} and {O[b]}' for a, b in sp], len(sp))
said('{} ways to place the twins, times {} colors, times {} orders. {} again', len(sp), 3, 2, ans); pairs = list(combinations(range(4), 2)); touch = [p for p in pairs if p[1] - p[0] == 1]
said('{} spots make {} pairs, and the other {} pairs touch', 4, len(pairs), len(touch))
assert len(sp) * 3 * 2 == ans
# traps
alln = len(list(product('RWB', repeat=4))); said('{} is three times three times three times three', alln)
notouch = len(full(product('RWB', repeat=4))); said('{} is what you\'d get if you used all three colors', notouch)
said('{} pairs of spots, times three colors, times two orders, is {}. But half', len(pairs), notouch); assert 2 * len(touch) == len(pairs)
said('{} is what you\'d get if you doubled an extra time', 3 * 2**4)
assert sorted([ans, len(all4), alln, notouch, 48]) == sorted(CH)
# variant: five tiles
a5 = rows(5); b5 = [r for r in a5 if len(set(r)) < 3]; v = len(full(a5)); assert v == 42 and len(b5) == 6
said('is {}. then take away', len(a5)); said('{} minus {}. So the number of rows is… {} rows!', len(a5), len(b5), v)
print('OK')
