import json, os
from fractions import Fraction as F
from itertools import combinations, product
from math import gcd, comb
SCENES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']
NAR = {s['id']: ' '.join(s['lines']) for s in SCENES}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n//10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n//100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
def said(scene, text):
    """the narration of this scene contains this text, built from COMPUTED numbers"""
    assert text.lower() in NAR[scene].lower(), (scene, text)
def hidden(answer, scenes):
    for s in scenes: assert w(answer) not in NAR[s].lower().replace('-style', ''), (s, answer)

# amc_practice_amc8_counting_template:c1-552: triangles from 6 hexagon corners + center
from math import cos, sin, pi
def dots(n): return [(cos(2*pi*k/n), sin(2*pi*k/n)) for k in range(n)] + [(0.0, 0.0)]
def flat(P):
    return [t for t in combinations(range(len(P)), 3)
            if abs((P[t[1]][0]-P[t[0]][0])*(P[t[2]][1]-P[t[0]][1]) - (P[t[1]][1]-P[t[0]][1])*(P[t[2]][0]-P[t[0]][0])) < 1e-9]
P = dots(6); f = flat(P); allg = comb(7,3); ans = allg - len(f)
choices, ci = [20,29,32,34,35], 2
assert ans == 32 == choices[ci] and f == [(0,3,6),(1,4,6),(2,5,6)]
said('question', ', '.join(map(w, choices[:-1])) + ', or ' + w(choices[-1]))
assert 7*6*5 == 210 and 210//6 == 35 == allg; said('sol1-pick', w(210)); said('sol1-pick', w(35) + ' groups')
said('sol1-total', w(ans) + ' triangles')
no = [t for t in combinations(range(7), 3) if 6 not in t and t not in f]; yes = [t for t in combinations(range(7), 3) if 6 in t and t not in f]
assert 6*5*4 == 120 and len(no) == 20 and comb(6,2) == 15 and len(yes) == 12 and 20+12 == ans
said('sol2', f'{w(len(no))} plus {w(len(yes))} is {w(ans)} again')
assert (allg, allg-1, len(no), allg-6) == (35,34,20,29)
for L, v in zip('EDAB', (35,34,20,29)): assert choices['ABCDE'.index(L)] == v; said('traps', f'Choice {L}, {w(v)}')
hidden(ans, ['intro','asked','try1','sol1-pick','sol1-flat'])
O = dots(8); g = flat(O)
assert 9*8*7 == 504 and 504//6 == 84 == comb(9,3) and len(g) == 4 and all(8 in t and t[1]-t[0] == 4 for t in g)
said('variant-answer', w(80) + ' triangles'); assert 84-4 == 80; hidden(80, ['variant','try2'])
assert not [t for t in f if 6 not in t] and not [t for t in g if 8 not in t]  # no line holds three corners
print('OK', ans, 'C; variant 80')
