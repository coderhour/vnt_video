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

# amc_practice_amc8_geometry_template:c1-395: grid points strictly inside a hexagon
def side(P, i, q):
    a, b = P[i], P[(i+1) % len(P)]
    return (b[0]-a[0])*(q[1]-a[1]) - (b[1]-a[1])*(q[0]-a[0])
def scan(P):
    I, B = [], []
    for q in product(range(max(p[0] for p in P)+1), range(max(p[1] for p in P)+1)):
        s = [side(P, i, q) for i in range(len(P))]
        if all(v > 0 for v in s): I.append(q)
        elif all(v >= 0 for v in s): B.append(q)
    return I, B
def area(P): return F(sum(a[0]*b[1]-a[1]*b[0] for a, b in zip(P, P[1:]+P[:1])), 2)
def steps(P): return [gcd(a[0]-b[0], a[1]-b[1]) for a, b in zip(P, P[1:]+P[:1])]
def pt(p): return f'{w(p[0])}, {w(p[1])}'

P = [(4,0),(12,0),(16,6),(12,12),(4,12),(0,6)]
choices, ci = [121,132,133,144,145], 2
I, B = scan(P); A = area(P); ans = len(I)
assert ans == 133 == choices[ci]
for p in P: said('question', pt(p))
said('question', ', '.join(map(w, choices[:-1])) + ', or ' + w(choices[-1]))
assert (3,4) in I
# rows, with symmetry
assert {(16-x, y) for x, y in I} == set(I) == {(x, 12-y) for x, y in I}
left = lambda y: 4 - F(2*y, 3)
assert left(0) == 4 and left(6) == 0
rows = {y: sorted(x for x, yy in I if yy == y) for y in range(1, 12)}
assert all(rows[y] == [x for x in range(17) if left(y) < x < 16-left(y)] for y in range(1, 7))
assert left(1) == 3+F(1,3) and left(2) == 2+F(2,3) and left(3) == 2 and left(4) == 1+F(1,3) and left(5) == F(2,3)
assert (2,3) in B
said('sol1-rows', f'first dot inside is at {w(rows[1][0])}. Its mirror twin is at {w(rows[1][-1])}. From {w(rows[1][0])} to {w(rows[1][-1])}, that\'s {w(len(rows[1]))} dots')
said('sol1-rows', f'{w(rows[2][0])} to {w(rows[2][-1])}: {w(len(rows[2]))} dots')
said('sol1-rows', f'{w(rows[3][0])} to {w(rows[3][-1])} again: {w(len(rows[3]))} dots')
for y in (4, 5): said('sol1-rows', f'{w(rows[y][0])} to {w(rows[y][-1])}: {w(len(rows[y]))} dots')
said('sol1-rows', f'{w(rows[6][0])} to {w(rows[6][-1])} again: {w(len(rows[6]))} dots')
low = [len(rows[y]) for y in range(1, 6)]; assert low == [len(rows[12-y]) for y in range(1, 6)]
said('sol1-total', ' plus '.join(map(w, low)) + ' is ' + w(sum(low)))
said('sol1-total', f'Two times {w(sum(low))} is {w(2*sum(low))}')
assert 2*sum(low) + len(rows[6]) == ans; said('sol1-total', w(ans) + ' dots')
# Pick
assert 16*12 == 192 and F(4*6, 2) == 12 and 192 - 4*12 == A == 144
said('sol2-area', w(192)); said('sol2-area', w(A))
assert steps(P) == [8,2,2,8,2,2] and sum(steps(P)) == len(B) == 24; said('sol2-edge', w(len(B)) + ' edge dots')
assert A - F(len(B), 2) + 1 == ans; said('sol2-pick', f'{w(A)}, minus {w(len(B)//2)}, plus one. {w(ans)} again')
# traps
for letter, v, val in [('D',144,A), ('B',132,A-12), ('A',121,A-len(B)+1), ('E',145,A+1)]:
    assert v == val and choices['ABCDE'.index(letter)] == v; said('traps', f'Choice {letter}, {w(v)}')
hidden(ans, ['intro','asked','try1','sol1-setup','sol1-rows'])
# variant
V = [(3,0),(9,0),(12,4),(9,8),(3,8),(0,4)]
vI, vB = scan(V)
for p in V: said('variant', pt(p))
assert 12*8 == 96 and F(3*4, 2) == 6 and area(V) == 96-24 == 72
assert steps(V) == [6,1,1,6,1,1] and len(vB) == 16 and len(vI) == 72-8+1 == 65
said('variant-answer', w(65) + ' dots'); hidden(65, ['variant','try2'])
print('OK', ans, 'C; variant', len(vI))
