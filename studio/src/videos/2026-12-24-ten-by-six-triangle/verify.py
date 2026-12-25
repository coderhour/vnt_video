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

# amc_practice_amc8_mixed_template:c1-562: grid points strictly inside a right triangle
def inside(p, q): return [(x, y) for x in range(1, p) for y in range(1, q) if q*x + p*y < p*q]
def slant(p, q): return [(x, y) for x in range(1, p) for y in range(1, q) if q*x + p*y == p*q]
p, q = 10, 6
choices, ci = [18,20,22,27,30], 2
I = inside(p, q); ans = len(I)
assert ans == 22 == choices[ci]
said('question', ', '.join(map(w, choices[:-1])) + ', or ' + w(choices[-1]))
assert (3,4) in I
h = lambda x: 6 - F(3*x, 5)
def mixed(f):
    n, r = divmod(f, 1); k = r*5
    return w(n) + (f' and {w(k)} fifth' + ('s' if k > 1 else '') if k else '')
cols = [sum(1 for a, _ in I if a == x) for x in range(1, 10)]
for x in (1,2,3,4,6,7,8): said('sol1-count', mixed(h(x)))
assert h(5) == 3 and h(9) == F(3,5)
assert cols == [5,4,4,3,2,2,1,1,0]
C = lambda x: w(cols[x-1])
for t in (f'{C(1)} dots', f'so {C(2)} dots', f'{C(3)} dots again', f'three fifths. {C(4)} dots', f'only {C(5)} count', f'two fifths. {C(6)} dots', f'{C(7)} dot. Column', f'one fifth, {C(8)} dot', 'No dots fit'): said('sol1-count', t)
said('sol1-total', f'{" plus ".join(w(c) for c in cols[:4])}, plus {" plus ".join(w(c) for c in cols[4:8])}'); assert sum(cols[:8]) == ans
said('sol1-total', w(ans) + ' dots')
# rectangle
box = (p-1)*(q-1); assert box == 45 and slant(p, q) == [(5,3)] and gcd(p, q) == 2 and (box-1) == 44 and (box-1)//2 == ans
assert {(p-x, q-y) for x, y in I} == {(x, y) for x in range(1,p) for y in range(1,q) if q*x+p*y > p*q}  # the half turn swaps the halves
said('sol2', w(box) + ' dots'); said('sol2', 'answer is ' + w(ans))
# traps
assert p*q//2 == 30 and ans + cols[0] == 27 and F(box-(q-1), 2) == 20 and F(box-(p-1), 2) == 18
for L, v in zip('EDBA', (30,27,20,18)): assert choices['ABCDE'.index(L)] == v; said('traps', f'Choice {L}, {w(v)}')
hidden(ans, ['intro','asked','try1','sol1-slant','sol1-count'])
# variant
vp, vq = 8, 12
assert (vp-1)*(vq-1) == 77 and gcd(vp, vq) == 4 and slant(vp, vq) == [(2,9),(4,6),(6,3)] and len(inside(vp, vq)) == 74//2 == 37
said('variant-answer', '; '.join(f'{w(a)}, {w(b)}' for a, b in slant(vp, vq)[:2]) + '; and six, three')
said('variant-answer', w(37) + ' dots'); hidden(37, ['variant','try2'])
print('OK', ans, 'C; variant 37')
