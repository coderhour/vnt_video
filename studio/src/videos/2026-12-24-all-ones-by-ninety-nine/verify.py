"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial, gcd
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))['questions'] if q['id'] == 'c1-298')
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
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
rep = lambda n, d=1: int(str(d) * n)
alt = lambda x: sum(int(c) * (-1) ** i for i, c in enumerate(str(x)[::-1]))
pairs = lambda x: sum(int(str(x)[::-1][i:i + 2][::-1]) for i in range(0, len(str(x)), 2))
n = next(n for n in range(1, 500) if rep(n) % 99 == 0)
assert n == CH[Q['correct_index']] == 18
has('question', ', '.join(map(say, CH[:-1])) + ', and ' + say(CH[-1])); has('sol1-both', f'n is {say(n)}')
assert 9 * 11 == 99 and gcd(9, 11) == 1
for k in range(1, 300):
    x = rep(k)
    assert (x % 9 == 0) == (k % 9 == 0) and (x % 11 == 0) == (k % 2 == 0) and abs(alt(x)) == k % 2
    assert pairs(x) == 11 * (k // 2) + k % 2 and (x - pairs(x)) % 99 == 0
has('asked', say(rep(3)))
assert rep(4) == 11 * 100 + 11 == 11 * 99 + 11 + 11
has('sol2', say(rep(4)), f'{say(99 // 11)} pairs', f'{say(n)} ones')
assert rep(18) == 99 * 1122334455667789  # shown on screen
# traps
f9 = {c: rep(c) % 9 == 0 for c in CH}; f11 = {c: rep(c) % 11 == 0 for c in CH}
assert [(f9[c], f11[c]) for c in CH] == [(True, False), (False, False), (True, True), (False, True), (True, False)]
has('traps', *(say(c) for c in CH if c != n))
# variant
w = next(k for k in range(1, 99) if rep(k, 3) % 99 == 0); assert w == 6 and rep(6, 3) == 99 * 3367
assert all((rep(k, 3) % 9 == 0) == (k % 3 == 0) and (rep(k, 3) % 11 == 0) == (k % 2 == 0) for k in range(1, 100))
has('variant-answer', f'{say(w)} threes in a row', say(rep(w, 3) // 99))
# added in review: both digit tests work in both directions, for any number
assert all((x % 11 == 0) == (alt(x) % 11 == 0) and (x % 99 == 0) == (pairs(x) % 99 == 0) for x in range(1, 100000))
has('sol1-eleven', 'exactly when')
print('OK', n, w)
