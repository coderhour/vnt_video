"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial as F
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))['questions'] if q['id'] == 'c1-054')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs, last=', '): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + last + xs[-1]
def plus(xs): return ' plus '.join(map(say, xs))
def before(answer, *scenes):  # the answer is never spoken as a stand-alone number before the reveal
    for s in scenes: assert not re.search(r'(?<![\w-])' + answer + r'(?![\w-])', S[s].lower()), (s, answer)
f = lambda a, b: sum(k * F(k) for k in range(a, b + 1))
CH = [F(int(m[0])) - int(m[1] or 0) for m in (re.findall(r'(\d+)!(?: - (\d))?', c)[0] for c in Q['choices'])]
ans = f(1, 9); assert ans == F(10) - 1 == CH[Q['correct_index']] and Q['correct_index'] == 2 and CH.count(ans) == 1
assert 3 * 10**6 < 9 * F(9) < 4 * 10**6; has('asked', f'three times {say(F(3))}, {say(3 * F(3))}', 'over three million')
tot = [f(1, n) for n in range(1, 5)]
has('sol1-small', f'the total is {say(tot[1])}', f'three times {say(F(3))}, {say(3*F(3))}: {say(tot[2])}', f'four times {say(F(4))}, {say(4*F(4))}: {say(tot[3])}', lst([t + 1 for t in tot]))
assert [t + 1 for t in tot] == [F(n) for n in range(2, 6)]
for n in range(1, 30): assert f(1, n) == F(n + 1) - 1 and n * F(n) == F(n + 1) - F(n) and F(n + 1) == (n + 1) * F(n)
assert F(5) - 1 + 5 * F(5) == 6 * F(5) - 1 == F(6) - 1
left = {}
for k in range(1, 10): left[k + 1] = left.get(k + 1, 0) + 1; left[k] = left.get(k, 0) - 1
assert {k: v for k, v in left.items() if v} == {10: 1, 1: -1}
# traps: forgot -1 / stopped at 8 / went to 10 / left out the first term; parity
assert CH[3] == ans + 1 and CH[0] == f(1, 8) and CH[4] == f(1, 10) and CH[1] == f(2, 9) == ans - 1
assert all(k * F(k) % 2 == 0 for k in range(2, 10)) and [i for i, c in enumerate(CH) if c % 2 == 0] == [1, 3]
v = f(3, 7); assert v == F(8) - F(3); has('variant-answer', f'{say(F(8))} minus {say(F(3))}', say(v), 'Eight factorial minus three factorial')
for s in ('intro', 'question', 'asked', 'sol1-small', 'sol1-why'): assert 'ten factorial minus one.' not in S[s].split('the total is…')[0].lower()
W = {m[0]: m[1] for m in re.findall(r'Choice ([A-E]), (\w+ factorial(?: minus \w+)?),', S['traps'])}
assert W == {'ABCDE'[i]: re.sub(r'(\d+)!', lambda m: say(int(m[1])) + ' factorial', c.strip('\\()')).replace(' - 1', ' minus one').replace(' - 2', ' minus two') for i, c in enumerate(Q['choices']) if i != 2}
P = S['sol1-why'].split('the total is…'); assert len(P) == 2 and 'ten factorial' not in (S['intro'] + S['asked'] + S['sol1-small'] + P[0]).lower()
print('OK', ans, v)
