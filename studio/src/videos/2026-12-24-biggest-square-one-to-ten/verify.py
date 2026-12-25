"""Verify amc_practice_amc8_mixed_template:c1-392: largest m with m^2 | 10!"""
import json, os, subprocess
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', 'amc_practice_amc8_mixed_template:c1-392']))
S = {s['id']: ' '.join(s['lines']).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']}
W1 = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
W10 = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return W1[n]
    if n < 100: return W10[n // 10] + ('-' + W1[n % 10] if n % 10 else '')
    if n < 1000: return W1[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def fr(f): return f'{w(f.numerator)} over {w(f.denominator)}'
def li(xs, c='and'): xs = [w(x) for x in xs]; return ', '.join(xs[:-1]) + f' {c} ' + xs[-1]
def says(scene, *ps):  # the narration really says this (ps are built from computed values)
    for p in ps: assert p.lower() in S[scene], (scene, p)
from math import factorial, isqrt
CH = [int(c.strip('\\()')) for c in q['choices']]
def big(N): return max(m for m in range(1, isqrt(N) + 1) if N % (m * m) == 0)
def val(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
P = factorial(10); ans = big(P)
assert ans == CH[q['correct_index']] == 720 and q['correct_index'] == 3
for c in CH: says('question', w(c))
assert P % 4 == 0

# Solution 1
cnt = {p: {n: val(n, p) for n in range(1, 11) if n % p == 0} for p in (2, 3, 5, 7)}; tot = {p: sum(c.values()) for p, c in cnt.items()}
assert tot == {2: 8, 3: 4, 5: 2, 7: 1} and prod(p ** k for p, k in tot.items()) == P
says('sol1-primes', ', '.join(f'{w(n)} has {w(k)}' for n, k in list(cnt[2].items())[:-1]) + f', and ten has {w(cnt[2][10])}. that\'s {w(tot[2])} twos',
     ', '.join(f'{w(n)} has {w(k)}' for n, k in list(cnt[3].items())[:-1]) + f', and nine has {w(cnt[3][9])}. that\'s {w(tot[3])} threes', 'five and ten have one five each')
assert cnt[5] == {5: 1, 10: 1} and cnt[7] == {7: 1}
h = {p: k // 2 for p, k in tot.items()}; assert prod(p ** k for p, k in h.items()) == ans
says('sol1-half', f'{w(tot[2])} twos let the number m have {w(h[2])}. {w(tot[3])} threes let the number m have {w(h[3])}. two fives let the number m have {w(h[5])}')
says('sol1-build', f'four twos multiply to {w(2 ** h[2])}, and two threes multiply to {w(3 ** h[3])}', f'sixteen times nine is {w(16 * 9)}', w(ans) + ', choice d')
assert 144 * 5 == ans
# Solution 2: every factor 1..10 used exactly once
groups = [(4,), (9,), (2, 8), (3, 6, 5, 10)]; roots = [isqrt(prod(g)) for g in groups]
assert all(r * r == prod(g) for r, g in zip(roots, groups)) and roots == [2, 3, 4, 30]
assert sorted(sum(groups, ()) + (1, 7)) == list(range(1, 11)) and prod(roots) == ans and ans ** 2 * 7 == P
says('sol2', f'eighteen times fifty is {w(18 * 50)}: thirty squared', ' times '.join(map(w, roots)) + f'. that\'s {w(ans)} again')

# Traps: each slip gives a count, halved like ours
def m(**c): t = {2: tot[2], 3: tot[3]}; t.update({int(k[1:]): x for k, x in c.items()}); return 2 ** (t[2] // 2) * 3 ** (t[3] // 2) * 5
evens = sum(n % 2 == 0 for n in range(1, 11)); thr = sum(n % 3 == 0 for n in range(1, 11))
assert m(p2=evens) == CH[0] and evens == 5 and m(p3=thr) == CH[1] and thr == 3 and m(p2=tot[2] - 1) == CH[2] and tot[2] - 1 == 7
assert val(CH[4], 2) == 5 and P % CH[4] ** 2
says('traps', *(f"choice {'abcde'[i]}, {w(CH[i])}" for i in (0, 1, 2, 4)), f'{w(evens)} twos would let the number m have only {w(evens // 2)}', f'{w(thr)} threes would let the number m have only {w(thr // 2)}', 'seven twos would let the number m have only three')

# Variant: stop at nine
Q = factorial(9); v = big(Q); assert v == 72 == 2 ** 3 * 3 ** 2 and [val(Q, p) for p in (2, 3, 5, 7)] == [7, 4, 1, 1]
says('variant-answer', 'seven twos make three pairs', 'four threes', w(v))
for s in ('intro', 'asked', 'sol1-primes', 'sol1-half'): assert w(ans) not in S[s]
assert w(v) not in S['variant']
print('answer 720 (D), variant 72: all checks pass')
