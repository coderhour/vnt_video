"""Verify 2026-12-24-partners-of-24-reach-120 (amc_practice_amc8_mock_test_template:c2-173)."""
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
q = next(x for x in (bank['questions'] if isinstance(bank, dict) else bank) if x['id'] == 'c2-173')
CH, ci = [int(c.strip('\\()')) for c in q['choices']], q['correct_index']
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def splits(n): return [(x, n // x) for x in divs(n) if x <= n // x]
def cop(ps): return [p for p in ps if gcd(*p) == 1]

def fits(n, L): return [m for m in range(1, 5 * L) if lcm(m, n) == L]
S = fits(24, 120); assert len(S) == CH[ci] == 8 and ci == 2
said('question', 2, 24, 120); said('question', 3, *CH)
assert lcm(9, 24) == 72; said('asked', 1, 9, 24, 72, 120, 9)
D = divs(120); sp = splits(120); assert len(D) == 16 and sp[-1] == (10, 12) and set(range(1, 13)) - set(D) == {7, 9, 11} and [d for d in D if d > 10][0] == 12
said('sol1-list', 1, *flat(sp[:3])); said('sol1-list', 2, *flat(sp[3:])); said('sol1-list', 3, 7, 9, 11, len(D))
no5 = [d for d in D if d % 5]; assert no5 == divs(24) and {lcm(d, 24) for d in no5} == {24} and 24 % 5 and 24 == 2 * 2 * 2 * 3
said('sol1-test', 2, *no5); assert S == [d for d in D if d % 5 == 0] and 24 * 5 == 120; said('sol1-answer', 0, *S); said('sol1-answer', 4, len(S))
def build(tw, th, fi): return sorted(2 ** a * 3 ** b * 5 ** c for a in tw for b in th for c in fi)
assert 120 == 2 ** 3 * 3 * 5 and build(range(4), range(2), [1]) == S and 4 * 2 * 1 == 8
# traps
assert len(build(range(3), range(2), [1])) == 6 == CH[1] and 15 in S and 15 % 2
assert build(range(4), range(2), range(2)) == D and len(D) == CH[4] and lcm(3, 24) == 24
assert len(build(range(4), [0], [1])) == len(build(range(4), [1], [1])) == 4 == CH[0] and CH[3] == 10 > len([d for d in D if d % 5 == 0])
# variant
W = fits(20, 140); assert 140 == 2 ** 2 * 5 * 7 and 20 == 2 ** 2 * 5 and len(W) == 6 == 3 * 2 * 1
assert W == sorted(2 ** a * 5 ** b * 7 for a in range(3) for b in range(2))
said('variant', 0, 20, 140); said('variant-answer', 4, len(W)); said('variant-answer', 5, *W)
# every remaining spoken number
def pw(n, p): return 0 if n % p else 1 + pw(n // p, p)
assert [pw(120, p) for p in (2, 3, 5)] == [3, 1, 1] and [pw(24, p) for p in (2, 3, 5)] == [3, 1, 0]
tw, th, fi = ({pw(m, p) for m in S} for p in (2, 3, 5)); assert (tw, th, fi) == ({0, 1, 2, 3}, {0, 1}, {1})
said('sol2', 1, 120, 3, 'twos', 3, 5); said('sol2', 2, 24, 3, 'twos', *sorted(tw), len(tw), 'choices'); said('sol2', 3, 24, 3, len(th), 'choices'); said('sol2', 4, 24, 5, len(fi), 'choice'); said('sol2', 5, len(tw), len(th), len(fi), len(S))
said('sol1-test', 0, 24, 2, 2, 2, 3, 5); said('sol1-test', 3, 24, 24); said('sol1-answer', 2, 24, 5, 24 * 5)
said('traps', 0, 'choice b', CH[1], 3, 'twos', 4); said('traps', 1, 15); said('traps', 2, 'choice e', CH[4], 120, 5); said('traps', 2, 'every factor', 120, 'no five'); said('traps', 3, 3, 24, 24); said('traps', 4, 'choice a', CH[0], 'twos', 3); said('traps', 5, 'choice d', CH[3], len(S), 120, 5)
assert [pw(140, p) for p in (2, 5, 7)] == [2, 1, 1] and [pw(20, p) for p in (2, 5, 7)] == [2, 1, 0]
vt, vf, vs = ({pw(n, p) for n in W} for p in (2, 5, 7)); assert (vt, vf, vs) == ({0, 1, 2}, {0, 1}, {1})
said('variant-answer', 0, 140, 2, 'twos', 5, 7, 20, 2, 'twos', 5); said('variant-answer', 1, 20, 7); said('variant-answer', 2, *sorted(vt), 'twos', len(vt), 'choices', 5, len(vf), 'choices'); said('variant-answer', 3, len(vt), len(vf), len(vs))
print('ok: 8 (C), variant 6')
