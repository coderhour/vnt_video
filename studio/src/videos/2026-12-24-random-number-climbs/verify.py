"""Verify amc_practice_amc8_counting_template:c1-685"""
QID = 'amc_practice_amc8_counting_template:c1-685'
import itertools, json, math, os, re, subprocess, sys
from fractions import Fraction as F
R = '/home/brad/code/vnt_video/'
D = os.path.dirname(os.path.abspath(__file__))
q = json.loads(subprocess.check_output([sys.executable, R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', QID]))
N = json.load(open(D + '/narration.json'))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
U = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ('-' + U[n % 10] if n % 10 else '')
    if n < 1000: return U[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def fr(a, b): return w(a) + ' over ' + w(b)
def lst(x, end=' and '): x = [w(i) for i in x]; return x[0] if len(x) == 1 else ', '.join(x[:-1]) + end + x[-1]
def has(scene, *parts):
    for p in parts: assert p.lower() in S[scene], (scene, p)
def frac(c): a = re.findall(r'\d+', c); return F(int(a[0]), int(a[1]) if len(a) > 1 else 1)
CH = [frac(c) for c in q['choices']]; ANS = CH[q['correct_index']]
assert CH == [F(21, 250), F(7, 75), F(7, 54), F(2, 15), F(1, 6)] and q['correct_index'] == 1

d = lambda n: tuple(map(int, str(n)))
up = lambda t: all(a < b for a, b in zip(t, t[1:]))
A3 = range(100, 1000); C = [n for n in A3 if up(d(n))]
assert len(A3) == 900 and len(C) == 84 and F(84, 900) == ANS and 84 // 12 == 7 and 900 // 12 == 75
assert 258 in C and 255 not in C and not any(0 in d(n) for n in C)
assert [p for p in itertools.permutations((7, 2, 4)) if up(p)] == [(2, 4, 7)]
assert 9 * 8 * 7 == 504 and 504 // 6 == 84 and math.factorial(3) == 6
has('sol1-count', w(504), w(84), fr(7, 75)); has('sol1', 'two hundred forty-seven')
# Solution 2: by the middle digit
mid = [sum(d(n)[1] == m for n in C) for m in range(10)]
assert mid[0] == mid[1] == mid[9] == 0 and mid[5] == 16 and mid[2] == 7 and sum(mid) == 84
has('sol2', lst(mid[2:9]), 'sixteen numbers', 'seven numbers')
# Traps
low = sum(up(tuple(map(int, f'{n:03d}'))) for n in range(1000))
diff = sum(len(set(d(n))) == 3 for n in A3)
assert low == 120 and F(120, 900) == CH[3] and F(84, 1000) == CH[0] and diff == 648 and F(84, 648) == CH[2]
clean = [n for n in A3 if len(set(d(n))) == 3 and 0 not in d(n)]; assert F(84, len(clean)) == CH[4] == F(1, 6)
has('traps', fr(120, 900), 'eighty-four over one thousand', w(648))
# Variant: falling two-digit numbers
fall = [n for n in range(10, 100) if d(n)[0] > d(n)[1]]; assert len(fall) == 45 == 10 * 9 // 2 == math.comb(10, 2) and F(45, 90) == F(1, 2) and 70 in fall
has('variant-answer', 'forty-five out of ninety', 'one half'); assert 'half' not in S['variant']
assert 'eighty-four' not in ' '.join(S[k] for k in ('intro', 'asked', 'sol1'))
assert len(range(0, 1000)) == 1000 and 900 - sum(len(set(d(n))) < 3 for n in A3) == 648 and all(d(n)[0] == min(d(n)) for n in C)
print('answer 7/75 (B), variant 1/2: all checks pass')
