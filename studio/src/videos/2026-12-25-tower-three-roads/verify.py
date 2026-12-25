"""Checks every number, figure coordinate and packaging rule for tower-three-roads."""
import json, math, re, sys
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def sq(f):
    """Exact square root of a rational."""
    r = F(math.isqrt(f.numerator), math.isqrt(f.denominator))
    assert r * r == f
    return r


d2 = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
dot = lambda o, p, q: (p[0] - o[0]) * (q[0] - o[0]) + (p[1] - o[1]) * (q[1] - o[1])


def line_dist(o, p, q):
    cross = (q[0] - p[0]) * (o[1] - p[1]) - (q[1] - p[1]) * (o[0] - p[0])
    return abs(cross) / sq(d2(p, q))


def check(A, B, C, O, D, foot, R, r, dists):
    """dists = distances from O to AB, BC, CA. Everything exact, from coordinates."""
    A, B, C, O, D, foot = [tuple(map(F, p)) for p in (A, B, C, O, D, foot)]
    assert d2(O, A) == d2(O, B) == d2(O, C) == d2(O, D) == R * R      # circumcenter, D on the circle
    assert mid(A, D) == O and dot(C, A, D) == 0                       # AD diameter, right angle at C
    for (p, q), want in zip(((A, B), (B, C), (C, A)), dists):
        assert line_dist(O, p, q) == want == sq(d2(O, mid(p, q)))     # shortest path lands on the midpoint
        assert want ** 2 + d2(p, q) / 4 == R * R
    # triangle A-foot-B spins 36.87 deg counterclockwise about A, x 5/4, onto A-C-D
    k = F(5, 4)
    turn = lambda p: (A[0] + k * (F(4, 5) * (p[0] - A[0]) - F(3, 5) * (p[1] - A[1])),
                      A[1] + k * (F(3, 5) * (p[0] - A[0]) + F(4, 5) * (p[1] - A[1])))
    assert turn(foot) == C and turn(B) == D
    sides = [sq(d2(*e)) for e in ((A, B), (B, C), (C, A))]
    a = sorted(sides)
    assert a[2] ** 2 < a[0] ** 2 + a[1] ** 2                          # acute, so O is inside
    area = (C[0] - B[0]) * A[1] / 2
    assert r == area / (sum(sides) / 2) and R + r == sum(dists)       # Carnot
    assert R == sides[0] * sides[1] * sides[2] / (4 * area)
    return sum(dists)


e = lambda n: F(n, 8)
ans = check((5, 12), (0, 0), (14, 0), (7, e(33)), (9, F(-15, 4)), (5, 0), e(65), 4, (e(39), e(33), e(25)))
CHOICES = [e(65), e(97), e(129), F(97, 4), e(195)]
assert ans == CHOICES[1]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(o):
        for v in (o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()):
            if isinstance(v, dict) and v.get('id') == 'c1-289':
                return v
            if (hit := find(v)):
                return hit
    b = find(json.loads(bank.read_text()))
    got = [F(*map(int, re.findall(r'\d+', c))) for c in b['choices']]
    assert got == CHOICES and b['correct_index'] == 1

# numbers spoken in solution 1
assert F(13, 2) == e(52) and F(14, 2) == e(56) and F(15, 2) == e(60)
assert 12 * F(5, 4) == 15 and 13 * F(5, 4) == F(65, 4)
assert (39, 52, 65) == (3 * 13, 4 * 13, 5 * 13) and (25, 60, 65) == (5 * 5, 12 * 5, 13 * 5)
assert 65 ** 2 - 56 ** 2 == 4225 - 3136 == 1089 == 33 ** 2 and 39 + 33 + 25 == 97
# solution 2
assert 14 * 12 / 2 == 84 == 4 * 21 and 15 ** 2 == 225 < 13 ** 2 + 14 ** 2 == 365 and e(65) + e(32) == ans
# traps: A = R, E = 3R, C = R + 2r, D = 2R + 2r
R, r = e(65), 4
assert [R, R + 2 * r, 2 * R + 2 * r, 3 * R] == [CHOICES[i] for i in (0, 2, 3, 4)]
# inscribed circle touches all sides (sol2 figure)
for p, q in (((5, 12), (0, 0)), ((0, 0), (14, 0)), ((14, 0), (5, 12))):
    assert line_dist((F(6), F(4)), tuple(map(F, p)), tuple(map(F, q))) == 4

# variant 10-10-12
q = lambda n: F(n, 4)
v = check((6, 8), (0, 0), (12, 0), (6, q(7)), (6, F(-9, 2)), (6, 0), q(25), 3, (q(15), q(7), q(15)))
assert v == q(37) and 15 ** 2 + 20 ** 2 == 25 ** 2 == 7 ** 2 + 24 ** 2

# narration + packaging
nar = json.loads((HERE / 'narration.json').read_text())
L = [l for s in nar['scenes'] for l in s['lines']]
assert len(L) <= 60 and set(nar['captions']) <= set(L)
assert [l for l in L if 'Vantee' in l] == ["Hi, I'm Vantee."]
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and re.search('CHAPTERS|0:00', meta['description'])
sys.path.insert(0, str(ROOT / '.claude/skills/math-explainer/scripts'))
import tts
for l in L:
    c = nar['captions'].get(l) or tts.caption(l, True)
    assert len(c) <= 105, (len(c), c)
    if '-v' in sys.argv:
        print(len(c), c)
print('all checks pass:', ans, 'variant', v, f'{len(L)} lines')
