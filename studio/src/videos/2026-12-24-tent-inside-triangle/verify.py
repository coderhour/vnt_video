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



Q = 'amc_practice_amc8_geometry_template:c1-294'
ch, ci = bank(Q)


def parts(total, bd, ae):
    A, B, C = tri(total); D = at(B, C, bd); E = at(A, D, ae)
    r = dict(ABD=area(A, B, D), ADC=area(A, D, C), BED=area(B, E, D), CED=area(C, E, D), BEC=area(B, E, C))
    assert r['BEC'] == r['BED'] + r['CED'] and r['ABD'] + r['ADC'] == total
    return r


R = [parts(80, Fr(3, 4), Fr(1, 2)) for _ in range(200)]
assert all(r == R[0] for r in R); r = R[0]
assert r['BEC'] == ch[ci] == Fr(80, 2)
say('question', 1, 80); say('question', 5, *ch)
say('sol1b', 1, 80); say('sol1b', 2, r['BEC'])
say('sol2', 2, 3, 1, 4, 80, Fr(80, 4)); say('sol2', 3, r['ABD'], r['ADC'])
assert r['BED'] == r['ABD'] / 2 and r['CED'] == r['ADC'] / 2
say('sol2b', 1, r['ABD'], r['BED']); say('sol2b', 2, r['ADC'], r['CED']); say('sol2b', 3, r['BED'], r['CED'], r['BEC'])
# traps as spoken: 20 = ADC, 60 = ABD, 30 = BED, 45 = 3/4 of 3/4 of 80
story = [r['ADC'], r['BED'], None, Fr(3, 4) * (Fr(3, 4) * 80), r['ABD']]
assert all(s in (None, c) for s, c in zip(story, ch)) and story.count(None) == 1 and story[ci] is None
say('traps', 0, story[0], story[4]); say('traps', 1, story[1]); say('traps', 2, story[3]); say('traps', 3, 80, 60, story[3])
# variant: 108, 5:1, AE = 2 ED
V = {parts(108, Fr(5, 6), Fr(2, 3))['BEC'] for _ in range(200)}
assert V == {Fr(108, 3)} == {36}
say('variant', 0, 108, 5, 1); say('variant-answer', 2, 108); say('variant-answer', 3, 36)
# heights as spoken (top corner at height 1 over a flat base): how high the point on the slanted line is, main question and variant
for d, t, high in ((Fr(3, 4), Fr(1, 2), Fr(1, 2)), (Fr(5, 6), Fr(2, 3), Fr(1, 3))):
    for x in range(-5, 6): assert at((Fr(x), Fr(1)), (d, Fr(0)), t)[1] == high
# drawn figures (screen px). Before the pause: E drawn 44% down AD, D exact, so a ruler gives a wrong choice
A, B, C = (330, 150), (140, 760), (1040, 760)
D0 = at(B, C, Fr(3, 4)); E0 = at(A, D0, Fr(44, 100))
assert nearest(ch, 80 * area(B, E0, C) / area(A, B, C)) == 45 != ch[ci]
D1 = at(B, C, Fr(3, 4)); E1 = at(A, D1, Fr(1, 2))
assert D1 == (815, 760) and E1 == (Fr(1145, 2), 455)
D2 = at(B, C, Fr(5, 6)); E2 = at(A, D2, Fr(2, 3))
print('D0', *map(float, D0), 'E0', *map(float, E0), 'D2', *map(float, D2), 'E2', *map(float, E2))
print('OK')
