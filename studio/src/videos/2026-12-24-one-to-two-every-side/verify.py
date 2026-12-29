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



Q = 'amc_practice_amc8_geometry_template:c1-303'
ch, ci = bank(Q)


def parts(total, t):
    A, B, C = tri(total); D, E, F = at(A, B, t), at(B, C, t), at(C, A, t)
    r = dict(ABF=area(A, B, F), ADC=area(A, D, C), cA=area(A, D, F), cB=area(B, E, D), cC=area(C, F, E), DEF=area(D, E, F))
    assert r['cA'] + r['cB'] + r['cC'] + r['DEF'] == total
    return r


R = [parts(45, Fr(1, 3)) for _ in range(200)]
assert all(r == R[0] for r in R); r = R[0]
assert r['DEF'] == ch[ci] and r['cA'] == r['cB'] == r['cC']
say('question', 1, 45); say('question', 5, *ch)
assert r['ABF'] == Fr(2, 3) * 45 and r['cA'] == r['ABF'] / 3
say('sol1', 4, 45, r['ABF']); say('sol1', 6, r['ABF'], r['cA'])
for sc in ('intro', 'asked', 'try1', 'sol1'): assert not any(words(r['DEF']) in l.lower() for l in N[sc]), 'answer spoken early'
assert not any(words(r['DEF']) in l.lower() for l in N['sol1b'][:4])
say('sol1b', 1, r['cB']); say('sol1b', 2, r['cC'])
say('sol1b', 3, 3 * r['cA'], 45); say('sol1b', 4, r['DEF'])
# solution 2: small triangles, on the lattice A=(0,0), AB direction (1,0), AC direction (0,1), side 3
up = [((i, j), (i + 1, j), (i, j + 1)) for i in range(3) for j in range(3) if i + j <= 2]
dn = [((i + 1, j), (i, j + 1), (i + 1, j + 1)) for i in range(3) for j in range(3) if i + j <= 1]
rows = [0, 0, 0]
for t in up + dn: rows[int(sum(sum(p) for p in t) / Fr(3))] += 1  # row = how many lines parallel to BC lie above it
assert rows == [1, 3, 5] and len({area(*t) for t in up + dn}) == 1
say('sol2', 1, sum(rows), *rows); small = Fr(45, 9); say('sol2', 2, 45, small)
box = [t for t in up + dn if all(p[0] <= 1 and p[1] <= 2 for p in t)]
assert len(box) == 4 and (1, 2)[0] + (1, 2)[1] == 3  # its far corner lies on BC, so the box stays inside
D, F, E = (1, 0), (0, 2), (2, 1)
unit = area((0, 0), (1, 0), (0, 1))
# every corner V has a box V, V+u, V+u+w, V+w of four small triangles, inside the big one, halved by its diagonal
for V, p, q in (((0, 0), D, F), ((3, 0), E, D), ((0, 3), F, E)):
    X = (p[0] + q[0] - V[0], p[1] + q[1] - V[1])
    assert min(X) >= 0 and sum(X) <= 3 and area(V, p, X, q) == 4 * unit and area(V, p, q) == 2 * unit
