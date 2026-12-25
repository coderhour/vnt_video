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
CH, ci = bank('amc_practice_amc8_counting_template', 'c1-245')
def strings(a, b): return {tuple('B' if i in c else 'A' for i in range(a + b)) for c in combinations(range(a + b), b)}
touch = lambda s: 'BB' in ''.join(s)
S = strings(5, 3); T = [s for s in S if touch(s)]; safe = [s for s in S if not touch(s)]
assert S == set(permutations('AAAAABBB'))
assert len(T) == CH[ci] == 36
said('question', *CH); said('sol1-answer', len(S), len(safe), len(T))
assert touch('ABBAABAA') and tuple('ABBAABAA') in S
# solution 1: ordered picks / 6 orders; gaps
orders = len(list(permutations(range(3)))); assert orders == 6
assert len(list(permutations(range(8), 3))) == 8 * 7 * 6 == 336 and 336 // orders == len(S) == 56
gaps = 5 + 1; assert 6 * 5 * 4 == 120 and 120 // orders == comb(gaps, 3) == len(safe) == 20
said('sol1-all', 336, 'six orders', len(S)); said('sol1-safe', 'six gaps', 120, len(safe))
# solution 2: cases
three = [s for s in S if 'BBB' in ''.join(s)]; two = [s for s in T if s not in three]
assert len(three) == gaps == 6 and len(two) == gaps * (gaps - 1) == 30
said('sol2', 'any of the six gaps', len(two), len(three), len(two), len(T))
# traps
assert CH[0] == len(safe) and CH[4] == len(S)
assert CH[1] == len(list(combinations(range(8), 2))) == 8 * 7 // 2          # only two B's placed in eight spots
assert len(S) - CH[3] == 16 != len(safe)
said('traps', CH[0], CH[4], CH[1], CH[3], 16, len(safe))
# variant: six A's, three B's
V = strings(6, 3); vs = [s for s in V if not touch(s)]
assert 9 * 8 * 7 // 6 == len(V) == 84 and 7 * 6 * 5 // 6 == len(vs) == 35 and len(V) - len(vs) == sum(map(touch, V)) == 49
said('variant-answer', len(V), len(vs), len(V), len(vs), 49)
print('ok: 36 (C), variant 49')
