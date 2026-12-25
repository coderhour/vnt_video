"""2026-12-24-cube-n-square-24n: recompute every number the script states, and check it is really spoken."""
import json, os, re
BANK, QID = 'amc_practice_amc8_number_theory_template', 'c1-269'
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

n = next(n for n in range(1, 10**5) if icb(n) and isq(24*n)); assert n == 216 == CH[Q['correct_index']] and Q['correct_index'] == 3
not_before(n, 'list', 8)
cubes = [c for c in range(1, n) if icb(c)]; six = [6*c for c in cubes]
said('list', seq(cubes, 'and ')); said('list', 'six times each:', seq(six)); assert not any(isq(s) for s in six)
assert all(isq(24*m) == isq(6*m) for m in range(1, 3000)) and 6 * 6**3 == 36 * 36
w3 = [e for e in range(1, 20) if e % 3 == 0 and e % 2]; assert w3[0] == 3 and 2**3 * 3**3 == n == 8 * 27
assert next(x for x in range(9) if (x+3) % 2 == 0 and x % 3 == 0) == next(y for y in range(9) if (y+1) % 2 == 0 and y % 3 == 0) == 3
said('threes', 8, 'times', 27, ', or', n)
t = {c: (icb(c), isq(24*c)) for c in CH}
assert t == {6: (False, True), 36: (False, False), 54: (False, True), 216: (True, True), 1296: (False, False)}
said('traps', 24, 'times', 6, 'is', 24*6); assert isq(36) and 54 == 2 * 3**3 and 1296 == 6*n; said('traps', 1296, ', is what you\'d get from six times the answer')
for c, l in zip(CH, 'ABCDE'):  # every wrong choice is explained under its own letter
    if c != n: assert say('Choice ' + l + ',', c).lower() in SC['traps'].lower(), (l, c)
v = next(n for n in range(1, 10**4) if icb(n) and isq(20*n)); assert v == 125 and 20*v == 2500 == 50*50
said('variant-answer', 20, 'times that is', 20*v); not_before(v, 'variant-answer', 4, ('list',))
print('ok', n, v)