corners = [area((0, 0), D, F) / unit, area((3, 0), D, E) / unit, area((0, 3), F, E) / unit]
assert corners == [2, 2, 2] and area(D, E, F) / unit == 3
say('sol2', 3, 4); say('sol2', 4, 2); say('sol2', 5, 3, 6, 9); say('sol2', 6, 3, small, r['DEF'])
# traps as spoken
story = [Fr(1, 3) * r['ADC'], r['cA'], None, 2 * r['cA'], 45 - 2 * r['cA']]
assert all(s in (None, c) for s, c in zip(story, ch)) and story[ci] is None
say('traps', 0, story[1], story[3]); say('traps', 1, story[4]); say('traps', 2, story[0]); say('traps', 3, 45, r['ADC'], story[0])
# variant
V = [parts(80, Fr(1, 4)) for _ in range(200)]
assert all(v == V[0] for v in V); v = V[0]; assert v['DEF'] == 35
say('variant', 0, 80); say('variant-answer', 1, 80, v['ADC'], v['cA']); say('variant-answer', 2, 3 * v['cA'], 80); say('variant-answer', 3, v['DEF'])
# drawn figures. Before the pause the dots are drawn 26% along: a ruler gives a wrong choice
A, B, C = (410, 150), (140, 760), (1040, 760)
P0 = [at(A, B, Fr(26, 100)), at(B, C, Fr(26, 100)), at(C, A, Fr(26, 100))]
assert nearest(ch, 45 * area(*P0) / area(A, B, C)) == 20 != ch[ci]
P1 = [at(A, B, Fr(1, 3)), at(B, C, Fr(1, 3)), at(C, A, Fr(1, 3))]
P2 = [at(A, B, Fr(1, 4)), at(B, C, Fr(1, 4)), at(C, A, Fr(1, 4))]
assert P1[1] == (440, 760) and P1[0] == (320, Fr(1060, 3))
for n, P in (('before', P0), ('exact', P1), ('variant exact', P2)): print(n, [tuple(round(float(x), 1) for x in p) for p in P])
# the drawn figures, read from the scenes: ratios, areas of the drawn regions, and labels clear of the lines
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
for k, c in (('PA', A), ('PB', B), ('PC', C)): assert f'const {k}: Pt = [{c[0]}, {c[1]}];' in SRC
assert 'const T_EX = 1 / 3;' in SRC and 'const V_EX = 0.25;' in SRC
assert 'D: lerp(PA, PB, t), E: lerp(PB, PC, t), F: lerp(PC, PA, t)' in SRC and 'A: [PA, D, F], B: [PB, E, D], C: [PC, F, E]' in SRC
for name, t in (('Sol1b', 'T_EX'), ('Sol2', 'T_EX'), ('Traps', 'T_EX'), ('Recap', 'T_EX')):
    assert f'<Fig t={{{t}}}' in SRC.split(f'const {name}: SceneComponent')[1].split('SceneComponent')[0], name


def dist(p, a, b):
    ax, ay, bx, by = map(float, (*a, *b)); k = max(0, min(1, ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
    return ((p[0] - ax - k * (bx - ax)) ** 2 + (p[1] - ay - k * (by - ay)) ** 2) ** 0.5


whole = area(A, B, C)
for (D1, E1, F1), n, tot, cor, mid in ((P1, 2, 45, 10, 15), (P2, 3, 80, 15, 35)):
    for a, d, b in ((A, D1, B), (B, E1, C), (C, F1, A)): assert (b[0] - d[0], b[1] - d[1]) == (n * (d[0] - a[0]), n * (d[1] - a[1]))
    for T in ((A, D1, F1), (B, E1, D1), (C, F1, E1)): assert area(*T) * tot / whole == cor
    assert area(D1, E1, F1) * tot / whole == mid
D1, E1, F1 = P1
assert area(A, B, F1) * 45 / whole == 30
L = lambda i, j: (A[0] + (i * (B[0] - A[0]) + j * (C[0] - A[0])) / Fr(3), A[1] + (i * (B[1] - A[1]) + j * (C[1] - A[1])) / Fr(3))
assert (L(1, 0), L(2, 1), L(0, 2)) == (D1, E1, F1)
grid = [s for k in (1, 2) for s in ((L(k, 0), L(0, k)), (L(k, 0), L(k, 3 - k)), (L(0, k), L(3 - k, k)))]
for i, j in ((Fr(1, 3), Fr(1, 3)), (Fr(7, 3), Fr(1, 3)), (Fr(1, 3), Fr(7, 3))):  # the "2" of each corner
    assert min(dist([float(x) for x in L(i, j)], a, b) for a, b in grid + [(D1, E1), (E1, F1), (F1, D1), (A, B), (B, C), (C, A)]) > 40
for a, d, b in ((B, D1, E1), (C, F1, E1)): assert area(a, d, (d[0] + b[0] - a[0], d[1] + b[1] - a[1]), b) * 45 / whole == 20  # box = 4 fives
assert min(dist((500, 520), a, b) for a, b in ((D1, F1), (B, F1), (A, B))) > 60  # the "30" in ABF
print('OK')
