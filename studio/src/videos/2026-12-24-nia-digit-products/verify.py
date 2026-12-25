"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-697')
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
def p(n):
    x = 1
    for c in str(n): x *= int(c)
    return x
n = sum(map(p, range(1, 100))); assert n == CH[Q['correct_index']] == 2070
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1]))
assert p(47) == 28 and p(20) == 0 and p(6) == 6
one = sum(p(k) for k in range(1, 10)); assert one == 45 == sum(range(1, 10)) == sum(range(10)) == 4 * 10 + 5
assert 1 + 9 == 2 + 8 == 3 + 7 == 4 + 6 == 10
row = {t: sum(p(10 * t + u) for u in range(10)) for t in range(1, 10)}
assert all(row[t] == 45 * t for t in row)
two = sum(row.values()); assert two == 45 * 45 == 2025 and sum(row) == 45 and two + one == n
has('sol1-total', say(45) + ' of them', say(two), say(n))
# solution 2
assert all(p(k) == 1 * k for k in range(1, 10)) and 1 + 45 == 46 and 46 * 45 == n and 40 * 45 == 1800 and 6 * 45 == 270 and 1800 + 270 == n
has('sol2', say(46), say(1800), say(270), say(n))
# traps
assert CH == [two, two + 9, n, n + 9, 2 * two]
has('traps', *(say(c) for c in CH if c != n))
# variant 1..59
w = sum(map(p, range(1, 60))); assert w == 720 == 16 * 45 and sum(range(1, 6)) == 15 and w - 45 == 675 and w not in CH
has('variant-answer', say(w), say(w - 45))
print('OK', n, w)
