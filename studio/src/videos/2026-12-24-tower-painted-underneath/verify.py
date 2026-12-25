"""2026-12-24-tower-painted-underneath: recompute every number the script states, and check it is really spoken."""
import json, os
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == 'c1-788')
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
def tower(sizes):
    m = sizes[0]
    return {(x, y, z) for z, s in enumerate(sizes) for x in range((m-s)//2, (m+s)//2) for y in range((m-s)//2, (m+s)//2)}
def bare(S): return [c for c in S if exposed(S, c) == 0]
def layers(S, n): b = bare(S); return [sum(c[2] == z for c in b) for z in range(n)]
S = tower([7,5,3,1]); ly = layers(S, 4)
assert ly == [0, 9, 1, 0] and sum(c[2] == 0 for c in S) == 49
said('s1-bottom', 'all', 49); said('s1-second', 3, 'times', 3, 'is', ly[1]); said('s1-top', ly[1], 'plus', ly[2])
total = sum(ly); answer(total, 's1-top')
# ring of the 5x5: exactly the 16 cubes with a side facing out
side = [c for c in S if c[2] == 1 and any((c[0]+a, c[1]+b, 1) not in S for a, b in ((1,0),(-1,0),(0,1),(0,-1)))]
assert len(side) == 16
# stacks seen from above
H = {}
for x, y, z in S: H[(x, y)] = H.get((x, y), 0) + 1
from collections import Counter
hc = Counter(H.values()); assert hc == {4: 1, 3: 8, 2: 16, 1: 24}
for (x, y), h in H.items():
    for z in range(h): assert (exposed(S, (x, y, z)) == 0) == (0 < z < h-1)   # bare = strictly between top and bottom
    for z in range(h-1): assert all((x+a, y+b, z) in S for a, b in ((1,0),(-1,0),(0,1),(0,-1)))  # roof => four neighbours
said('s2', 2, 'plus', hc[3], 'is', total)
# traps: 1 = under the top cube, 9 = second layer only, 8 = stacks of three only, 5 < 9
assert ly[2] == 1 and ly[1] == 9 and hc[3]*1 == 8 and 5 < ly[1] and set(CH) == {ly[2], 5, hc[3], ly[1], total}
dry = [c for c in S if exposed(S, c) - (c[2] == 0) == 0]; assert len(dry) == 35; said('traps', len(dry), ', you left the bottom dry')
# variant
V = tower([9,7,5,3]); lv = layers(V, 4)
assert lv == [0, 25, 9, 0]; said('variant-answer', lv[1], 'plus', lv[2]); said('variant-answer', sum(lv), 'cubes!'); assert sum(lv) == 34
print('ok', total, sum(lv))
