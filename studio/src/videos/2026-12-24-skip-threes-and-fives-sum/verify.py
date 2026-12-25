"""Verify amc_practice_amc8_arithmetic_template:c1-053: sum of 1..100 that are multiples of neither 3 nor 5"""
import json, os, subprocess
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', 'amc_practice_amc8_arithmetic_template:c1-053']))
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
CH = [int(c.strip('\\()')) for c in q['choices']]
def stay(n, a, b): return [x for x in range(1, n + 1) if x % a and x % b]
def mult(n, k): return sum(range(k, n + 1, k))
keep = stay(100, 3, 5); ans = sum(keep)
assert ans == CH[q['correct_index']] == 2632 and q['correct_index'] == 1
says('question', *map(w, CH))
assert 7 in keep and 9 % 3 == 0 and 10 % 5 == 0

# Solution 1
T, A, B, O = mult(100, 1), mult(100, 3), mult(100, 5), mult(100, 15); both = list(range(15, 101, 15))
assert (T, A, B, O) == (5050, 1683, 1050, 315) and T - A - B + O == ans and 50 * 101 == T and 33 * 34 // 2 == 561 and 3 * 561 == A and 5 * 210 == B and mult(20, 1) == 210 and 3 * 33 == 99 and {x + 34 - x for x in range(1, 34)} == {34} and 10 * 21 == 210
says('sol1-total', f'fifty times one hundred one is {w(T)}')
says('sol1-groups', f'thirty-three pairs of thirty-four. half of that is {w(mult(33, 1))}', f'three times that is {w(A)}', f'one to twenty is ten pairs of twenty-one: {w(mult(20, 1))}. five times that is {w(B)}')
says('sol1-fix', f'from {w(T)}, and {w(T - A - B)} is left', li(both) + f' add to {w(O)}', f'{w(T - A - B)} plus {w(O)} is', w(ans) + ', choice b')
# Solution 2
b1 = stay(15, 3, 5); k90 = stay(90, 3, 5); tail = [x for x in keep if x > 90]
assert all((x + 15 in keep) == (x in keep) for x in range(1, 86)) and len(b1) == 8 and len(k90) == 48 == 6 * 8 and all(90 - x in k90 for x in k90) and 45 not in k90
assert [(x, 90 - x) for x in k90[:3]] == [(1, 89), (2, 88), (4, 86)] and sum(k90) == 24 * 90 == 2160 and sum(k90) + sum(tail) == ans
says('sol2', f'{w(len(b1))} stay: {li(b1)}', f'is {w(len(k90))} numbers', ', '.join(f'{w(x)} and {w(90 - x)}' for x in k90[:3]), f'twenty-four times ninety is {w(sum(k90))}',
     f'{w(len(tail))} more stay: {li(tail)}. they add to {w(sum(tail))}', f'{w(ans)} again')

# Traps
assert CH[0] == T - A - B and CH[2] == A + B and CH[3] == T - A - B + 2 * O and CH[4] == T - A
says('traps', *(f"choice {'abcde'[i]}, {w(CH[i])}" for i in (0, 2, 3, 4)))

# Variant: 1 to 50, neither 2 nor 5
v = sum(stay(50, 2, 5)); t, a, b, o = (mult(50, k) for k in (1, 2, 5, 10)); assert v == 500 == t - a - b + o and t == 25 * 51
says('variant-answer', f'twenty-five pairs of fifty-one. that\'s {w(t)}', f'one to twenty-five add to {w(mult(25, 1))}, so the multiples of two add to {w(a)}', f'one to ten add to {w(mult(10, 1))}, so the multiples of five add to {w(b)}', f'{w(t - a - b)} is left', li(range(10, 51, 10)),
     f'they add to {w(o)}', f'{w(t - a - b)} plus {w(o)} is', w(v) + ', nice')
for s in ('intro', 'asked', 'sol1-total', 'sol1-groups'): assert w(ans) not in S[s]
assert w(v) not in S['variant']
print('answer 2632 (B), variant 500: all checks pass')
