"""2026-12-24-box-84-outer-cubes: recompute every number the script states, and check it is really spoken."""
import json, os, re
BANK, QID = 'amc_practice_amc8_mock_test_template', 'c2-610'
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
def surf(a, b, n):
    return sum(x in (0, a-1) or y in (0, b-1) or z in (0, n-1) for x in range(a) for y in range(b) for z in range(n))
sol = [n for n in range(1, 85) if surf(3, 4, n) == 84]; assert sol == [8] == [CH[Q['correct_index']]] and Q['correct_index'] == 4
n = sol[0]; said('question', seq(CH, 'or ')); not_before(n, 'sol1-total', 3, ('question',))
ends = 2 * 12; mid = surf(3, 4, 9) - surf(3, 4, 8); inside = (3-2) * (4-2)
assert mid == 12 - inside == 10 and (84 - ends) // mid == 6 and (84 - ends) % mid == 0
said('sol1-ends', 12, 'plus', 12, 'is', ends); said('sol1-middle', 1, 'times', 2, 'is', inside, 'hidden cubes'); said('sol1-middle', 12, 'minus', inside, ', or', mid, 'surface cubes')
said('sol1-total', 84, 'minus the', ends, 'on the ends leaves', 84 - ends); said('sol1-total', (84 - ends) // mid, 'in the middle, plus the two ends')
for k in range(2, 60): assert surf(3, 4, k) == 12*k - (2*k - 4) == 10*k + 4
said('sol2', 12, 'n minus', 2, 'n is', 10, 'n.'); said('sol2', 'add', 4, 'back:', 10, 'n plus', 4); said('sol2', 10, 'n plus', 4, 'is', surf(3, 4, n))
said('sol2', 12*n, 'cubes in all, minus', 2*(n-2), 'hidden, is', surf(3, 4, n)); said('sol2', 10, 'n is', 84 - 4, ', and n is', n)
assert 12 * 7 == 84; said('traps', 'a box', 7, 'long hides', 84 - surf(3, 4, 7), 'cubes. So only', surf(3, 4, 7)); said('traps', surf(3, 4, 4), 'and', surf(3, 4, 5), 'surface cubes')
assert (84 - ends) // mid == CH[2]
v = [k for k in range(1, 139) if surf(4, 5, k) == 138]; assert v == [9]; not_before(9, 'variant-answer', 5)
m2 = 20 - 2*3; said('variant-answer', 20, 'minus', 2*3, 'is', m2); said('variant-answer', 138, 'minus', 40, 'is', 138 - 40, ". That's", 98 // m2, 'groups of', m2); assert 98 == m2 * 7 and 7 + 2 == v[0]
# figure before the pause: the n edge is drawn 5.3 units long with a break mark; read with either labelled edge it is nearest 5, not 8
assert min(CH, key=lambda c: abs(c - 5.3)) == 5
print('ok', n, v[0])
