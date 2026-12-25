"""Verify amc_practice_amc8_mock_test_template:c2-891"""
QID = 'amc_practice_amc8_mock_test_template:c2-891'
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
assert CH == [F(1, 3), F(23, 66), F(4, 11), F(5, 12), F(1, 2)] and q['correct_index'] == 1

def good(n): return [(a, b) for a, b in itertools.combinations(range(1, n + 1), 2) if b % a == 0]
def mult(n): return {a: [b for x, b in good(n) if x == a] for a in range(1, n + 1)}
G, A = good(12), math.comb(12, 2); assert A == 66 == 12 * 11 // 2 and 12 * 11 == 132 and F(len(G), A) == ANS and len(G) == 23
M = mult(12); sizes = [len(M[a]) for a in range(1, 7)]
assert all(not M[a] for a in range(7, 13)) and 2 * 7 == 14
has('sol1-total', w(132), w(66)); assert M[1] == list(range(2, 13))
has('sol1-list', 'eleven pairs', f"number two: {', '.join(map(w, M[2]))}. {w(len(M[2]))} pairs", f"number three: {', '.join(map(w, M[3]))}. {w(len(M[3]))} pairs",
    f'number four: {lst(M[4])}. {w(len(M[4]))} pairs', f'five goes only with {lst(M[5])}, and six only with {lst(M[6])}')
has('sol1-answer', ' plus '.join(map(w, sizes)), fr(23, 66)); assert sum(sizes) == 23
# Solution 2: by the larger number
K = {b: [a for a, x in G if x == b] for b in range(2, 13)}
by = lambda k: [b for b in K if len(K[b]) == k]
has('sol2', lst(by(1)) + ' are prime', f'four has {lst(K[4])}. nine has {lst(K[9])}', lst(by(3)) + ' have three', f"twelve has five: {', '.join(map(w, K[12][:-1]))} and {w(K[12][-1])}")
assert by(2) == [4, 9] and by(5) == [12] and [k * len(by(k)) for k in (1, 2, 3, 5)] == [5, 4, 9, 5] and by(4) == []
has('sol2', 'five plus four plus nine plus five is twenty-three')
# Traps
need = [c * 66 for c in CH]; assert need == [22, 23, 24, F(55, 2), 33] and need[4] - 23 == 10
assert [a for a, b in G if a == 6] == [6] and len(M[1]) + 1 == 12
has('traps', 'twenty-two out of', 'twenty-four out of', 'twenty-seven and a half', 'thirty-three good')
# Variant: 1 to 15
G2, M2 = good(15), mult(15); assert math.comb(15, 2) == 105 and F(len(G2), 105) == F(2, 7) and 30 // 15 == 2 and 105 // 15 == 7
z = [len(M2[a]) for a in range(1, 8)]; assert sum(z) == 30 and not M2[8] and M2[2] == [4, 6, 8, 10, 12, 14]
has('variant-answer', f'three goes with {lst(M2[3])}. four goes with {lst(M2[4])}. five goes with {lst(M2[5])}', f'six goes with {lst(M2[6])}, and seven with {lst(M2[7])}', lst(z) + ' add up to thirty', fr(2, 7))
assert 'twenty-three' not in ' '.join(S[k] for k in ('intro', 'asked', 'sol1-total', 'sol1-list'))
assert len(G) + 1 == need[2] and 'the number one pairs with itself' in S['traps']  # 1 with 1 added
print('answer 23/66 (B), variant 2/7: all checks pass')
