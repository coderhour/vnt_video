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
CH, ci = bank('amc_practice_amc8_number_theory_template', 'c1-006')
P = pairs(6, 180, lambda a, b: a > 6); ALL = pairs(6, 180)
assert P == [(12, 90), (18, 60), (30, 36)] and len(P) == CH[ci] == 3
said('question', 'bigger than six', 6, 180, *CH)
# solution 1
xy = 180 // 6; sp = splits(xy); assert xy == 30 == 2 * 3 * 5
assert all(gcd(x, y) == 1 for x, y in sp) and [(6 * x, 6 * y) for x, y in sp] == ALL
assert sp[-1] == (5, 6) and 6 * 6 > 30                           # after 5 x 6 the splits flip
said('sol1-pairs', *[n for s in sp for n in s])
said('sol1-pairs', 'now times six', 6, 180, 2, 15, 12, 90, 3, 10, 18, 60, 5, 6, 30, 36)
# solution 2: deal primes 2, 3, 5 to two numbers
def deal(g, primes):
    out = []
    for hand in product((0, 1), repeat=len(primes)):
        n = [g, g]
        for p, h in zip(primes, hand): n[h] *= p
        out.append(tuple(n))
    return out
assert 180 == 6 * 2 * 3 * 5
D = deal(6, [2, 3, 5]); U = sorted({tuple(sorted(d)) for d in D})
assert len(D) == 8 and U == ALL and len(U) == 4 and [u for u in U if u[0] == 6] == [(6, 180)]
assert gcd(6 * 2, 6 * 2) > 6                                     # same prime to both: the GCF grows
said('sol2', 'eight ways', 'eight ways', 'four pairs', 'three again')
# traps
assert CH[2] == len(ALL) == 4 and CH[3] == 2 * len(P) == 6 and CH[4] == 2 * len(ALL) == 8
assert CH[0] == len([p for p in P if p != (30, 36)]) == 2 and (30, 36) == (6 * 5, 6 * 6)
said('traps', CH[2], 6, 180, CH[3], CH[4], CH[0], 'five and six')
# variant: GCF 4, LCM 840, both bigger than 4
W = pairs(4, 840); vp = [p for p in W if p[0] > 4]
assert 840 // 4 == 210 == 2 * 3 * 5 * 7
DV = deal(4, [2, 3, 5, 7]); assert len(DV) == 16 and sorted({tuple(sorted(d)) for d in DV}) == W and len(W) == 8
assert [p for p in W if p not in vp] == [(4, 840)] and len(vp) == 7
said('variant-answer', 840, 4, 210, 'sixteen ways', 'eight pairs', 'four and eight hundred forty', 'seven pairs')
print('ok: 3 (B), variant 7', vp)
