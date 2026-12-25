"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-144')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def hasnot(phrase, *scenes):
    for s in scenes: assert not re.search(r'(?<![\w-])' + re.escape(phrase.lower()) + r'(?![\w-])', S[s].lower()), (s, phrase)
def seq(xs, last=', '): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + last + xs[-1]
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
has('question', seq(CH, ', or '))
def ns(N): return [n for n in range(1, int(N ** .5) + 2) if N % (n * n) == 0]
def nd(N): return sum(2 - (i * i == N) for i in range(1, int(N ** .5) + 2) if i * i <= N and N % i == 0)
def expo(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
N = 2 ** 6 * 3 ** 4 * 5 ** 3; H = ns(N)
assert len(H) == CH[Q['correct_index']] == 24 and 10 in H and 7 not in H
has('sol1-answer', say(len(H)) + ' numbers', 'Four times three times two')
assert [sorted({expo(n, p) for n in H}) for p in (2, 3, 5)] == [[0, 1, 2, 3], [0, 1, 2], [0, 1]]
assert all(expo(n * n, p) == 2 * expo(n, p) for n in H for p in (2, 3, 5))
# solution 2: the factors of 360
F = [d for d in range(1, 361) if 360 % d == 0]; assert max(H) == 360 == 8 * 9 * 5 and F == H
pairs = [(d, 360 // d) for d in F if d * d < 360]; assert len(pairs) == 12 and pairs[-1] == (18, 20) and F[F.index(18) + 1] == 20
short = lambda n: say(n) if n < 100 else say(n // 100) + ' ' + say(n % 100)
has('sol2', *(f'{say(a)} and {short(b)}' for a, b in pairs)); has('sol2', say(360), 'Twelve pairs')
assert all(expo(d, p) <= k for d in F for p, k in ((2, 3), (3, 2), (5, 1)))
# traps
A = len([n for n in H if expo(n, 2) <= 2]); C = 4 * 3 * 3; E = nd(N)
assert (A, C, E, E // 2) == (18, 36, 140, 70) and 3 * 3 * 2 == A and 7 * 5 * 4 == E
assert [A, 24, C, E // 2, E] == CH; has('traps', *map(say, (A, C, E, E // 2)))
# variant
M = 2 ** 8 * 3 ** 5 * 7; V = ns(M); assert len(V) == 15 == 5 * 3 * 1
assert [len({expo(n, p) for n in V}) for p in (2, 3, 7)] == [5, 3, 1]
has('variant-answer', say(len(V)) + ' numbers')
hasnot('twenty-four', 'asked', 'sol1-double', 'sol1-each'); print('OK', len(H), len(V))
