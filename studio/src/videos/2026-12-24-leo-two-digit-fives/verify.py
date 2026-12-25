"""Verify amc_practice_amc8_number_theory_template:c1-657: power of 5 in 10 x 11 x ... x 99"""
import json, os, subprocess
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', 'amc_practice_amc8_number_theory_template:c1-657']))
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
def val(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
two = range(10, 100); ans = val(prod(two), 5)
assert ans == CH[q['correct_index']] == 21 and q['correct_index'] == 3
says('question', *map(w, CH))

# Solution 1
m5 = [n for n in two if n % 5 == 0]; m25 = [n for n in two if n % 25 == 0]
assert m5[0] == 10 and m5[-1] == 95 and len(m5) == 18 and len(m25) == 3 and not [n for n in two if n % 125 == 0] and len(m5) + len(m25) == ans
says('sol1', f'the first is {w(m5[0])}, five times {w(m5[0] // 5)}. the last is {w(m5[-1])}, five times {w(m5[-1] // 5)}',
     f'nineteen minus two is {w(19 - 2)}. plus one, because both ends count: {w(len(m5))}')
assert 75 == 3 * 5 * 5 and all(val(n, 5) >= 1 for n in m5) and all(val(n, 5) == 2 for n in m25)
says('sol1-second', li(m25), 'three extra', f'that\'s {w(5 ** 3)}', f'{w(len(m5))} from the first layer, plus {w(len(m25))} from the second', w(ans) + ', choice d')
# Solution 2
u99, u9 = val(prod(range(1, 100)), 5), val(prod(range(1, 10)), 5); assert (u99, u9) == (22, 1) and 99 // 5 == 19 and 99 // 25 == 3 and u99 - u9 == ans
assert prod(range(1, 100)) == prod(range(1, 10)) * prod(two)
says('sol2', f'is {w(99 // 5)}, with a remainder', f'that\'s {w(u99)} fives up to ninety-nine', f'{w(u99)} minus {w(u9)} is {w(ans)}')

# Traps
assert CH[0] == 19 - 2 and CH[1] == len(m5) and CH[2] == sum(n % 5 == 0 for n in range(1, 100)) and CH[4] == u99
says('traps', *(f"choice {'abcde'[i]}, {w(CH[i])}" for i in (0, 1, 2, 4)), li(m25))

# Variant: sevens
s7 = [n for n in two if n % 7 == 0]; s49 = [n for n in two if n % 49 == 0]; v = val(prod(two), 7)
assert v == len(s7) + len(s49) == 15 and (s7[0], s7[-1], len(s7)) == (14, 98, 13) and 98 == 7 * 14 and 7 ** 3 == 343 > 99
says('variant-answer', f'plus one, is {w(len(s7))} multiples', ' and '.join(map(w, s49)) + f'. {w(len(s49))} extra', w(343), f'{w(len(s7))} plus {w(len(s49))} is', w(v) + ' sevens')
for s in ('intro', 'asked', 'sol1'): assert w(ans) not in S[s]
assert w(v) not in S['variant']
print('answer 21 (D), variant 15: all checks pass')
