"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-308')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs, sep=', '): return sep.join(say(x) for x in xs)
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
def cut(a, b):
    r = {F(i, a) for i in range(1, a)}; u = {F(i, b) for i in range(1, b)}
    return r, u, r & u, len(r | u) + 1
r, u, sh, n = cut(12, 15)
assert n == CH[Q['correct_index']] == 24
has('question', 'twelve equal parts', 'fifteen equal parts', lst(CH[:-1]) + ', and ' + say(CH[-1]))
assert (len(r), len(u), len(sh)) == (11, 14, 2) and 11 + 14 == 25 and 25 - 2 == 23 == n - 1
has('sol1-marks', 'eleven red marks', 'fourteen blue marks', 'twenty-five marks')
L = lcm(12, 15); assert L == 60 and L // 12 == 5 and L // 15 == 4 and lcm(5, 4) == 20
assert sorted(x * L for x in sh) == [20, 40]
has('sol1-shared', 'twenty and forty', say(n) + ' pieces', 'twenty-three cuts')
# solution 2: every third looks the same
for t in range(3):
    lo, hi = F(t, 3), F(t + 1, 3)
    rr = [x for x in r if lo < x < hi]; uu = [x for x in u if lo < x < hi]
    assert (len(rr), len(uu)) == (3, 4) and not set(rr) & set(uu)
assert 12 // 3 == 4 and 15 // 3 == 5 and 3 + 4 == 7 and 3 * 8 == n and sh == {F(1, 3), F(2, 3)}
# traps
assert CH == [n - 1, n, 11 + 14, 11 + 14 + 1, 12 + 15]
assert 14 - 2 == len(u - r) == 12 and 12 + len(u - r) == n
# variant 10 and 25
r, u, sh, w = cut(10, 25)
assert w == 30 and (len(r), len(u), len(sh)) == (9, 24, 4) and 9 + 24 == 33 and 33 - 4 == 29 and w not in CH
L = lcm(10, 25); assert L == 50 and L // 10 == 5 and L // 25 == 2
sp = [int(x * L) for x in sorted(sh)]; assert sp == [10, 20, 30, 40]
assert lcm(5, 2) == 10 and 5 * 10 == L and len(sp) == 4      # the fifth multiple of ten is the end
has('variant-answer', 'only four cuts are shared', say(w) + ' pieces')
before = ' '.join(next(s for s in json.load(open(D + '/narration.json'))['scenes'] if s['id'] == 'variant-answer')['lines'][:5]).lower()
assert not re.search(r'thirty(?!-)', before)              # the answer is not spoken before its reveal
for t in range(5): assert len([x for x in r | u if F(t, 5) < x < F(t + 1, 5)]) + 1 == 6
print('OK', n, w)   # the ribbon before the pause carries NO marks, so nothing can be counted off it
