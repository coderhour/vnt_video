"""Verify 2026-12-24-sum-36-gcf-four (amc_practice_amc8_number_theory_template:c1-414)."""
import json
from math import gcd, lcm
HERE = __file__.rsplit('/', 1)[0]
N = json.load(open(HERE + '/narration.json'))
LINES = {s['id']: s['lines'] for s in N['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return ONES[n // 1000] + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(scene, i, *parts):
    """these derived numbers / phrases are spoken in this line (or whole scene, i=None), in this order"""
    t = (' '.join(LINES[scene]) if i is None else LINES[scene][i]).lower(); k = 0
    for p in parts:
        x = p if isinstance(p, str) else w(p)
        j = t.find(x, k); assert j >= 0, (scene, i, x, t[k:]); k = j + len(x)
def flat(ps): return [n for p in ps for n in p]
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c1-414')
CH, ci = [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def splits(n): return [(x, n // x) for x in divs(n) if x <= n // x]
def cop(ps): return [p for p in ps if gcd(*p) == 1]

def pairs(S, g): return [(a, S - a) for a in range(1, S // 2 + 1) if gcd(a, S - a) == g]
P = pairs(36, 4); Ls = [lcm(*p) for p in P]; assert Ls == [32, 56, 80] and len(set(Ls)) == CH[ci] == 3 and ci == 1
said('question', 1, 36); said('question', 2, 4); said('question', 3, *CH)
assert 36 // 4 == 9; said('sol1-split', 1, 4, 36, 4, 9, 9)
sp = [(x, 9 - x) for x in range(1, 5)]; said('sol1-list', 0, 9, *flat(sp)); bad = [s for s in sp if gcd(*s) > 1]; assert bad == [(3, 6)]; said('sol1-list', 1, 3, 6, 3)
for i, (x, y) in enumerate(cop(sp)):
    assert P[i] == (4 * x, 4 * y) and Ls[i] == 4 * x * y; said('sol1-list', 2 + i, x, y, *P[i], 4, x, y, Ls[i])
said('sol1-list', 5, *Ls); said('sol1-list', 6, len(Ls))
real = [(a, 36 - a) for a in range(4, 19, 4)]; assert len(real) == 4 and [(a, 36 - a) for a in range(20, 36, 4)] == [r[::-1] for r in real[::-1]]; said('sol2', 1, *flat(real))
assert gcd(12, 24) == 12 and [r for r in real if gcd(*r) == 4] == P and [a * b // 4 for a, b in P] == Ls and 16 * 20 == 320 and 320 // 4 == 80
said('sol2', 4, 16, 20, 320, 4, 80); said('sol2', 5, *Ls[:2], 3)
# traps
assert CH[2] == len(sp) == 4 and CH[4] == len([x for x in range(1, 9)]) == 2 * len(sp) and CH[3] == len(range(0, 5)) == 5 and CH[0] == len([p for p in P if p != (4, 32)]) == 2
assert gcd(4, 32) == 4 and (12, 24) == (4 * 3, 4 * 6); said('traps', 1, 3, 6, 12, 24, 12, 4)
# variant
Q = pairs(45, 3); Lv = [lcm(*p) for p in Q]; assert len(set(Lv)) == 4 and 45 // 3 == 15
vs = [(x, 15 - x) for x in range(1, 8)]; good = cop(vs); assert [s for s in vs if s not in good] == [(3, 12), (5, 10), (6, 9)] and [gcd(*s) for s in vs if s not in good] == [3, 5, 3]
assert [3 * x * y for x, y in good] == Lv; said('variant', 0, 45, 3); said('variant-answer', 1, 3, 12, 3, 6, 9, 5, 10, 5)
said('variant-answer', 2, *flat(good)); said('variant-answer', 3, 3, *Lv); said('variant-answer', 5, len(Lv))
# every remaining spoken number
zero = [(x, 9 - x) for x in range(0, 5)]; assert zero == [(0, 9)] + sp and len(zero) == CH[3]
said('traps', 0, 'choice c', CH[2], 9, 3, 6); said('traps', 2, 'choice e', CH[4], len(sp)); said('traps', 4, 'choice d', CH[3], 0, 9, 0); said('traps', 5, 'choice a', CH[0], 4, 32); said('traps', 6, 4, 32, 4)
said('sol2', 0, 4, 36); said('sol2', 2, 12, 12, 24, 12); said('sol2', 3, 4); said('variant-answer', 0, 45, 3, 15, 15)
print('ok: 3 (B), variant 4')
