"""2026-12-24-grid-perimeter-ten: recompute every number the script states, and check it is really spoken."""
import json, os
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == 'c1-873')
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
def rects(W_, H_, P): return [(x0, y0, x1-x0, y1-y0) for x0 in range(W_+1) for x1 in range(x0+1, W_+1) for y0 in range(H_+1) for y1 in range(y0+1, H_+1) if 2*(x1-x0+y1-y0) == P]
from collections import Counter
R = rects(5, 4, 10); c = Counter((a, b) for *_, a, b in R)
assert c == {(1,4): 5, (2,3): 8, (3,2): 9, (4,1): 8}     # so exactly four sizes
for (a, b), n in c.items(): assert n == (5-a+1)*(4-b+1)
said('sol1-total', c[1,4], 'plus', c[2,3], 'plus', c[3,2], 'plus', c[4,1], 'makes')
total = len(R); answer(total, 'sol1-total')
g = Counter((y0, x0) for x0, y0, *_ in R)                # by top-left corner, y down
rows = [[g[y, x] for x in range(5)] for y in range(4)]
assert rows == [[4,4,3,2,1],[3,3,2,1,0],[2,2,1,0,0],[1,1,0,0,0]]
s = [sum(r) for r in rows]; assert s == [14,9,5,2]
said('sol2', s[0], 'plus', s[1], 'plus', s[2], 'plus', s[3], 'is', total)
standing = c[1,4] + c[2,3]; lying = (c[4,1], c[3,2])
assert standing == 13 and 2*standing == 26 and 5*4 == 20 and lying == (8, 9) and max(c.values()) < 10 and len(c) == 4
said('traps', 'the counts are', lying[0], 'and', lying[1], ', not', c[1,4], 'and', c[2,3])
said('traps', 5*4, "is what you'd get if you counted the little squares. but each has perimeter", 2*(1+1), ', not', 10)
assert set(CH) == {standing, 2*standing, 20, 40, total}
R2 = rects(6, 3, 8); c2 = Counter((a, b) for *_, a, b in R2)
assert c2 == {(1,3): 6, (2,2): 10, (3,1): 12} and len(R2) == 28
assert sorted(a for a, _ in c2) == [1, 2, 3]; said('variant-answer', 'the width can be one, two or three')
said('variant-answer', c2[1,3], 'plus', c2[2,2], 'plus', c2[3,1], 'makes'); said('variant-answer', len(R2), 'rectangles!')
print('ok', total, len(R2))
