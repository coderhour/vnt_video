"""2026-12-24-hole-through-middle-column: recompute every number the script states, and check it is really spoken."""
import json, os, re
BANK, QID = 'amc_practice_amc8_mixed_template', 'c1-892'
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/' + BANK + '.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == QID)
CH = [int(c.strip('\\()')) for c in Q['choices']]
N = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/narration.json'))
SC = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def w(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    if n < 1000: return W[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def say(*parts):
    p = ' '.join(w(x) if isinstance(x, int) else x for x in parts)
    for c in ',.:!?': p = p.replace(' ' + c, c)
    return p
def said(scene, *parts):
    """the phrase built from computed numbers is spoken in that scene"""
    p = say(*parts); assert p.lower() in SC[scene].lower(), (scene, p)
def seq(xs, last=''):  # "a, b, c" / "a, b, or c"
    return ', '.join([w(x) for x in xs[:-1]] + [last + w(xs[-1])])
def not_before(n, scene, line, skip=()):
    """n is not spoken before line `line` of `scene` (skip: the scene that reads the choices)"""
    for s in N['scenes']:
        for i, l in enumerate(s['lines']):
            if s['id'] == scene and i == line: assert w(n) in l.lower(), l; return
            # whole number only: 'five hundred' inside 'five hundred forty' or 'two thousand five hundred' doesn't count
            nums = [m.group().strip() for m in re.finditer(r'(?:\b(?:' + '|'.join(sorted({p for k in range(1, 100) for p in w(k).split('-')}, key=len, reverse=True)) + r'|hundred|thousand)\b[- ]?)+', l.lower())]
            assert s['id'] in skip or w(n) not in nums, ('early', s['id'], l)
D6 = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
def parts(n, hole):
    S = {(x, y, z) for x in range(n) for y in range(n) for z in range(n) if (x, y) not in hole}
    out = ins = 0
    for x, y, z in S:
        for a, b, d in D6:
            p = (x+a, y+b, z+d)
            if p in S: continue
            if all(0 <= q < n for q in p): ins += 1
            else: out += 1
    return S, out, ins
S, out, ins = parts(3, {(1, 1)}); plain = parts(3, set())[1]; total = out + ins; opens = plain - out
assert CH[Q['correct_index']] == total == 64 and Q['correct_index'] == 3
said('question', seq(CH, 'or ')); said('question', 'built from', 27, 'unit cubes'); assert 27 - len(S) == 3
said('sol1-outside', 6, 'times', 9, 'is', plain); said('sol1-outside', plain, 'minus', opens, 'is', out)
said('sol1-tunnel', 4, 'walls times', 3, 'squares is', ins); said('sol1-total', out, 'outside, plus', ins, 'inside')
not_before(total, 'sol1-total', 1, ('question',))
fb = sum((x, y, z+d) not in S for x, y, z in S for d in (1, -1))
def side(k, inner):
    return sum((x+a, y+b, z) not in S and (all(0 <= q < 3 for q in (x+a, y+b)) == inner) for x, y, z in S if z == k for a, b in ((1,0),(-1,0),(0,1),(0,-1)))
assert [(side(k, False), side(k, True)) for k in range(3)] == [(12, 4)] * 3 and fb == 2 * 8 and len(S) == 3 * 8
ring = 16; said('sol2', 3, 'rings times', ring, 'is', 3 * ring); said('sol2', 'the', fb, 'from front and back, that\'s', 3 * ring + fb, 'again'); assert 3 * ring + fb == total
# traps
both = plain + ins; twice = both - 2 * opens
assert set(CH) == {out, plain, twice, total, both}
said('traps', both, 'adds the tunnel walls'); said('traps', plain, 'plus', ins)
said('traps', twice, 'is what you\'d get'); said('traps', both, 'minus', 2 * opens); said('traps', both, 'minus', opens, 'is', total)
# variant
hole = {(x, y) for x in (1, 2, 3) for y in (1, 2, 3)}; _, o2, i2 = parts(5, hole); p2 = parts(5, set())[1]
said('variant-answer', 6, 'faces of', 25, 'make', p2); said('variant-answer', 'take away', p2 - o2, ':', o2)
said('variant-answer', 5, 'times', i2 // 5, ', or', i2, 'squares'); said('variant-answer', o2, 'plus', i2, 'is')
assert o2 + i2 == 192; not_before(o2 + i2, 'variant-answer', 5)
said('variant-answer', 'opens', 9, 'squares in front and', 9, 'in back'); said('variant-answer', 4, 'sides of', 3, 'make', i2 // 5); assert p2 - o2 == 2 * len(hole)
print('ok', total, o2 + i2)
