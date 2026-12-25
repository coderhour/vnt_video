"""Checks the answer, the variant, every trap and the spoken numbers of this video (exact fractions, random triangles)."""
import json, os, random
from fractions import Fraction as Fr
random.seed(7)
BANK = '/home/brad/code/vnt/priv/quiz_banks/'
N = {s['id']: s['lines'] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()


def words(n):
    n = Fr(n); assert n.denominator == 1, n
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + words(n % 100) if n % 100 else '')


def say(scene, i, *vals):
    """the computed values really are the words spoken in that line, as whole words"""
    t = ' ' + ''.join(c if c.isalpha() or c == '-' else ' ' for c in N[scene][i].lower()) + ' '
    t = ' '.join(t.split()).join('  ')
    for v in vals: assert f' {words(v)} ' in t, (scene, i, v, N[scene][i])


def bank(q):
    b, i = q.split(':')
    x = next(z for z in json.load(open(BANK + b + '.json'))['questions'] if z['id'] == i)
    return [int(c.strip('\\()')) for c in x['choices']], x['correct_index']


def area(*p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / Fr(2)


def at(p, q, t):
    return (p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))


def tri(total):
    """random triangle with exactly this area"""
    while True:
        P = [(Fr(random.randint(-30, 30)), Fr(random.randint(-30, 30))) for _ in range(3)]
        a = area(*P)
        if a: return [(x * total / a, y) for x, y in P]


def nearest(choices, v):
    return min(choices, key=lambda c: abs(c - v))



Q = 'amc_practice_amc8_geometry_template:c1-313'
ch, ci = bank(Q)


def parts(total, k, be):
    """[ABD] = k [DBC], BE = be * BD"""
    A, B, C = tri(total); D = at(A, C, Fr(k, k + 1)); E = at(B, D, be)
    r = dict(ABD=area(A, B, D), DBC=area(D, B, C), ABE=area(A, B, E), AED=area(A, E, D), CED=area(C, E, D), AEC=area(A, E, C))
    assert r['ABD'] == k * r['DBC'] and r['AEC'] == r['AED'] + r['CED'] and r['ABD'] + r['DBC'] == total
    return r


R = [parts(54, 2, Fr(1, 2)) for _ in range(200)]
assert all(r == R[0] for r in R); r = R[0]
assert r['AEC'] == ch[ci] == Fr(54, 2)
say('question', 3, 54); say('question', 5, *ch)
say('sol1', 1, 1, 2, 3); say('sol1', 2, 54, 3, r['DBC'], r['ABD'])
assert r['AED'] == r['ABD'] / 2 == r['ABE'] and r['CED'] == r['DBC'] / 2
say('sol1b', 2, r['ABD'], r['AED']); say('sol1b', 3, r['CED']); say('sol1b', 4, r['AED'], r['CED']); say('sol1b', 5, r['AEC'])
say('sol2', 2, 54, r['AEC'])
# the "double" clue is not needed: any k gives the same area
assert {parts(54, k, Fr(1, 2))['AEC'] for k in range(1, 9)} == {27}
# traps as spoken
story = [r['ABD'] / 2, Fr(2, 3) * (Fr(2, 3) * 54), None, r['ABD'], r['ABD'] + r['CED']]
assert all(s in (None, c) for s, c in zip(story, ch)) and story[ci] is None
say('traps', 0, story[0]); say('traps', 1, story[3]); say('traps', 2, story[4], r['ABD'], r['CED']); say('traps', 3, story[1]); say('traps', 4, 54, 36, story[1])
# variant: 84, three times, ED = 2 BE
V = [parts(84, 3, Fr(1, 3)) for _ in range(200)]
assert all(v == V[0] for v in V); v = V[0]; assert v['AEC'] == 56 == Fr(2, 3) * 84
say('variant', 0, 84); say('variant-answer', 2, 84); say('variant-answer', 3, v['AEC'])
say('variant-answer', 4, v['ABD'], v['DBC'], v['AED'], v['CED']); say('variant-answer', 5, v['AED'], v['CED'], v['AEC'])
# heights as spoken (top corner at height 1 over a flat base): how high the point on the slanted line is, main question and variant
for d, t, high in ((Fr(2, 3), Fr(1, 2), Fr(1, 2)), (Fr(3, 4), Fr(1, 3), Fr(2, 3))):
    for x in range(-5, 6): assert at((Fr(x), Fr(1)), (d, Fr(0)), t)[1] == high
# drawn figures. Before the pause E is drawn 56% down BD and D at 60% of AC: a ruler gives a wrong choice
A, B, C = (140, 760), (440, 150), (1040, 760)
D0 = at(A, C, Fr(60, 100)); E0 = at(B, D0, Fr(56, 100))
assert nearest(ch, 54 * area(A, E0, C) / area(A, B, C)) == 24 != ch[ci]
D1 = at(A, C, Fr(2, 3)); E1 = at(B, D1, Fr(1, 2)); D2 = at(A, C, Fr(3, 4)); E2 = at(B, D2, Fr(1, 3))
assert D1 == (740, 760) and E1 == (590, 455) and D2 == (815, 760)
print('D0', *map(float, D0), 'E0', *map(float, E0), 'E2', *map(float, E2))
print('OK')
