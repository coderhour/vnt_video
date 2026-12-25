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
CH, ci = bank('amc_practice_amc8_number_theory_template', 'c1-411')
two = lambda n: 10 <= n <= 99
P = pairs(8, 240, lambda a, b: two(a) and two(b)); ALL = pairs(8, 240)
assert P == [(a, b) for a in range(10, 100) for b in range(a + 1, 100) if gcd(a, b) == 8 and lcm(a, b) == 240]
assert P == [(24, 80), (40, 48)] and len(P) == CH[ci] == 2
said('question', 8, 240, *CH)
# solution 1
xy = 240 // 8; sp = splits(xy); assert xy == 30 == 2 * 3 * 5
assert all(gcd(x, y) == 1 for x, y in sp) and [(8 * x, 8 * y) for x, y in sp] == ALL
assert sp[-1] == (5, 6) and 6 * 6 > 30                           # after 5 x 6 the splits flip
said('sol1-pairs', *[n for s in sp for n in s]); said('sol1-pairs', 'now times eight', 8, 240, 16, 120, 24, 80, 40, 48)
assert [p for p in ALL if p not in P] == [(8, 240), (16, 120)] and not two(8) and two(16) and not two(120)
# solution 2
assert 240 == 16 * 3 * 5
assert all((a % 16 == 0) != (b % 16 == 0) for a, b in ALL)          # exactly one number has the sixteen
M = [n for n in range(10, 100) if n % 8 == 0 and 240 % n == 0]
A, B = [n for n in M if n % 16 == 0], [n for n in M if n % 16]
assert (A, B) == ([16, 48, 80], [24, 40]); said('sol2', *A, *B)
good = [(a, b) for a in A for b in B if (a * b) % 3 == 0 and (a * b) % 5 == 0 and lcm(a, b) == 240]
assert good == [(48, 40), (80, 24)] and all(gcd(*g) == 8 for g in good)
assert not [b for b in B if b % 15 == 0] and 16 % 3 and 16 % 5
assert 48 % 3 == 0 and 48 % 5 and 80 % 5 == 0 and 80 % 3
said('sol2', 48, 40, 80, 24, 16)
# traps
assert CH[3] == len(ALL) == 4                                    # no digit check
C = [p for p in ALL if two(p[0])]; assert len(C) == CH[2] == 3 and (16, 120) in C
assert CH[4] == 2 * len(ALL) == 8 and CH[0] == len(P[:1]) == 1
said('traps', CH[3], CH[2], 16, 120, CH[4], CH[0])
# variant: GCF 7, LCM 420
W = pairs(7, 420); vp = [p for p in W if two(p[0]) and two(p[1])]
cop = [s for s in splits(60) if gcd(*s) == 1]
assert 420 // 7 == 60 and cop == [(1, 60), (3, 20), (4, 15), (5, 12)] and [(7 * x, 7 * y) for x, y in cop] == W
assert W == [(7, 420), (21, 140), (28, 105), (35, 84)] and vp == [(35, 84)] and len(vp) == 1
out = [s for s in splits(60) if gcd(*s) > 1]; assert out == [(2, 30), (6, 10)] and all(gcd(*s) % 2 == 0 for s in out)
said('variant-answer', 60, *[n for s in cop + out for n in s], 'share a two', 20, 140, 15, 105, 5, 12, 35, 84, 'one pair')
print('ok: 2 (B), variant 1')
