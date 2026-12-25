"""Verify amc_practice_amc8_mock_test_template:c2-712: two of 15 students with exactly 3 pets in all"""
import json, os, subprocess
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', 'amc_practice_amc8_mock_test_template:c2-712']))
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
import re
CH = [F(*map(int, re.findall(r'\d+', c))) for c in q['choices']]
# The data comes from the bank's own figure: one circle per student, column x = 40 + 36 * pets
dots = Counter((int(x) - 40) // 36 for x in re.findall(r'<circle cx="(\d+)"', q['figure']))
assert dots == {0: 4, 1: 6, 2: 3, 3: 2} and sum(dots.values()) == 15
pets = list(dots.elements()); n = len(pets)
allp = list(combinations(range(n), 2)); good = lambda t: [p for p in allp if pets[p[0]] + pets[p[1]] == t]
ans = F(len(good(3)), len(allp)); assert ans == CH[q['correct_index']] == F(26, 105) and q['correct_index'] == 3
for f in CH: says('question', fr(f))
says('asked', f'{w(dots[0])} students have no pets, {w(dots[1])} have one, {w(dots[2])} have two, and {w(dots[3])} have three')

# Solution 1
says('sol1-total', f'{w(n)} choices for one student, then {w(n - 1)} for the other: {w(n * (n - 1))}', f'half: {w(len(allp))} pairs')
kinds = Counter(tuple(sorted((pets[i], pets[j]))) for i, j in good(3)); assert kinds == {(0, 3): 8, (1, 2): 18}
says('sol1-good', 'zero and three, or one and two', f'four times two is {w(kinds[0, 3])} pairs', f'six students with one pet, times three students with two. that\'s {w(kinds[1, 2])} pairs',
     f'{w(kinds[0, 3])} plus {w(kinds[1, 2])}, out of {w(len(allp))}', fr(ans) + '. choice d')
# Solution 2: ordered picks
o = Counter((pets[i], pets[j]) for i, j in permutations(range(n), 2)); D = n * (n - 1)
assert o[0, 3] == o[3, 0] == 8 and o[1, 2] == o[2, 1] == 18
top = 2 * 8 + 2 * 18; assert F(top, D) == ans
says('sol2', f'four chances in {w(n)}', f'two chances in the {w(n - 1)} students left', f'eight over {w(D)}', f'eighteen over {w(D)}', f'eight, eight, eighteen and eighteen add to {w(top)}', f'{w(top)} over {w(D)}', fr(ans) + ' again')

# Traps
rep = F(sum(pets[i] + pets[j] == 3 for i, j in product(range(n), repeat=2)), n * n); assert rep == CH[2]
assert F(len(good(3)), D) == CH[0]
says('traps', fr(rep), f'{w(n)} times {w(n)}', f'{w(len(good(3)))} over {w(D)}')
dbl = [(a, b) for a in range(4) for b in range(a, 4)]; nod = list(combinations(range(4), 2)); two = lambda L: [p for p in L if sum(p) == 3]
assert F(len(two(dbl)), len(dbl)) == CH[1] and F(len(two(nod)), len(nod)) == CH[4] and len(two(dbl)) == len(two(nod)) == 2
says('traps', f'{w(len(dbl))} pairs, doubles included, and two of the ten', f'doubles: {w(len(nod))} pairs, and two work')
says('traps', *(f"choice {'abcde'[i]}, {fr(CH[i])}" for i in (0, 1, 2, 4)))

# Variant: exactly four pets
k4 = Counter(tuple(sorted((pets[i], pets[j]))) for i, j in good(4)); v = F(len(good(4)), len(allp)); assert k4 == {(1, 3): 12, (2, 2): 3} and v == F(1, 7)
says('variant-answer', f'six times two is {w(k4[1, 3])} pairs', f'leave one out each time: {w(k4[2, 2])} pairs', f'is {w(len(good(4)))}, out of {w(len(allp))}. divide both by fifteen', fr(v))
for s in ('intro', 'asked', 'sol1-total'): assert fr(ans) not in S[s]
print('answer 26/105 (D), variant 1/7: all checks pass')
