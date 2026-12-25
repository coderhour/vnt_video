import json, os
from itertools import product, combinations
from math import comb
from fractions import Fraction as F
D = os.path.dirname(os.path.abspath(__file__)) + '/'
Q, QID, IDX = 'amc_practice_amc8_counting_template', 'c1-984', 1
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

def p(r, b):  # brute force over ordered draws
    m = 'R' * r + 'B' * b; o = [(i, j) for i in range(r+b) for j in range(r+b) if i != j]
    return F(sum(m[i] != m[j] for i, j in o), len(o))
def solve(n, t): return [r for r in range(1, n) if p(r, n - r) == t and r < n - r]
assert solve(12, F(9, 22)) == [3] and CH[q['correct_index']] == 3 and q['correct_index'] == IDX
said('Is it {}, {}, {}, {}, or {}?', *CH)
said('Twelve times eleven is {}', 12*11); said('cut it in half: {} pairs', comb(12, 2))
m = F(9, 22) * comb(12, 2); assert m == 27; said('That\'s {} out of {}', int(m), 66); assert 9*3 == 27 and 22*3 == 66
fac = [(a, 27//a) for a in range(1, 6) if 27 % a == 0]; assert fac == [(1, 27), (3, 9)] and 1 + 27 == 28 and 3 + 9 == 12
said('add up to {}', 28)
# solution 2: ordered fractions over 132
assert p(2, 10) == F(2*2*10, 132) == F(40, 132); said('{} out of {}. Blue, then red gives the same {}. Together, that\'s {} out of {}', 20, 132, 20, 40, 132)
assert F(9, 22) == F(54, 132) == p(3, 9); said('is {} out of {}', 54, 132)
said('Four reds make it {}, too many', int(p(4, 8) * 132)); assert [r for r in CH if r > 12 - r] == [8, 9]      # every choice tested
said('The number of red marbles is… {} red marbles!', 3)
# traps: mixed pairs for every choice
pr = {r: r*(12 - r) for r in CH}; assert pr == {2: 20, 3: 27, 4: 32, 8: 32, 9: 27}
said('ten blues make {} mixed pairs, too few', pr[2]); said('eight blues make {}, too many', pr[4]); assert pr[2] < 27 < pr[4]; said('four blues make {} as well', pr[8])
assert p(9, 3) == F(9, 22)
best = max(r*(12 - r) for r in range(13)); assert best == 36 < 54; said('six times six, {}', best); assert F(54, 132) == F(9, 22)
# variant
assert solve(15, F(10, 21)) == [5]; said('Fifteen times fourteen is {}. Cut it in half: {} pairs', 210, comb(15, 2))
assert F(10, 21) * comb(15, 2) == 50 == 5*10; said('{} out of {}. So the reds', 50, 105); said('That\'s {} and {}.', 5, 10); said('The number of red marbles is… {} red marbles!', 5)
print('OK')
