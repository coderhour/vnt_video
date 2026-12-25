"""Verify 2026-12-24-gcf-eight-every-pair (amc_practice_amc8_mock_test_template:c2-165)."""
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
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c2-165')
CH, ci = [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def splits(n): return [(x, n // x) for x in divs(n) if x <= n // x]
def cop(ps): return [p for p in ps if gcd(*p) == 1]

def pairs(g, L): return [(a, b) for a in range(1, L + 1) for b in range(a + 1, L + 1) if gcd(a, b) == g and lcm(a, b) == L]
P = pairs(8, 240)
assert len(P) == CH[ci] == 4 and ci == 2
said('question', 2, 8, 240); said('question', 3, *CH)
assert gcd(16, 24) == 8 and lcm(16, 24) == 48; said('asked', 2, 16, 24, 8, 48)
said('sol1-split', 2, 3, 8, 3, 8 * 3)
xy = 240 // 8; sp = splits(xy); assert xy == 2 * 3 * 5 == 30 and cop(sp) == sp and [(8 * x, 8 * y) for x, y in sp] == P
assert [d for d in divs(xy) if d > 5][0] == 6 and all(xy % (p * p) for p in (2, 3, 5)); said('sol1-pairs', 1, xy, 5, 6)
said('sol1-split', 5, 8, 240, 8, xy); said('sol1-pairs', 0, xy, *flat(sp)); said('sol1-pairs', 3, 8, *flat(P[:2])); said('sol1-pairs', 4, *flat(P[2:])); said('sol1-pairs', 5, len(P))
deals = [(x, xy // x) for x in divs(xy) if gcd(x, xy // x) == 1]
assert len(deals) == 2 ** 3 == 8 and all((y, x) in deals and x != y for x, y in deals) and len(deals) // 2 == 4
said('sol2', 2, 2, 2, 2, len(deals)); said('sol2', 4, len(deals), len(P))
# traps
assert CH[4] == len(deals); primes = [p for p in divs(xy) if len(divs(p)) == 2]; assert primes == [2, 3, 5] and len(primes) == CH[1]
said('traps', 1, CH[1], xy, *primes)
two = [p for p in P if min(p) > 9 and max(p) < 100]; assert len(two) == CH[0] == 2
said('traps', 3, *flat(p for p in P if p not in two))
assert len(divs(xy)) == 8 and CH[3] == 6 > len(sp) == 4; said('traps', 4, CH[3], xy, 8, 4)
# variant
W = pairs(2, 420); m = 420 // 2; assert m == 210 == 2 * 3 * 5 * 7 and len(W) == 8 == 2 ** 4 // 2
assert sum(gcd(x, m // x) == 1 for x in divs(m)) == 16
said('variant', 0, 2, 420); said('variant-answer', 0, 420, 2, m, m); said('variant-answer', 1, 2, 3, 5, 7); said('variant-answer', 2, 16); said('variant-answer', 4, len(W))
# every remaining spoken number
said('sol2', 0, xy, *primes); said('traps', 0, 'choice e', CH[4]); said('traps', 1, 'choice b'); said('traps', 2, 'choice a', CH[0]); said('traps', 4, 'choice d')
said('variant-answer', 3, 16)
print('ok: 4 (C), variant 8')
