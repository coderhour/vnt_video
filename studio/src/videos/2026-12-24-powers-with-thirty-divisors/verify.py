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
CH, ci = bank('amc_practice_amc8_mock_test_template', 'c2-178')
def divs(n):
    out, d = 0, 1
    while d * d <= n:
        if n % d == 0: out += 1 + (d * d != n)
        d += 1
    return out
def powers(k):
    """real divisor counts; a, b, c >= 1, so (a+1)(b+1)(c+1) = k means each power is below k/4"""
    return [(a, b, c) for a, b, c in product(range(1, k // 4 + 1), repeat=3) if 2**a * 3**b * 5**c < 10**10 and (a+1)*(b+1)*(c+1) == k and divs(2**a * 3**b * 5**c) == k]
for a, b, c in product(range(1, 4), repeat=3): assert divs(2**a * 3**b * 5**c) == (a+1)*(b+1)*(c+1)   # the recipe
assert all(2**a * 3**b * 5**c < 10**10 for a, b, c in product(range(1, 8), repeat=3) if (a+1)*(b+1)*(c+1) in (18, 30))
P = powers(30); assert len(P) == CH[ci] == 6 and set(P) == set(permutations((1, 2, 4)))
said('question', 30, *CH)
ten = [d for d in range(1, 11) if 10 % d == 0]; said('asked', len(ten), *ten)
forty = [d for d in range(1, 41) if 40 % d == 0]; assert 40 == 2**3 * 5 and len(forty) == 4 * 2 == 8; said('sol1-recipe', 40, 8, *forty)
# solution 1: only one split of 30 into three numbers >= 2
def tri(k): return sorted({tuple(sorted(t)) for t in product(range(2, k + 1), repeat=3) if t[0] * t[1] * t[2] == k})
assert tri(30) == [(2, 3, 5)]; said('sol1-split', *tri(30)[0], *[t - 1 for t in tri(30)[0]])
# solution 2: by a + 1
by = {f: [(y, 30 // f // y) for y in range(2, 30 // f) if 30 // f % y == 0 and 30 // f // y > 1] for f in range(2, 31) if 30 % f == 0}
assert {f: v for f, v in by.items() if v} == {2: [(3, 5), (5, 3)], 3: [(2, 5), (5, 2)], 5: [(2, 3), (3, 2)]}
assert [30 // f for f in (6, 10, 15, 30)] == [5, 3, 2, 1]
assert min(a + 1 for a, b, c in P) == 2; said('sol2', 'factor of thirty, and at least two')
said('sol2', 2, 15, 3, 5, 5, 3, 'three', 10, 2, 5, 5, 2, 'five', 6, 2, 3, 3, 2, 6, 10, 15)
nums = sorted(2**a * 3**b * 5**c for a, b, c in P); assert nums[0] == 720 == 16 * 9 * 5 and all(divs(n) == 30 for n in nums)
said('sol2', 'sixteen times nine times five', 720)
# traps
assert CH[0] == len({p.index(4) for p in P}) == 3 and all(sum(p.index(4) == i for p in P) == 2 for i in range(3))
assert CH[3] == 1 * 2 * 4 == 8 and CH[1] == len(P) - 2 == 4 and CH[4] == 2 * len(P) == 12
said('traps', CH[0], CH[3], CH[1], CH[4])
# variant
V = powers(18); assert tri(18) == [(2, 3, 3)] and set(V) == {(1, 2, 2), (2, 1, 2), (2, 2, 1)} and len(V) == 3
said('variant-answer', 18, 2, 3, 3, 'one, two and two', 'three numbers')
assert nums == [720, 1200, 1620, 4050, 7500, 11250]                  # the six numbers shown in sol2
assert [2**a * 3**b * 5**c for a, b, c in ((1, 2, 2), (2, 1, 2), (2, 2, 1))] == [450, 300, 180] and all(divs(n) == 18 for n in (450, 300, 180))
assert tri(20) == [(2, 2, 5)]                                     # the send-off, 20, has an answer too (3)
print('ok: 6 (C), variant 3', nums)
