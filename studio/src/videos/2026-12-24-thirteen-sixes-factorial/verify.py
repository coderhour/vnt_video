"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial as F
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-659')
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

ans = next(n for n in range(1, 200) if F(n) % 6 ** 13 == 0); assert ans == 27 == CH[Q['correct_index']] and Q['correct_index'] == 2
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1]))
bring = {n: e(3, n) for n in range(3, 28, 3)}
assert bring == {3: 1, 6: 1, 9: 2, 12: 1, 15: 1, 18: 2, 21: 1, 24: 1, 27: 3}
assert [e(3, F(n)) for n in (9, 15, 18, 24, 26, 27)] == [4, 6, 8, 10, 10, 13]
has('sol1-grow', "That's four so far", 'one each: six', 'brings two: eight', 'Now we have ten', 'from ten straight to thirteen')
assert len(range(2, 28, 2)) == 13 and e(2, F(27)) >= 13
before('twenty-seven', 'intro', 'asked', 'sol1-scarce'); assert 'twenty-seven' not in S['sol1-grow'].lower().split('the smallest n is…')[0]
assert lay(3, 26) == [8, 2] and lay(3, 27) == [9, 3, 1]; has('sol2', 'nine, plus three, plus one', 'eight multiples of three, plus two multiples of nine')
# traps: 24 and 26 have ten threes, 28 works but is not smallest, 30 = giving 27 only two threes
assert 24 % 6 == 0 and [e(3, F(n)) for n in CH] == [10, 10, 13, 13, 14] and F(28) % 6 ** 13 == 0
g = lambda n: sum(min(e(3, i), 2) for i in range(1, n + 1)); assert g(27) == g(29) == 12 and next(n for n in range(1, 99) if g(n) >= 13) == CH[4]
v = next(n for n in range(1, 200) if F(n) % 14 ** 8 == 0); assert v == 49 and e(7, F(48)) == 6 and e(7, F(49)) == 8 and len(range(2, 49, 2)) == 24
has('variant-answer', lst(range(7, 43, 7), ' and '), 'twenty-four even numbers', say(v)); assert say(v) not in S['variant-answer'].lower().split('smallest n is…')[0]
assert 81 > max(CH) and [q for q in (3, 9, 27, 81) if q <= max(CH)] == [3, 9, 27]; has('sol2', 'eighty-one')
W = {m[0]: m[1] for m in re.findall(r'Choice ([A-E]), ([\w-]+),', S['traps'])}; assert W == {'ABCDE'[i]: say(x) for i, x in enumerate(CH) if i != 2}
print('OK', ans, v)
