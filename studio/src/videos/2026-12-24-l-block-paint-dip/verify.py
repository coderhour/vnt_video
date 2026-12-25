"""2026-12-24-l-block-paint-dip: recompute every number the script states, and check it is really spoken."""
import json, os
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == 'c1-783')
CH = [int(c.strip('\\()')) for c in Q['choices']]
N = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/narration.json'))
SC = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def w(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    if n < 1000: return W[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(scene, *parts):
    """the phrase built from computed numbers is in that scene"""
    p = ' '.join(w(x) if isinstance(x, int) else x for x in parts).replace(' ,', ',').replace(' .', '.').replace(' :', ':').lower()
    assert p in SC[scene].lower(), (scene, p)
def answer(n, scene):
    assert CH[Q['correct_index']] == n
    said(scene, n)
    before = ' '.join(SC[s['id']] for s in N['scenes'][:[s['id'] for s in N['scenes']].index(scene)] if s['id'] not in ('question',))
    assert ' ' + w(n) + ' ' not in before.lower().replace(',', ' ').replace('.', ' '), 'answer spoken early'
    said('question', *[x for c in CH[:-1] for x in (c, ',')], 'or', CH[-1])
D6 = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
def exposed(S, c): return sum((c[0]+a, c[1]+b, c[2]+d) not in S for a, b, d in D6)
def L(k): return {(0, y) for y in range(k)} | {(x, 0) for x in range(k)}
def solve(k, n):
    sq = L(k); S = {(x, y, z) for x, y in sq for z in range(n)}
    f = {c: exposed(S, c) for c in S}
    per = [sum(f[(x, y, z)] == 3 for x, y in sq) for z in range(n)]
    side = {(x, y): sum((x+a, y+b) not in sq for a, b in ((1,0),(-1,0),(0,1),(0,-1))) for x, y in sq}
    return S, f, per, side
S, f, per, side = solve(3, 4)
assert len(L(3)) == 5 and len(S) == 20
# the side map, square by square, as spoken: top, under it, corner, foot, last
assert [side[p] for p in ((0,2),(0,1),(0,0),(1,0),(2,0))] == [3, 2, 2, 2, 3]
def opens(x, y): return {n for n, (a, b) in dict(left=(-1,0), right=(1,0), top=(0,1), bottom=(0,-1)).items() if (x+a, y+b) not in L(3)}
assert opens(0,2) == {'left','top','right'} and opens(0,1) == {'left','right'} and opens(0,0) == {'left','bottom'}
assert opens(1,0) == {'top','bottom'} and opens(2,0) == {'top','right','bottom'}
assert per == [3, 2, 2, 3]
mid, ends = per[1] + per[2], per[0] + per[3]
said('sol1-middle', per[1], 'times', per[2], 'is', mid); said('sol1-ends', 'give', ends)
said('sol1-total', mid, 'from the middle, plus', ends)
total = sum(per); answer(total, 'sol1-total')
# rods: painted faces along each rod; exactly two cubes count in every rod
for p, s in side.items():
    rod = [f[(*p, z)] for z in range(4)]
    assert rod == ([4,3,3,4] if s == 3 else [3,2,2,3]) and rod.count(3) == 2
said('sol2', 5, 'rods times', 2, 'is', total)
tips = sum(s == 3 for s in side.values()); assert tips == 2
assert {mid: 'middle', ends: 'ends', tips*4: 'tips in all four', total: 'ok', 3*4: 'three in every slice'}.keys() == set(CH)
said('traps', tips*4, "is what you'd get if you counted the two tips in all four"); said('traps', 12, "is what you'd get if you counted", per[0], 'cubes in every slice. a middle slice has only', per[1])
said('traps', ends, "is what you'd get if you counted just the two end slices"); said('traps', mid, 'is only the middle slices')
# variant: L of 4 by 4 (7 squares), 6 long
S2, f2, per2, side2 = solve(4, 6)
assert len(side2) == 7 and sorted(side2.values()) == [2]*5 + [3]*2 and per2 == [5,2,2,2,2,5]
said('variant-answer', sum(per2[1:-1]), 'plus', per2[0]+per2[-1], 'makes'); said('variant-answer', sum(per2), 'cubes!')
assert sum(per2) == 18
assert all((f2[(x, y, z)] == 3) == ((s == 2) == (z in (0, 5))) for (x, y), s in side2.items() for z in range(6))   # ends: the other five; middle: the tips
said('variant-answer', 2, 'times', per2[0], 'is', per2[0]+per2[-1], 'cubes')
print('ok', total, sum(per2))
