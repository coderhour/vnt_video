"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial, gcd
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-652')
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
def best(base, n):  # brute force: keep dividing
    f, k = factorial(n), 0
    while f % base == 0: f //= base; k += 1
    return k
mult = lambda p, n: [i for i in range(1, n + 1) if i % p == 0]
k = best(8, 25); assert k == CH[Q['correct_index']] == 7
has('question', ', '.join(map(say, CH[:-1])) + ', and ' + say(CH[-1])); has('sol1-share', f'{say(k)} full groups, so k is {say(k)}', 'a single two left over'); assert best(2, 25) - 3 * k == 1
has('sol1', ', '.join(map(say, mult(8, 25)[:-1])) + ', and ' + say(mult(8, 25)[-1]))
lay = [len(mult(2 ** j, 25)) for j in range(1, 5)]; twos = best(2, 25)
assert sum(lay) == twos and 2 ** 5 > 25 and mult(16, 25) == [16] and mult(2, 25)[-1] == 24
has('sol1-layers', ' plus '.join(map(say, lay)) + f' makes {say(twos)} twos in all', ', '.join(map(say, mult(4, 25))) + f'. {say(lay[1])} more', ', '.join(map(say, mult(8, 25))) + f'. {say(lay[2])} more')
# solution 2: peel one two off every even number, keep the halves
row, peel, tops = list(range(1, 26)), [], [25]
while any(x % 2 == 0 for x in row):
    ev = [x for x in row if x % 2 == 0]; peel.append(len(ev)); row = [x // 2 for x in ev]; tops.append(row[-1])
    assert row == list(range(1, len(ev) + 1))
assert peel == lay and sum(peel) == twos
has('sol2', ', '.join(map(say, peel)), ', '.join(map(say, tops)), f'{say(k)} eights cost {say(3 * k)} twos', f'{say(k + 1)} eights would cost {say(3 * k + 3)}')
# traps
assert CH[0] == (lay[0] + lay[1]) // 3 and CH[2] == -(-twos // 3) and CH[3] == twos // 2 and CH[4] == twos
has('traps', f'{say(lay[0] + lay[1])} twos make {say(CH[0])} eights', *(say(c) for c in CH if c != k))
# variant
w = best(27, 30); t = [len(mult(3 ** j, 30)) for j in (1, 2, 3)]
assert w == 4 and sum(t) == best(3, 30) == 14 and 81 > 30
has('variant-answer', ' plus '.join(map(say, t)) + f' is {say(sum(t))} threes', f'{say(w)} twenty-sevens, with {say(sum(t) - 3 * w)} threes left over')
print('OK', k, w)
