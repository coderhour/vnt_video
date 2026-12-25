"""Verify amc_practice_amc8_number_theory_template:c1-876"""
QID = 'amc_practice_amc8_number_theory_template:c1-876'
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
assert CH == [5, 6, 9, 10, 11] and q['correct_index'] == 3

def counts(n, r):  # all reachable numbers of sums with parity r: only the odd/even pattern matters
    k = (n + 1) // 2; out = set()
    for pos in itertools.combinations(range(n), k):
        o = [i in pos for i in range(n)]
        out.add(sum((o[i] != o[i - 1]) == bool(r) for i in range(n)))
    return out
odd = counts(11, 1)
assert max(odd) == ANS == 10 and all(c % 2 == 0 for c in odd)
def ring(o): return [(o[i], o[(i + 1) % len(o)]) for i in range(len(o))]
def odds(o): return [p for p in ring(o) if sum(p) % 2]
# asked example
has('asked', 'three, four and eight', 'three plus four is seven', 'four plus eight is twelve'); assert 3 + 4 == 7 and 4 + 8 == 12
# plain order: every sum odd but the closing one
plain = list(range(1, 12)); assert len(odds(plain)) == 10 and set(ring(plain)) - set(odds(plain)) == {(11, 1)}
has('sol1-build', 'one plus two is three, two plus three is five', 'eleven plus one is twelve')
# solution 2
ev = [n for n in plain if n % 2 == 0]; has('sol2', lst(ev), f"that's {w(len(ev))} of them"); assert 2 * len(ev) == 10
assert all(sum(x % 2 == 0 for x in p) == 1 for p in odds(plain)) and not any(a % 2 == b % 2 == 0 for a, b in ring(plain))
# traps: 5 = the evens, 6 is reachable, 9 (and 5, 11) are not
assert CH[0] == len(ev) and 6 in odd and not {5, 9, 11} & odd
# variant: 1..9, most even sums
even9 = counts(9, 0); assert max(even9) == 7
spoken = re.search(r'then the evens: ([a-z, ]+)\.', S['variant-answer']).group(1).split(', ')
o = [U.index(x) for x in spoken]; assert sorted(o) == list(range(1, 10)) and odds(o) == [(9, 2), (8, 1)]
has('variant-answer', 'nine to two, and eight back to one', 'seven even sums')
assert 'ten' not in re.findall(r'\w+', S['asked'] + S['sol1']) and 'seven' not in S['variant']
print('answer 10 (D), variant 7: all checks pass')
