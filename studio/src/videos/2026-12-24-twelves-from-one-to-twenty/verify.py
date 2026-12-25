"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial, gcd
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-139')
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
def v(n, p):
    c = 0
    while n % p == 0: n //= p; c += 1
    return c
def best(base, n):  # brute force: keep dividing
    f, k = factorial(n), 0
    while f % base == 0: f //= base; k += 1
    return k
k = best(12, 20); assert k == CH[Q['correct_index']] == 8
has('question', ', '.join(map(say, CH[:-1])) + ', and ' + say(CH[-1])); has('sol1-build', f'k is {say(k)}')
# list of twos and threes, as spoken
for e in range(2, 21, 2): has('sol1-list', f'{say(e)} brings {say(v(e, 2))}')
assert all(v(o, 2) == 0 for o in range(1, 21, 2))
twos, threes = sum(v(i, 2) for i in range(1, 21)), sum(v(i, 3) for i in range(1, 21))
one = [i for i in range(1, 21) if v(i, 3) == 1]; two = [i for i in range(1, 21) if v(i, 3) == 2]
assert max(v(i, 3) for i in range(1, 21)) == 2 and two == [9, 18]
has('sol1-list', f'{say(twos)} twos', ', '.join(map(say, one[:-1])) + ', and ' + say(one[-1]) + ' bring one each',
    f'{say(len(one))} plus {say(2 * len(two))} is {say(threes)} threes')
has('sol1-build', f'{say(twos)} twos make {say(twos // 2)} pairs')
# layers
L2 = [20 // 2 ** j for j in range(1, 5)]; L3 = [20 // 3, 20 // 9]
assert sum(L2) == twos and sum(L3) == threes and 2 ** 5 > 20 and 27 > 20
has('sol2', ' plus '.join(map(say, L2)) + f' is {say(twos)} twos', f'{say(L3[0])} multiples of three', f'{say(L3[1])} multiples of nine', f'{say(threes)} threes',
    f'{say(L2[1])} multiples of four', f'{say(L2[2])} multiples of eight', f'{say(k)} twelves need {say(2 * k)} twos and {say(k)} threes', f'{say(k + 1)} twelves need {say(k + 1)} threes')
assert 2 * k <= twos and k <= threes and threes - (k + 1) == -1 and 3 * 8 == 2 * 12
# traps: 6 multiples of three, half the twos, evens, twos
assert [CH[0], CH[2], CH[3], CH[4]] == [L3[0], twos // 2, 20 // 2, twos]
# variant
w = best(18, 24); assert w == 5
t3 = [24 // 3, 24 // 9]; assert sum(t3) == sum(v(i, 3) for i in range(1, 25)) == 10 and 24 // 2 == 12
has('variant-answer', f'{say(t3[0])} multiples of three, plus {say(t3[1])} multiples of nine', f'{say(sum(t3))} threes', f'build {say(w)} of them')
# added in review: why both layer lists stop
assert 20 // 32 == 0 and 20 // 27 == 0
has('sol2', 'thirty-two is past twenty', 'twenty-seven is past twenty')
assert threes - len(two) == CH[0]
has('traps', f'half of the {say(twos)} twos', *(say(c) for c in CH if c != k))
print('OK', k, w)
