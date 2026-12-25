"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial, gcd
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))['questions'] if q['id'] == 'c1-047')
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
def stop(a, target):  # every n up to 5000 whose sum hits the target
    t, hits = Fr(0), []
    for n in range(a, 5000):
        t += Fr(1, n * (n + 1))
        if t == target: hits.append(n)
    return hits
tot = lambda a, n: sum((Fr(1, k * (k + 1)) for k in range(a, n + 1)), Fr(0))
[n] = stop(10, Fr(1, 20))
assert n == CH[Q['correct_index']] == 19
has('question', ', '.join(map(say, CH[:-1])) + ', or ' + say(CH[-1]), over(Fr(1, 20)))
has('sol1-solve', f'n is {say(n)}', f'equal to {say(n + 1)}', over(Fr(1, 10), 20))
assert all(Fr(1, k) - Fr(1, k + 1) == Fr(1, k * (k + 1)) for k in range(1, 200))
has('sol1-split', over(Fr(1, 10) - Fr(1, 11)))
# solution 2: m fractions give m over 100 + 10 m
for m in range(1, 60): assert tot(10, 9 + m) == Fr(m, 100 + 10 * m) == Fr(1, 10) - Fr(1, 10 + m)
has('sol2', over(tot(10, 10)), over(Fr(1, 11 * 12)), over(tot(10, 11)), over(tot(10, 11), 120), over(tot(10, 12), 130), over(tot(10, 19), 200), f'tenth one starts at {say(10 + 9)}')
# traps
assert n - 10 + 1 == CH[0] and CH[1] == n - 1 and CH[3] == n + 1 and CH[4] == (n + 1) + 1
assert tot(10, 18) < Fr(1, 20)
has('traps', over(tot(10, 18)), *map(say, (CH[0], CH[1], CH[3], CH[4])))
# variant
[v] = stop(6, Fr(1, 9)); assert v == 17
has('variant', over(Fr(1, 9))); has('variant-answer', f'n is {say(v)}', over(Fr(1, 6), 18), over(Fr(1, 9), 18), f'equal to {say(v + 1)}')
# added in review: the tenth total, and the count of fractions
assert Fr(1, 10) - Fr(1, 20) == tot(10, 19) == Fr(10, 200) and len(range(10, n + 1)) == 10
has('sol2', 'after ten fractions', 'one over ten minus one over thirteen', 'one over ten minus one over twenty')
print('OK', n, v)
