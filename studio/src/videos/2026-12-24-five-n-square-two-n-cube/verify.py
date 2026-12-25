"""2026-12-24-five-n-square-two-n-cube: recompute every number the script states, and check it is really spoken."""
import json, os, re
BANK, QID = 'amc_practice_amc8_number_theory_template', 'c1-255'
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

n = next(n for n in range(1, 10**5) if isq(5*n) and icb(2*n)); assert n == 500 == CH[Q['correct_index']] and Q['correct_index'] == 3
not_before(n, 'list', 8)
rows = [(r, r**3, r**3 // 2, 5 * (r**3 // 2)) for r in range(2, 12, 2)]
assert all(r**3 % 2 for r in range(1, 12, 2)) and [isq(x[3]) for x in rows] == [False] * 4 + [True] and rows[-1][2] == n
said('list', 2, 'cubed is', rows[0][1]); said('list', 'n could be', rows[0][2], '. Five times', rows[0][2], 'is', rows[0][3])
for r, c, m, f in rows[1:3]: said('list', r, 'cubed is', c, ', so n is', m, '. Five times that is', f)
r, c, m, f = rows[3]; said('list', r, 'cubed is', c, ', so n is', m, '. Times five:', f)
r, c, m, f = rows[4]; said('list', r, 'cubed is', c, '. Take half, times five:', f, ". That's", 50, 'times', 50); assert f == 50 * 50
x = next(e for e in range(9) if e % 2 == 0 and (e+1) % 3 == 0); y = next(e for e in range(9) if (e+1) % 2 == 0 and e % 3 == 0)
assert (x, y) == (2, 3) and 2**x * 5**y == n; said('fives', 2**x, 'times', 5**y)
assert not any(isq(5*c) and icb(2*c) for c in CH if c != n)
assert icb(5*200) and isq(2*200) and not isq(5*200) and not icb(2*200); said('traps', 200, ', times five is', 1000); said('traps', "times two, it's", 400)
assert 1000 == 2*n and not isq(5000) and not icb(2000)
assert not icb(100) and not isq(250); said('traps', 50, ', doubles to', 2*50); said('traps', "times five, it's", 5*50)
assert isq(100) and not icb(200) and not isq(500)
for c, l in zip(CH, 'ABCDE'):  # every wrong choice is explained under its own letter
    if c != n: assert say('Choice ' + l + ',', c).lower() in SC['traps'].lower(), (l, c)
v = next(n for n in range(1, 10**5) if isq(3*n) and icb(5*n)); assert v == 675 == 27*25 and 3*v == 2025 == 45**2 and 5*v == 15**3
said('variant-answer', 'three times it is', 3*v, ',', 45, 'squared'); not_before(v, 'variant-answer', 4)
print('ok', n, v)
