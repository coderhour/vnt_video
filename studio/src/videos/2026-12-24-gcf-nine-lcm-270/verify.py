import json
from math import gcd, lcm, comb
from itertools import product, permutations, combinations
HERE = __file__.rsplit('/', 1)[0]
N = json.load(open(HERE + '/narration.json'))
LINES = {s['id']: s['lines'] for s in N['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, *nums):
    """the numbers derived here are spoken in this scene, in this order"""
    t = ' '.join(LINES[scene]).lower(); i = 0
    for n in nums:
        x = n if isinstance(n, str) else w(n)
        k = t.find(x, i); assert k >= 0, (scene, x, t[i:]); i = k + len(x)
def bank(name, qid):
    d = json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{name}.json'))
    q = next(x for x in (d['questions'] if isinstance(d, dict) else d) if x['id'] == qid)
    return [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def pairs(g, L, ok=lambda a, b: True):
    """brute force: a < b with this GCF and LCM"""
    D = [d for d in range(1, L + 1) if L % d == 0]
    return [(a, b) for a in D for b in D if a < b and gcd(a, b) == g and lcm(a, b) == L and ok(a, b)]
def splits(n): return [(x, n // x) for x in range(1, n + 1) if n % x == 0 and x <= n // x]
CH, ci = bank('amc_practice_amc8_number_theory_template', 'c1-397')
P = pairs(9, 270)
assert P == [(a, b) for a in range(1, 271) for b in range(a + 1, 271) if gcd(a, b) == 9 and lcm(a, b) == 270]
assert P == [(9, 270), (18, 135), (27, 90), (45, 54)] and len(P) == CH[ci] == 4
said('question', 9, 270, *CH)
assert gcd(18, 27) == 9 and lcm(18, 27) == 54; said('asked', 18, 27, 54)
# solution 1
xy = 270 // 9; sp = splits(xy); assert xy == 30 == 2 * 3 * 5
assert all(gcd(x, y) == 1 for x, y in sp) and [(9 * x, 9 * y) for x, y in sp] == P
assert sp[-1] == (5, 6) and 6 * 6 > 30                           # after 5 x 6 the splits flip
said('sol1-pairs', *[n for s in sp for n in s], *[n for p in P for n in p])
# solution 2: the folded list
F = [n for n in range(1, 271) if n % 9 == 0 and 270 % n == 0]
assert F == [9 * d for d in range(1, 31) if 30 % d == 0] and len(F) == 8
said('sol2', *F)
fold = [(F[i], F[-1 - i]) for i in range(4)]
assert fold == P and {a * b for a, b in fold} == {9 * 270} == {2430} and all(gcd(*f) == 9 for f in fold)
# traps
assert CH[4] == 2 * len(P) == 8 and CH[1] == len([p for p in P if p != (9, 270)]) == 3 and 270 % 9 == 0
two = [p for p in P if 10 <= p[0] and p[1] <= 99]; assert CH[0] == len(two) == 2 and two == [(27, 90), (45, 54)]
assert CH[3] == 6 > len(sp) == 4
said('traps', CH[4], CH[1], 9, 270, CH[0], CH[3], 'eight factors', 'four splits')
# variant: GCF 5, LCM 180
W = pairs(5, 180); vs = splits(180 // 5); assert vs == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [gcd(*s) for s in vs] == [1, 2, 3, 1, 6]
assert W == [(5, 180), (20, 45)] == [(5 * x, 5 * y) for x, y in vs if gcd(x, y) == 1] and len(W) == 2
said('variant-answer', 180, 5, 36, *[n for s in vs for n in s], *[n for p in W for n in p], 'two pairs')
print('ok: 4 (C), variant 2')
