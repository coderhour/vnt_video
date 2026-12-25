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

# amc_practice_amc8_mock_test_template:c2-583: points of 1..6 x 1..6 visible from (0,0)
def clear(x, y):  # geometric test: no other grid point on the segment
    return not any(a*y == b*x for a in range(x+1) for b in range(y+1) if (a, b) not in ((0,0),(x,y)))
def grid(n): return list(product(range(1, n+1), repeat=2))
G = grid(6); S = [p for p in G if clear(*p)]; ans = len(S)
choices, ci = [18,21,23,25,36], 2
assert ans == 23 == choices[ci]
said('question', ', '.join(map(w, choices[:-1])) + ', or ' + w(choices[-1]))
for n in (6, 7): assert all(clear(x, y) == (gcd(x, y) == 1) for x, y in grid(n))
assert not clear(4,2) and clear(4,3) and 4*1 == 2*2
col = {x: [y for a, y in S if a == x] for x in range(1, 7)}
assert col[1] == [1,2,3,4,5,6] and col[4] == col[2] and col[5] == [1,2,3,4,6]
said('sol1-count', f'y must be odd: {w(col[2][0])}, {w(col[2][1])} or {w(col[2][2])}. {w(len(col[2]))} dots')
said('sol1-count', f'That leaves {", ".join(map(w, col[3][:-1]))} and {w(col[3][-1])}. {w(len(col[3]))} dots')
said('sol1-count', f'odd again. {w(len(col[4]))} dots'); said('sol1-count', f'only five is blocked. {w(len(col[5]))} dots')
said('sol1-count', f'Only {w(col[6][0])} and {w(col[6][1])} are left. {w(len(col[6]))} dots')
said('sol1-total', ' plus '.join(w(len(col[x])) for x in col)); said('sol1-total', w(ans) + ' dots')
# complement
m = lambda k: {p for p in G if p[0] % k == 0 == p[1] % k}
assert (len(m(2)), len(m(3)), len(m(5))) == (9,4,1) and m(2) & m(3) == {(6,6)} and m(5) == {(5,5)} and m(4) | m(6) <= m(2)
assert len(m(2)|m(3)) == 12 and len(m(2)|m(3)|m(5)) == 13 == 36-ans; said('sol2', w(13) + ' blocked dots')
# traps
assert len(G) == 36
d = m(2) | {(3,3),(5,5)}; assert 36 - len(d) == 25 and set(G) - set(S) - d == {(3,6),(6,3)}
assert sum((x+y) % 2 for x, y in G) == 18 and (3,5) in S
assert len({tuple(sorted(p)) for p in G}) == 21
for L, v in zip('EDAB', (36,25,18,21)): assert choices['ABCDE'.index(L)] == v; said('traps', f'Choice {L}, {w(v)}')
hidden(ans, ['intro','asked','try1','sol1-rule','sol1-count'])
# variant 7 x 7
T = [p for p in grid(7) if clear(*p)]; new = [p for p in T if p not in S]
assert len(T) == 35 and sum(x == 7 for x, _ in new) == 6 == sum(y == 7 for _, y in new) and not clear(7,7)
said('variant-answer', w(35) + ' dots'); hidden(35, ['variant','try2'])
assert [p for p in grid(7) if 7 in p and p not in T] == [(7,7)] and all(gcd(7, k) == 1 for k in range(1, 7))
said('variant-answer', 'Of the new dots, only seven, seven is blocked')
print('OK', ans, 'C; variant 35')
