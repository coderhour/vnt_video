"""Verify amc_practice_amc8_mixed_template:c1-540"""
QID = 'amc_practice_amc8_mixed_template:c1-540'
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
assert CH == [F(1, 64), F(3, 32), F(13, 64), F(1, 4), F(7, 27)] and q['correct_index'] == 2

def prob(p, total): return {o: math.prod(p[x] for x in o) for o in itertools.product(p, repeat=3) if sum(o) == total}
P = {1: F(1, 2), 2: F(1, 4), 3: F(1, 4)}; r = prob(P, 6)
assert sum(r.values()) == ANS and {tuple(sorted(o)) for o in r} == {(2, 2, 2), (1, 2, 3)} and len(r) == 7
sums = {sum(o) for o in itertools.product(P, repeat=3)}; assert min(sums) == 3 and max(sums) == 9
assert max(sum(o) for o in itertools.product((1, 2), repeat=3)) == 6                       # no 3: at most 2, 2, 2
assert {tuple(sorted(o)) for o in itertools.product(P, repeat=2) if sum(o) == 3} == {(1, 2)}  # one 3: a one and a two
mixed = [v for o, v in r.items() if o != (2, 2, 2)]
assert r[2, 2, 2] == F(1, 64) and mixed == [F(1, 32)] * 6 and sum(mixed) == F(6, 32) == F(12, 64)
has('sol1-mixed', 'six orders', fr(6, 32), fr(12, 64), fr(13, 64)); has('sol1-twos', fr(1, 64))
# Solution 2: equal slices
def ways(sl, total): return [o for o in itertools.product(range(4), repeat=3) if sum(sl[i] for i in o) == total]
W = ways((1, 1, 2, 3), 6); a2 = sum(all((1, 1, 2, 3)[i] == 2 for i in o) for o in W)
assert 4 ** 3 == 64 and len(W) == 13 and a2 == 1 and len(W) - a2 == 12 == 6 * 2
has('sol2', 'one, one, two, three', w(64), 'twelve plus one is thirteen')
# Traps
assert CH[0] == r[2, 2, 2] and CH[1] == F(6, 64) and CH[3] == F(16, 64) and CH[4] == F(len(r), 3 ** 3)
has('traps', fr(6, 64), fr(16, 64), 'seven of the twenty-seven')
# Variant: 2 is half, sum 5
V = {1: F(1, 4), 2: F(1, 2), 3: F(1, 4)}; v = prob(V, 5); X = ways((1, 2, 2, 3), 5)
three = [o for o in X if 3 in o]; assert sum(v.values()) == F(15, 64) == F(len(X), 64) and len(three) == 3 and len(X) - 3 == 12 == 3 * 2 * 2
assert {tuple(sorted(o)) for o in v} == {(1, 1, 3), (1, 2, 2)}
has('variant-answer', 'one, two, two, three', 'three plus twelve', fr(15, 64)); assert 'fifteen' not in S['variant']
# Bank figure: 1 takes the right half, 2 and 3 a quarter each
assert len(re.findall(r'<path', q['figure'])) == 3 and 'half of the circle labeled 1' in q['figure']
assert F(len({o for o in r if o != (2, 2, 2)}), 64) == CH[1]  # six orders, one way each, no 2, 2, 2
print('answer 13/64 (C), variant 15/64: all checks pass')
