"""2026-12-24-tunnel-in-27-cubes: recompute every number the script states, and check it is really spoken."""
import json, os
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == 'c2-607')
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
def solid(n, hole): return {(x, y, z) for x in range(n) for y in range(n) for z in range(n) if (x, y) not in hole}
def parts(n, hole):
    S = solid(n, hole); out = ins = 0
    for x, y, z in S:
        for a, b, d in D6:
            p = (x+a, y+b, z+d)
            if p in S: continue
            if all(0 <= q < n for q in p): ins += 1
            else: out += 1
    assert out + ins == sum(exposed(S, c) for c in S)
    return S, out, ins
S, out, ins = parts(3, {(1, 1)})
assert len(S) == 24 and (out, ins) == (52, 12)
said('sol1-outside', 6, 'times', 9, 'is', 54); said('sol1-outside', 54, 'minus', 2, 'is', out); said('sol1-tunnel', 4, 'walls times', 3, 'squares is', ins)
total = out + ins; answer(total, 'sol1-total')
# rings: front + back, then side squares of each ring
fb = sum((x, y, z+d) not in S for x, y, z in S for d in (1, -1)); assert fb == 16
ring = [sum((x+a, y+b, z) not in S for x, y, z in S if z == k for a, b in ((1,0),(-1,0),(0,1),(0,-1))) for k in range(3)]
assert ring == [12+4]*3 and 3*16 == 48 and 48 + fb == total
said('sol2', 3, 'rings times', ring[0], 'is', sum(ring))
assert set(CH) == {out, 54, 54+4*1, out+4*2, total} and (54+4, out+8) == (58, 60)
said('traps', 58, "is what you'd get"); said('traps', out, 'plus', 4*2)
S2, o2, i2 = parts(5, {(2, 1), (2, 2), (2, 3)})
assert (o2, i2) == (144, 40) and 150 - 6 == o2 and 2*(1+3)*5 == i2
said('variant-answer', o2, 'plus', i2); said('variant-answer', o2+i2, 'square units!'); assert o2 + i2 == 184
print('ok', total, o2 + i2)
