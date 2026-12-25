"""2026-12-24-k-square-cube-product: recompute every number the script states, and check it is really spoken."""
import json, os, re
BANK, QID = 'amc_practice_amc8_number_theory_template', 'c1-285'
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + BANK + '.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == QID)
CH = [int(c.strip('\\()')) for c in Q['choices']]
N = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/narration.json'))
SC = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def w(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    if n < 1000: return W[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def say(*parts):
    p = ' '.join(w(x) if isinstance(x, int) else x for x in parts)
    for c in ',.:!?': p = p.replace(' ' + c, c)
    return p
def said(scene, *parts):
    """the phrase built from computed numbers is spoken in that scene"""
    p = say(*parts); assert p.lower() in SC[scene].lower(), (scene, p)
def seq(xs, last=''):  # "a, b, c" / "a, b, or c"
    return ', '.join([w(x) for x in xs[:-1]] + [last + w(xs[-1])])
def not_before(n, scene, line, skip=()):
    """n is not spoken before line `line` of `scene` (skip: the scene that reads the choices)"""
    for s in N['scenes']:
        for i, l in enumerate(s['lines']):
            if s['id'] == scene and i == line: assert w(n) in l.lower(), l; return
            # whole number only: 'five hundred' inside 'five hundred forty' or 'two thousand five hundred' doesn't count
            nums = [m.group().strip() for m in re.finditer(r'(?:\b(?:' + '|'.join(sorted({p for k in range(1, 100) for p in w(k).split('-')}, key=len, reverse=True)) + r'|hundred|thousand)\b[- ]?)+', l.lower())]
            assert s['id'] in skip or w(n) not in nums, ('early', s['id'], l)
from math import isqrt
def isq(n): return isqrt(n) ** 2 == n
def icb(n):
    r = round(n ** (1/3)); return any((r+d) ** 3 == n for d in (-1, 0, 1))
def ex(n, p):
    e = 0
    while n % p == 0: n //= p; e += 1
    return e
M = 2**5 * 3**4 * 5**3
k = next(k for k in range(1, 10**5) if isq(M*k) and icb(M*k)); assert k == 2250 == CH[Q['correct_index']] and Q['correct_index'] == 3
assert '2^5' in Q['prompt'] and '3^4' in Q['prompt'] and '5^3' in Q['prompt']
said('question', seq(CH, 'or ')); not_before(k, 'sol1-total', 2, ('question',))
add = [ex(k, p) for p in (2, 3, 5)]; assert add == [1, 2, 3] and [ex(M*k, p) for p in (2, 3, 5)] == [6, 6, 6]
said('sol1-primes', add[0], 'more two'); said('sol1-primes', add[1], 'more threes'); said('sol1-primes', add[2], 'more fives')
assert len([j for j in range(1, 65) if isq(M*k*j) and icb(M*k*j)]) == 2  # many multipliers work (k, 64k, ...): the hook must not say 'one'
assert min(e for e in range(5, 20) if e % 6 == 0) == min(e for e in range(3, 20) if e % 6 == 0) == 6
said('sol1-rule', seq([e for e in range(13) if e % 2 == 0 and e % 3 == 0]))
assert 2 * 3**2 * 5**3 == k and 2*9 == 18; said('sol1-total', 2, 'times', 9, 'times', 125); said('sol1-total', 18, 'times', 125, 'is')
assert M*k == 30**6 == (30**3)**2 == 900**3 and M == 12 * 30**3 and 12*k == 30**3 == 27000
said('sol2', 12, 'times k must be thirty cubed,', 27000); said('sol2', 'also', 900, ', cubed')
got = {c: [ex(M*c, p) for p in (2, 3, 5)] for c in CH}
assert got == {90: [6, 6, 4], 180: [7, 6, 4], 450: [6, 6, 5], 2250: [6, 6, 6], 4500: [7, 6, 6]}
assert all(not (isq(M*c) and icb(M*c)) for c in CH if c != k)
assert [ex(90,5), ex(450,5), ex(4500,2), ex(180,2), ex(180,5)] == [1, 2, 2, 2, 1]
said('traps', got[90][2], 'fives: even'); said('traps', got[450][2], 'fives, and five fails'); said('traps', got[4500][0], 'twos')
for c, l in zip(CH, 'ABCDE'):  # every wrong choice is explained under its own letter
    if c != k: assert say('Choice ' + l + ',', c).lower() in SC['traps'].lower(), (l, c)
V = 2**7 * 3**5; v = next(k for k in range(1, 10**4) if isq(V*k) and icb(V*k)); assert v == 96 == 3*32 and V*v == 12**6 == 2**12 * 3**6
said('variant-answer', 3, 'times', 32, 'is'); not_before(v, 'variant-answer', 4)
assert isq(64) and icb(64)
print('ok', k, v)
