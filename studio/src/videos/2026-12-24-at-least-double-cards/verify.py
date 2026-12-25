"""Verify amc_practice_amc8_counting_template:c1-986: P(larger >= 2 x smaller), two of ten cards"""
import json, os, subprocess
from collections import Counter
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import prod
R = '/home/brad/code/vnt_video/'
q = json.loads(subprocess.check_output(['python3', R + '.claude/skills/math-explainer/scripts/pick_question.py', '--show', 'amc_practice_amc8_counting_template:c1-986']))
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
def pairs(n, ok): return [p for p in combinations(range(1, n + 1), 2) if ok(*p)]
allp = pairs(10, lambda a, b: True); good = pairs(10, lambda a, b: b >= 2 * a); ans = F(len(good), len(allp))
assert ans == CH[q['correct_index']] == F(5, 9) and q['correct_index'] == 3
ordered = [p for p in permutations(range(1, 11), 2)]
assert F(sum(max(p) >= 2 * min(p) for p in ordered), len(ordered)) == ans
for f in CH: says('question', fr(f))
assert 8 >= 2 * 3 and not 9 >= 2 * 6

# Solution 1
says('sol1-total', f'ten times nine is {w(len(ordered))}', f'half of {w(len(ordered))}: {w(len(allp))} pairs')
by = {a: [b for x, b in good if x == a] for a in range(1, 11)}
for a in (1, 2, 3):
    assert by[a] == list(range(2 * a, 11))
    says('sol1-list', f'the larger is at least {w(2 * a)}. from {w(2 * a)} to ten, that\'s {w(len(by[a]))} cards')
says('sol1-list', f"four allows {li(by[4], 'or')}: {w(len(by[4]))} cards", f'five allows only the {w(by[5][0])}: {w(len(by[5]))} card', 'six would need at least twelve')
assert len(by[5]) == 1 and not any(by[a] for a in range(6, 11))
says('sol1-add', ' plus '.join(w(len(by[a])) for a in range(1, 6)) + f' is {w(len(good))} good pairs', f'{w(len(good))} out of {w(len(allp))}. divide both by {w(len(good) // ans.numerator)}', fr(ans) + '. choice d')
# Solution 2
lg = {b: [a for a, x in good if x == b] for b in range(1, 11)}
assert [len(lg[b]) for b in range(1, 11)] == [0, 1, 1, 2, 2, 3, 3, 4, 4, 5] and lg[2] == lg[3] == [1] and lg[4] == lg[5] == [1, 2]
twos = sum(len(lg[b]) for b in range(2, 10))
says('sol2', f'make {w(twos)}. plus {w(len(lg[10]))} is {w(len(good))} again')

# Traps
strict = pairs(10, lambda a, b: b > 2 * a); exact = pairs(10, lambda a, b: b == 2 * a); triple = pairs(10, lambda a, b: b >= 3 * a)
assert F(len(strict), 45) == CH[1] and F(len(triple), 45) == CH[0]
says('traps', ', '.join(f'{w(a)} and {w(b)}' for a, b in exact), f'only {w(len(strict))} pairs would be left', f'is {w(len(triple))} pairs')
assert (CH[2] * 45).denominator == 2 and CH[4] * 45 == 30 > len(good)
says('traps', *(f"choice {'abcde'[i]}, {fr(CH[i])}" for i in (0, 1, 2, 4)))

# Variant: twelve cards
A12, G = pairs(12, lambda a, b: True), pairs(12, lambda a, b: b >= 2 * a); v = F(len(G), len(A12)); n = [sum(a == x for a, _ in G) for x in range(1, 13)]
assert v == F(6, 11) and n == [11, 9, 7, 5, 3, 1] + [0] * 6
says('variant-answer', f'is {w(12 * 11)}. half of that is {w(len(A12))} pairs', f'to twelve: {w(n[0])} cards', f'to twelve: {w(n[1])}.', f'three gives {w(n[2])} cards, four gives {w(n[3])}, five gives {w(n[4])}, and six gives just {w(n[5])}', f'seven would need {w(2 * 7)}',
     ' plus '.join(map(w, n[:6])) + f' is {w(len(G))}', f'{w(len(G))} out of {w(len(A12))}. divide both by {w(len(G) // 6)}', fr(v))
for s in ('intro', 'asked', 'sol1-total', 'sol1-list'): assert fr(ans) not in S[s]
print('answer 5/9 (D), variant 6/11: all checks pass')
