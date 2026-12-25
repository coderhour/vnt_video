"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))['questions'] if q['id'] == 'c1-821')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs, sep=', '): return sep.join(say(x) for x in xs)
CH = [F(*map(int, re.findall(r'\d+', c))) for c in Q['choices']]
over = lambda n, d: f'{say(n)} over {say(d)}'
def marks(a, b): return sorted({F(i, a) for i in range(a + 1)} | {F(i, b) for i in range(b + 1)})
def pieces(a, b): m = marks(a, b); return [y - x for x, y in zip(m, m[1:])]
P = pieces(7, 11)
ans = min(P); assert ans == CH[Q['correct_index']] == F(1, 77)
raw = [tuple(map(int, re.findall(r'\d+', c))) for c in Q['choices']]
has('question', *(over(*r) for r in raw))
assert len(set(P)) > 1                                    # 'pieces come out in different lengths'
# solution 1: 77 steps
N = 7 * 11; m7 = [i * N // 7 for i in range(1, 7)]; m11 = [i * N // 11 for i in range(1, 11)]
assert N // 7 == 11 and N // 11 == 7 and not set(m7) & set(m11)
has('sol1-gaps', 'sevenths: ' + lst(m7), 'elevenths: ' + lst(m11[:4]), 'up to ' + say(m11[-1]))
walk = sorted([0, N] + m7 + m11); gaps = [b - a for a, b in zip(walk, walk[1:])]
assert [F(g, N) for g in gaps] == P
assert list(zip(walk, walk[1:], gaps))[:5] == [(0, 7, 7), (7, 11, 4), (11, 14, 3), (14, 21, 7), (21, 22, 1)]
for a, b in list(zip(walk, walk[1:]))[:5]: has('sol1-gaps', f'{say(a)} to {say(b)}')
assert min(gaps) == 1
has('sol1-gaps', over(1, N))
# solution 2
assert 11 - 7 == 4 and 14 - 11 == 3 and 22 - 21 == 1
assert F(2, 7) - F(3, 11) == F(22, 77) - F(21, 77) == ans
has('sol2', 'two sevenths minus three elevenths')
assert 22 in m7 and 21 in m11 and all(isinstance(x, int) for x in walk)   # whole steps, so distinct marks differ by >= 1
# traps
assert F(1, 7) - F(1, 11) == CH[3] == F(4, 77) and marks(7, 11)[1:3] == [F(1, 11), F(1, 7)]
has('traps', 'first two marks after zero', 'step thirty-three to step thirty-five')
assert gaps.count(2) and (33, 35) in zip(walk, walk[1:]) and 33 in m7 and 35 in m11 and CH[2] == F(2, 77)
assert CH[4] == F(1, 7 + 11) > CH[3] and CH[4] not in P
assert CH[0] == F(1, 2 * N) == ans / 2 and all(g / F(1, N) == int(g / F(1, N)) for g in P)
# variant 1/6 and 1/10
M = lcm(6, 10); assert M == 30 and M // 6 == 5 and M // 10 == 3 and 5 % 5 == 0 and 6 % 3 == 0
w = min(pieces(6, 10)); assert w == F(1, M) == F(2, 6 * 10) and w not in CH
has('variant-answer', over(1, M), over(2, 60))
print('OK', ans, w)   # the line before the pause carries NO marks, so nothing can be measured off it
