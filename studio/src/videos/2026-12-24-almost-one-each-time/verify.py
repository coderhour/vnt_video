"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial, gcd
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))['questions'] if q['id'] == 'c1-097')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def over(f, b=None): return (say(f.numerator) + ' over ' + say(f.denominator)) if b is None else say(int(f * b)) + ' over ' + say(b)
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + ' and ' + xs[-1]
frac = lambda s: Fr(*map(int, re.findall(r'\d+', s)))
CH = [frac(c) for c in Q['choices']]
term = lambda n: 1 - Fr(1, n * (n + 1))
assert [term(n) for n in range(1, 6)] == [Fr(1, 2), Fr(5, 6), Fr(11, 12), Fr(19, 20), Fr(29, 30)] and term(9) == Fr(89, 90)
tot = lambda a, b: sum(map(term, range(a, b + 1)))
A = tot(1, 9); assert A == CH[Q['correct_index']] == Fr(81, 10)
has('question', *map(over, CH)); has('sol1-pieces', over(A))
has('asked', ', '.join(say(n * (n + 1)) for n in range(1, 6)))
# solution 1
assert all(term(n).numerator == n * (n + 1) - 1 and term(n).denominator == n * (n + 1) for n in range(1, 10))
gap = sum(Fr(1, n * (n + 1)) for n in range(1, 10)); assert gap == 1 - Fr(1, 10) and 9 - gap == A
has('sol1-pieces', over(gap) + ' is missing', over(Fr(9), 10))
assert Fr(1, 2) - Fr(1, 3) == Fr(1, 6) and Fr(1, 3) - Fr(1, 4) == Fr(1, 12)
# solution 2: running totals n^2 / (n + 1)
for n in range(1, 60): assert tot(1, n) == Fr(n * n, n + 1) == n - Fr(n, n + 1)
has('sol2', over(tot(1, 2), 6), over(tot(1, 2)), over(tot(1, 3), 12), over(tot(1, 3)), over(tot(1, 4), 20), over(tot(1, 4)), over(A),
    ', '.join(say(tot(1, n).numerator) for n in range(1, 5)), ', '.join(say(tot(1, n).denominator) for n in range(1, 5)))
# traps
assert CH[0] == tot(1, 8) and CH[1] == 9 - 1 - Fr(1, 10) and CH[3] == 9 - Fr(1, 10) and CH[4] == 9 + Fr(1, 10) > 9 and all(term(n) < 1 for n in range(1, 10))
has('traps', *(over(CH[i]) for i in (0, 1, 3, 4)))
# variant
W = tot(2, 6); g = 5 - W
assert W == Fr(5, 6) + Fr(11, 12) + Fr(19, 20) + Fr(29, 30) + Fr(41, 42) == Fr(65, 14) and g == Fr(1, 2) - Fr(1, 7)
has('variant-answer', over(W), over(g) + ' is missing', over(Fr(1, 2), 14), over(Fr(1, 7), 14), over(Fr(5), 14))
# added in review: how many fractions, and the pieces as spoken
assert [n for n in range(1, 50) if n * (n + 1) == 90] == [9] and 6 * 7 == 42 and len(range(2, 7)) == 5
has('sol1', "that's nine fractions"); has('variant-answer', 'five fractions', 'one over two, minus one over seven')
print('OK', A, W)
