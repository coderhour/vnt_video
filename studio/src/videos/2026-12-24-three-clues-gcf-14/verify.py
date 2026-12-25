"""Verify 2026-12-24-three-clues-gcf-14 (amc_practice_amc8_number_theory_template:c1-413)."""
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
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c1-413')
CH, ci = [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def splits(n): return [(x, n // x) for x in divs(n) if x <= n // x]
def cop(ps): return [p for p in ps if gcd(*p) == 1]

def find(g, L, S): return [(a, S - a) for a in range(1, S // 2 + 1) if gcd(a, S - a) == g and lcm(a, S - a) == L]
P = find(14, 420, 154); assert P == [(70, 84)] and 84 - 70 == CH[ci] == 14 and ci == 0
said('question', 1, 14); said('question', 2, 420, 154); said('question', 3, *CH)
assert 154 // 14 == 11 and 154 % 14 == 0 and 420 // 14 == 30 and 420 % 14 == 0
said('sol1-split', 1, 14, 154, 14, 11, 11); said('sol1-split', 4, 420, 14, 30, 30)
sp = [(x, 11 - x) for x in range(1, 6)]; tri = [(x, y, x * y) for x, y in sp]; assert [t for t in tri if t[2] == 30] == [(5, 6, 30)]
said('sol1-find', 1, *flat(tri[:3])); said('sol1-find', 2, *flat(tri[3:])); said('sol1-find', 3, 14, 5, 5 * 14, 6, 6 * 14); said('sol1-find', 4, 70, 84, 70 + 84)
pr = 14 * 420; assert pr == 5880 == 70 * 84 and 154 // 2 == 77 and 77 * 77 == 5929 and 5929 - pr == 49 == 7 * 7 and (77 - 7, 77 + 7) == P[0]
assert all((77 - d) * (77 + d) == 77 * 77 - d * d for d in range(77)) and 3 * 5 == 4 * 4 - 1
said('sol2', 1, 14, 420, pr); said('sol2', 2, 77); said('sol2', 5, 77, 77, 5929, 49); said('sol2', 6, 49, 7, 7, 7, 70, 84)
# traps
assert CH[4] == 420 - 14 > 154
assert CH[3] == 14 * 9 - 14 * 2 and 2 + 9 == 11 and 2 * 9 == 18 != 30; said('traps', 3, 11, 18, 30)
small = [(154 - CH[i]) // 2 for i in (1, 2)]; assert small == [63, 49] and all(s % 14 for s in small); said('traps', 4, 28, 56, *small); said('traps', 5, 14, *small)
# variant
W = find(9, 360, 117); assert W == [(45, 72)] and 72 - 45 == 27 and 117 // 9 == 13 and 360 // 9 == 40 and gcd(5, 8) == 1 and 5 * 8 == 40 and 5 + 8 == 13
said('variant', 0, 9); said('variant', 1, 360, 117); said('variant-answer', 0, 117, 9, 13, 13); said('variant-answer', 1, 360, 9, 40, 40); said('variant-answer', 2, 5, 8); said('variant-answer', 3, 9, 45, 72); said('variant-answer', 4, 27)
# every remaining spoken number
said('traps', 0, 'choice e', CH[4]); said('traps', 1, 154); said('traps', 2, 'choice d', CH[3], 2, 9)
said('sol1-find', 0, 11, 30, 11); said('sol1-find', 5, 14, 'choice a'); said('sol1-find', 6, 5, 6, 14); said('sol2', 4, 3, 5, 4, 4); said('sol2', 7, 7, 7, 14)
print('ok: 14 (A), variant 27')
