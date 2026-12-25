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



Q = 'amc_practice_amc8_geometry_template:c1-309'
ch, ci = bank(Q)


def solve(bd, dc, diff, ae):
    """build the triangle from its lengths: the height is whatever makes the difference right, then measure"""
    b = bd + dc
    lo = area((0, 0), (bd, 0), (0, 1)) - area((bd, 0), (b, 0), (0, 1))  # difference for height 1
    h = Fr(diff) / lo
    out = []
    for _ in range(100):
        x = Fr(random.randint(-20, 40))
        A, B, C, D = (x, h), (Fr(0), Fr(0)), (Fr(b), Fr(0)), (Fr(bd), Fr(0))
        E = at(A, D, ae)
        assert area(A, B, D) - area(A, D, C) == diff
        out.append(dict(h=h, hE=E[1], ABC=area(A, B, C), ABD=area(A, B, D), ADC=area(A, D, C), BEC=area(B, E, C)))
    assert all(o == out[0] for o in out)
    return out[0]


r = solve(10, 7, 12, Fr(1, 2))
assert r['BEC'] == ch[ci]
say('question', 1, 10, 7); say('question', 2, 12); say('question', 4, *ch)
part = Fr(12, 10 - 7)
assert r['ABD'] == 10 * part and r['ADC'] == 7 * part and r['ABC'] == 17 * part
say('sol1', 3, 3, 12, part); say('sol1', 4, 10, 7, 17, part, r['ABC'])
say('sol1b', 2, r['ABC']); say('sol1b', 3, r['BEC'])
assert Fr(1, 2) * 3 * r['h'] == 12
assert r['hE'] == r['h'] / 2 and Fr(1, 2) * (10 - 7) * r['h'] == r['ABD'] - r['ADC'] == 12
say('sol1', 1, 10, 7); say('sol2', 1, 10, 7); say('sol2', 2, 3, 12); say('sol2', 3, 3 * r['h'], r['h']); say('sol2', 4, r['hE'], 17); say('sol2', 5, 17, r['hE'], r['BEC'])
# traps
assert r['ABC'] == ch[4] and r['ABD'] == ch[3]
say('traps', 0, r['ABC']); say('traps', 1, r['ABD'], 10, part)
d30, d24 = Fr(3, 17) * 60, Fr(3, 17) * 48
assert ch[1] * 2 == 60 and 10 < d30 < 11 and ch[0] * 2 == 48 and 8 < d24 < 9
say('traps', 2, ch[1], 60); say('traps', 3, 3, 17, 60, 11, 12); say('traps', 4, ch[0], 48, 9)
# variant
v = solve(9, 4, 40, Fr(3, 4))
assert v['BEC'] == 26 and v['ABC'] == 104 and v['ABD'] == 72 and v['ADC'] == 32
assert v['hE'] == v['h'] / 4
say('variant', 0, 9, 4, 40); say('variant-answer', 0, 5, 40, 8); say('variant-answer', 1, 13, 8, v['ABC']); say('variant-answer', 3, v['ABC']); say('variant-answer', 4, v['BEC'])
# drawn figures. Before the pause: neither an area ruler nor the labelled lengths used as a ruler point at the answer
A, B, C = (420, 200), (140, 760), (1040, 760)
D0 = (650, 760); E0 = at(A, D0, Fr(42, 100))
assert nearest(ch, 68 * area(B, E0, C) / area(A, B, C)) == 40 != ch[ci]
unit = Fr(D0[0] - B[0], 10)  # px per unit if BD = 10 is the ruler
assert nearest(ch, area(B, E0, C) / unit ** 2) != ch[ci]
unit = Fr(C[0] - D0[0], 7)
assert nearest(ch, area(B, E0, C) / unit ** 2) != ch[ci]
s = Fr(900, 17)  # exact figure after the pause: px per unit
A1 = (420, 760 - 8 * s); D1 = (140 + 10 * s, 760); E1 = at(A1, D1, Fr(1, 2))
assert area(B, E1, C) / s ** 2 == 34 and area(A1, B, C) / s ** 2 == 68
D2 = (140 + Fr(900, 13) * 9, 760); E2 = at(A, D2, Fr(3, 4))
print('E0', *map(float, E0), 'A1', *map(float, A1), 'D1', *map(float, D1), 'E1', *map(float, E1), 'D2', *map(float, D2), 'E2', *map(float, E2))
print('OK')
