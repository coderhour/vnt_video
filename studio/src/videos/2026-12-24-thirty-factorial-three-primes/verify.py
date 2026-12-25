"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial as F
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-661')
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
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
def e(p, m):  # copies of p in m, by dividing
    k = 0
    while m % p == 0: m //= p; k += 1
    return k
def lay(p, n):  # multiples of p, p^2, ... up to n, listed
    out, q = [], p
    while q <= n: out.append(sum(1 for i in range(1, n + 1) if i % q == 0)); q *= p
    return out
for p in (2, 3, 5, 7):
    for n in range(1, 61): assert sum(lay(p, n)) == e(p, F(n))

a, b, c = (e(p, F(30)) for p in (2, 3, 5)); ans = a + b + c
assert (a, b, c) == (26, 14, 7) and ans == 47 == CH[Q['correct_index']] and Q['correct_index'] == 3
m = F(30) // (2**a * 3**b * 5**c); assert F(30) == 2**a * 3**b * 5**c * m and all(m % p for p in (2, 3, 5))
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1]))
assert lay(2, 30) == [15, 7, 3, 1] and lay(3, 30) == [10, 3, 1] and lay(5, 30) == [6, 1]
has('sol1-twos', plus(lay(2, 30)) + ' is ' + say(a), lst([8, 16, 24])); has('sol1-rest', plus([a, b, c]))
def chain(n, p):
    o = [n]
    while o[-1] >= p: o.append(o[-1] // p)
    return o
for p, w in ((2, a), (3, b), (5, c)): assert sum(chain(30, p)[1:]) == w; has('sol2', lst(chain(30, p)))
assert [x // 2 for x in range(2, 31, 2)] == list(range(1, 16))
# traps: no fives / the extra five of 25 twice / twos stopped at multiples of 4 / one three of 27 and one five of 25 missed
assert CH[0] == a + b and CH[4] == ans + 1 and CH[1] == 15 + 7 + b + c == ans - (3 + 1) and CH[2] == a + (b - 1) + (c - 1)
V = [e(p, F(28)) for p in (2, 3, 5)]; v = sum(V); assert V == [25, 13, 6] and v == 44
for p, w in zip((2, 3, 5), V): assert sum(chain(28, p)[1:]) == w; has('variant-answer', lst(chain(28, p)))
has('variant-answer', plus(V), say(v))
for s in ('intro', 'asked', 'sol1-twos'): before('forty-seven', s)
assert [next(p ** k for k in range(1, 9) if p ** k > 30) for p in (2, 3, 5)] == [32, 81, 125]; has('sol1-twos', say(32)); has('sol1-rest', 'eighty-one and one hundred twenty-five')
W = {m[0]: m[1] for m in re.findall(r'Choice ([A-E]), ([\w-]+),', S['traps'])}; assert W == {'ABCDE'[i]: say(x) for i, x in enumerate(CH) if i != 3}
assert 'forty-seven' not in S['sol1-rest'].lower().split('seven is…')[0] and say(v) not in S['variant-answer'].lower().split('six is…')[0]
print('OK', ans, v)
