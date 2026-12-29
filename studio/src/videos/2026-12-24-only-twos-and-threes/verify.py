import json, os
from itertools import product, combinations
from math import comb
from fractions import Fraction as F
D = os.path.dirname(os.path.abspath(__file__)) + '/'
Q, QID, IDX = 'amc_practice_amc8_arithmetic_template', 'c1-642', 2
q = next(x for x in json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + Q + '.json'))['questions'] if x['id'] == QID)
CH = [int(c.strip('\\()')) for c in q['choices']]
TXT = ' '.join(l for s in json.load(open(D + 'narration.json'))['scenes'] for l in s['lines']).lower()
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(t, *a):  # the narration says this, with the DERIVED numbers filled in as words
    t = t.format(*[w(x) if isinstance(x, int) else x for x in a]).lower()
    assert t in TXT, 'not in narration: ' + t
lst = lambda xs: ', '.join(map(w, xs))

def row(s, m, N):
    o = []
    while s <= N: o.append(s); s *= m
    return o
def table(m, k, N): return [row(s, m, N) for s in row(1, k, N)]     # rows start at powers of k, multiply by m
def direct(p1, p2, N):  # strip the primes: independent count
    c = 0
    for n in range(1, N + 1):
        while n % p1 == 0: n //= p1
        while n % p2 == 0: n //= p2
        c += n == 1
    return c
T = table(2, 3, 1000); L = [len(r) for r in T]; fl = sum(T, []); assert len(fl) == len(set(fl)) == direct(2, 3, 1000) == 40
assert CH[q['correct_index']] == 40 and q['correct_index'] == IDX; said('Is it {}, {}, {}, {}, or {}?', *CH)
said('one, two, four, eight, sixteen, and so on'); assert T[0][:5] == [1, 2, 4, 8, 16]
said('double up to {}. The next one is {}, too big. That\'s {} numbers', T[0][-1], T[0][-1]*2, L[0])
said(lst(T[1][:3]) + ', up to {}. That\'s {} numbers', T[1][-1], L[1])
said('start at nine: ' + lst(T[2][:3]) + ', up to {}. {} numbers', T[2][-1], L[2])
said('{} and keep doubling, up to {}. {} numbers', T[3][0], T[3][-1], L[3])
said('Start at {}: then {}, {}, {}. {} numbers', *T[4], L[4]); said('Start at {}: then {}, and {}. {} numbers', *T[5], L[5])
assert L[6] == 1 and T[6] == [729]; said('Start at {}.', 729); said('The next power of three is {}.', 3**7); assert len(T) == 7
said(' plus '.join(map(w, L)) + ' is… {} numbers!', sum(L))
# solution 2
U = table(3, 2, 1000); M = [len(r) for r in U]; assert sum(M) == 40 and len(U) == 10
said('No twos: ' + lst(U[0]) + '. That\'s {}', M[0]); assert 1000 // 2 == 500 and U[1][-1] == 2*243; said('one up to {}: {} numbers', 243, M[1])
said('The counts go ' + lst(M))
# traps
assert CH[1] == len([x for x in fl if x != 1]) and CH[3] == len(row(1, 2, 1000)) + len(row(1, 3, 1000)) + sum(1 for x in fl if x % 6 == 0) == 41
assert T[4][0] == 81 and sum(L[:5]) == CH[0] == 36; said('hold {} more: {}, {}, {}, and {}', L[5] + L[6], *T[5], *T[6])
assert all(2*r[-1] > 1000 for r in T) and CH[4] == 45
assert [2*r[-1] for r in T] == [1024, 1536, 1152, 1728, 1296, 1944, 1458] and [500 // 2, 500 // 4] == [250, 125]  # traps card, sol2 limits
# variant
P = table(2, 5, 200); K = [len(r) for r in P]; assert sum(K) == direct(2, 5, 200) == 19 and K == [8, 6, 4, 1]
said('No fives: one, two, four, up to {}. That\'s {} numbers', P[0][-1], K[0]); said('One five: ' + lst(P[1][:3]) + ', up to {}. {} numbers', P[1][-1], K[1])
said('Two fives: ' + lst(P[2]) + '. {} numbers', K[2]); assert P[3] == [125] and 5**4 == 625; said('only {}. Four fives make {}', 125, 625)
said(' plus '.join(map(w, K)) + ' is… {} numbers!', sum(K))
print('OK')
