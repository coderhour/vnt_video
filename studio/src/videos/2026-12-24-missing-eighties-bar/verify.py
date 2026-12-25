import json, os
from itertools import product, combinations
from math import comb
from fractions import Fraction as F
D = os.path.dirname(os.path.abspath(__file__)) + '/'
Q, QID, IDX = 'amc_practice_amc8_mixed_template', 'c1-260', 2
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

import re
def sizes(b50, b60, b70, b90): return [x for x in range(0, 500) if x > max(b50, b60, b70, b90) and 2*(b50+b60+b70) > b50+b60+b70+x+b90]
t = re.search(r'<title>(.*?)</title>', q['figure']).group(1)
B = [int(x) for x in re.findall(r'(\d+)(?: students)? scored', t)]; assert B == [2, 5, 8, 3], B     # read from the bank figure
# the drawn bars agree with the title (13.33 px per student)
H = [round(float(h) / (160/12)) for h in re.findall(r'<rect [^>]*height="([\d.]+)"', q['figure'])]; assert H == B, H
X = sizes(*B); assert X == [9, 10, 11] and CH[q['correct_index']] == len(X) and q['correct_index'] == IDX
said('Is it {}, {}, {}, {}, or {}?', *CH)
said('{} students in the fifties, {} in the sixties, {} in the seventies, {} in the nineties', *B)
low = sum(B[:3]); seen = sum(B); said('is {} students. {} is half of {}', low, low, 2*low); said('at most {} students', 2*low - 1)
said('add up to {}: those {}, plus the {} in the nineties', seen, low, B[3]); said('{} minus {} is {}', 29, seen, X[-1]); assert 29 - seen == X[-1]
said('{}, {}, {}. So the number of possible sizes', *X); assert X[-1] + B[3] == low - 1 == 14
said('With eleven, it\'s {} against {}', low, 11 + 3); said('With twelve, it\'s {} against {}', low, 12 + 3)
# traps
up = [x for x in range(99) if 2*low > seen + x]; tie_low = [x for x in up if x >= 8]; assert len(tie_low) == 4
half = [x for x in range(9, 99) if 2*low >= seen + x]; assert len(half) == 4 and half[-1] == 12
both = [x for x in range(8, 99) if 2*low >= seen + x]; assert len(both) == 5 and (both[0], both[-1]) == (8, 12)
assert X[-1] - X[0] == 2 and len(X[:1]) == 1 and sorted([1, 2, 3, 4, 5]) == CH
# variant
W = [4, 5, 9, 2]; Y = sizes(*W); assert Y == list(range(10, 16)) and len(Y) == 6 and 6 not in W
said('{} in the fifties, {} in the sixties, {} in the seventies, {} in the nineties', *W); said('is {} students. The other team must be smaller: at most {}', sum(W[:3]), sum(W[:3]) - 1)
assert 17 - 2 == 15; said(lst(Y[:-1]) + ' or ' + w(Y[-1])); said('{} sizes!', len(Y))
print('OK')
