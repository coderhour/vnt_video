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



Q = 'amc_practice_amc8_mixed_template:c1-965'
ch, ci = bank(Q)


def meet(p, d, q, r):
    """the point p + s d on line qr"""
    e = (r[0] - q[0], r[1] - q[1]); w = (q[0] - p[0], q[1] - p[1])
    s = (w[0] * e[1] - w[1] * e[0]) / (d[0] * e[1] - d[1] * e[0])
    return (p[0] + s * d[0], p[1] + s * d[1])


def parts(total, t):
    """E and F come from the two parallel conditions, not from ratios"""
    A, B, C = tri(total); D = at(A, B, t)
    E = meet(D, (C[0] - B[0], C[1] - B[1]), A, C); F = meet(E, (B[0] - A[0], B[1] - A[1]), B, C)
    assert E == at(A, C, t) and F == at(B, C, t)
    r = dict(top=area(A, D, E), low=area(E, F, C), DEFB=area(D, E, F, B))
    assert r['top'] + r['low'] + r['DEFB'] == total
    return r


R = [parts(75, Fr(2, 5)) for _ in range(200)]
assert all(r == R[0] for r in R); r = R[0]
assert r['DEFB'] == ch[ci]
say('question', 4, 75); say('question', 5, *ch)
assert r['top'] == Fr(4, 25) * 75 and r['low'] == Fr(9, 25) * 75
say('sol1', 3, 4, 25); say('sol1', 4, 75, Fr(75, 25), r['top']); say('sol1b', 2, 9, 25, 3, r['low'])
say('sol1b', 3, r['top'], r['low'], r['top'] + r['low'], 75); say('sol1b', 4, r['DEFB'])
# solution 2: tiles on the lattice A=(0,0), AB direction (1,0), AC direction (0,1), side 5. Row = level i+j
n = 5
tiles = [((i, j), (i + 1, j), (i, j + 1)) for i in range(n) for j in range(n) if i + j < n]
tiles += [((i + 1, j), (i, j + 1), (i + 1, j + 1)) for i in range(n) for j in range(n) if i + j < n - 1]
row = lambda t: int(Fr(sum(sum(p) for p in t), 3))
rows = [sum(row(t) == k for t in tiles) for k in range(n)]
assert rows == [1, 3, 5, 7, 9]
say('sol2', 2, *rows, len(tiles)); say('sol2', 3, 75, Fr(75, len(tiles)))
# D=(2,0), E=(0,2), F=(3,2), B=(5,0): inside when 2 <= i+j <= 5 and 0 <= j <= 2
edges = {frozenset((t[a], t[b])) for t in tiles for a, b in ((0, 1), (1, 2), (0, 2))}  # both cuts run along tile edges
for cut in ([(2, 0), (1, 1), (0, 2)], [(0, 2), (1, 2), (2, 2), (3, 2)]): assert all(frozenset(e) in edges for e in zip(cut, cut[1:]))
ins = [t for t in tiles if all(p[1] <= 2 and p[0] + p[1] >= 2 for p in t)]
per = {k: sum(row(t) == k for t in ins) for k in {row(t) for t in ins}}
assert per == {2: 4, 3: 4, 4: 4} and len(ins) * area(*tiles[0]) == area((2, 0), (0, 2), (3, 2), (5, 0))
say('sol2', 6, len(per), 4, len(ins)); say('sol2', 7, len(ins), 3, r['DEFB'])
# traps as spoken
story = [r['top'], r['low'], Fr(2, 5) * 75, None, Fr(3, 5) * 75]
assert all(s in (None, c) for s, c in zip(story, ch)) and story[ci] is None
say('traps', 0, story[0], story[1]); say('traps', 1, story[2], 75, story[4])
# variant
V = [parts(112, Fr(1, 4)) for _ in range(200)]
assert all(v == V[0] for v in V); v = V[0]; assert v['DEFB'] == 42
say('variant', 0, 112); say('variant-answer', 1, 112, v['top']); say('variant-answer', 2, 9, 7, v['low']); say('variant-answer', 3, v['top'] + v['low'], 112); say('variant-answer', 4, v['DEFB'])
# drawn figures. Before the pause D is drawn 29% down AB (both cuts still truly parallel): a ruler gives a wrong choice
A, B, C = (440, 150), (140, 760), (1040, 760)
fig = lambda t: [at(A, B, t), at(A, C, t), at(B, C, t)]
P0 = fig(Fr(29, 100))
assert nearest(ch, 75 * area(P0[0], P0[1], P0[2], B) / area(A, B, C)) == 30 != ch[ci]
assert fig(Fr(2, 5)) == [(320, 394), (680, 394), (500, 760)]
for t in (Fr(29, 100), Fr(2, 5), Fr(1, 3), Fr(1, 4)): print(t, [tuple(round(float(x), 1) for x in p) for p in fig(t)])
print('OK')
