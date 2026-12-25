"""Verify 2026-12-24-gcf-four-both-orders (amc_practice_amc8_number_theory_template:c1-404)."""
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
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c1-404')
CH, ci = [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def splits(n): return [(x, n // x) for x in divs(n) if x <= n // x]
def cop(ps): return [p for p in ps if gcd(*p) == 1]

def pairs(g, L): return [(a, b) for a in range(1, L + 1) for b in range(1, L + 1) if gcd(a, b) == g and lcm(a, b) == L]
P = pairs(4, 240); assert len(P) == CH[ci] == 8 and ci == 2 and all(a != b for a, b in P)
said('question', 2, 4, 240); said('question', 3, *CH); said('sol1-split', 2, 3, 4, 3, 4 * 3)
xy = 240 // 4; assert xy == 60 == 2 * 2 * 3 * 5 == 4 * 3 * 5; said('sol1-split', 5, 4, 240, 4, xy); said('sol1-packs', 0, xy, 2, 2, 3, 5)
packs = [4, 3, 5]; said('sol1-packs', 2, 3, *packs)
deal = set()
for k in range(8):
    x = 1
    for i, p in enumerate(packs): x *= p if k >> i & 1 else 1
    deal.add((4 * x, 4 * (xy // x)))
assert deal == set(P) and all((b, a) in deal for a, b in deal); said('sol1-packs', 5, len(P))
sp = splits(xy); out = [s for s in sp if gcd(*s) > 1]; keep = cop(sp)
assert len(sp) == 6 and [d for d in divs(xy) if d > 6][0] == 10 and out == [(2, 30), (6, 10)] and {gcd(*s) for s in out} == {2}
said('sol2', 1, *flat(sp)); said('sol2', 3, *flat(out)); real = [(4 * x, 4 * y) for x, y in keep]
assert sorted(real + [(b, a) for a, b in real]) == P; said('sol2', 4, *flat(real[:2])); said('sol2', 5, *flat(real[2:])); said('sol2', 6, len(keep), 2, len(P))
# traps
assert CH == [len(keep), len(sp), len(P), 2 * len(sp), 2 ** 4]
assert gcd(8, 120) == 8 and (8, 120) == (4 * 2, 4 * 30); said('traps', 3, 2, 30, 8, 120, 8, 4)
# variant
W = pairs(10, 720); m = 720 // 10; assert m == 72 == 8 * 9 and W == [(10, 720), (80, 90), (90, 80), (720, 10)]
said('variant', 0, 10, 720); said('variant-answer', 0, 720, 10, m, m); said('variant-answer', 1, m, 8, 9); said('variant-answer', 3, 10, 720, 80, 90); said('variant-answer', 4, len(W))
# every remaining spoken number
said('sol1-packs', 3, 2, 4, 2, 3, 2, 5); said('sol1-packs', 4, 2, 2, 2); said('sol2', 2, 6, 10)
said('traps', 0, 'choice a', CH[0]); said('traps', 1, 'choice b', CH[1], len(sp), xy); said('traps', 2, 'choice d', CH[3], len(sp)); said('traps', 4, 'choice e', CH[4], 4, 2)
said('variant-answer', 2, 2, 8, 9, 2)
print('ok: 8 (C), variant 4')
