"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math, random, re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

# Areas are listed (PBC, PAB, PCA) = (bottom, left, right) and total 12.
tri = lambda d: 2 * max(d) < sum(d)                       # strict triangle inequality
thrice = lambda d: max(d) > 3 * (sum(d) - max(d))         # variant

# 1. Exact: n^2 equal cells. All borders (area 6, area 9) are grid lines, so centroids decide cells.
def cells(n):
    u = F(12, n)
    for i in range(n):
        for j in range(n - i):
            k = n - 1 - i - j
            yield tuple(u * (x + F(1, 3)) for x in (i, j, k))
            if k >= 1:
                yield tuple(u * (x + F(2, 3)) for x in (i, j, k - 1))
for n in (12, 24, 36):
    c = list(cells(n))
    assert len(c) == n * n and all(sum(d) == 12 for d in c)
    share = lambda f: F(sum(map(f, c)), n * n)
    assert share(tri) == F(1, 4)                                            # answer
    assert share(thrice) == 3 * F(1, 16) == F(3, 16)                        # variant
    assert share(lambda d: max(d) > 6) == F(3, 4)                           # trap E: losing
    for i in range(3):
        assert share(lambda d: d[i] < 6) == F(3, 4)                         # traps A, D: one limit alone
        assert share(lambda d: d[i] > 6) == F(1, 4) and share(lambda d: d[i] > 9) == F(1, 16)
    for d in c:
        assert tri(d) == all(x < 6 for x in d) and thrice(d) == any(x > 9 for x in d)
        assert sum(x > 9 for x in d) <= 1 and sum(x > 6 for x in d) <= 1
assert F(1, 2) ** 3 == F(1, 8)                                              # trap A
assert share(tri) / (1 - share(tri)) == F(1, 3)                             # trap C: 1 win to 3 losing

# 2. Independent: shoelace areas of random points in several different triangles (any shape, any size).
def area(p, q, r):
    return abs((q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])) / 2
TA, TB, TC = (480, 180), (240, 780), (1000, 780)          # the video's figure
random.seed(2003)
for A, B, C in ((TA, TB, TC), ((0, 0), (1, 0), (0, 1)), ((0, 1), (-30, 0), (7, 0))):
    N = 100_000; w = v = 0; T = area(A, B, C)
    for _ in range(N):
        r, s = random.random(), random.random()
        if r + s > 1: r, s = 1 - r, 1 - s
        p = tuple(A[i] + r*(B[i]-A[i]) + s*(C[i]-A[i]) for i in (0, 1))
        d = area(p, B, C), area(p, A, B), area(p, C, A)
        assert abs(sum(d) - T) < 1e-9 * max(T, 1)
        w += tri(d); v += thrice(d)
    assert abs(w/N - 1/4) < .006 and abs(v/N - 3/16) < .006

# 3. Figure (screen px, y down).
def at(b, l, r):
    assert abs(b + l + r - 12) < 1e-9
    return tuple((b*TA[i] + r*TB[i] + l*TC[i]) / 12 for i in (0, 1))
T = area(TA, TB, TC)
sides = sorted(math.dist(p, q) for p, q in ((TA, TB), (TB, TC), (TC, TA)))
assert sides[1] - sides[0] > 30 and sides[2] - sides[1] > 30               # scalene
assert sides[0]**2 + sides[1]**2 > 1.5 * sides[2]**2                       # clearly acute, nowhere near right
print('sides', [round(s) for s in sides])
fmt = lambda p: tuple(round(x, 1) for x in p)
cen = lambda *q: tuple(sum(x[i] for x in q) / 3 for i in (0, 1))
DOTS = dict(loser=(2,3,7), winner=(3,4,5), middle=(4,4,4), near_corner=(11.4,.3,.3), border=(6,2,4),
            partner_top=(9,2,1), partner_C=(3,8,1), partner_B=(3,2,7), variant=(10,1,1), thumb=(4.5,2.7,4.8))
for name, d in DOTS.items():
    p = at(*d)
    for got, want in zip((area(p, TB, TC), area(p, TA, TB), area(p, TC, TA)), d): assert abs(12*got/T - want) < 1e-9
    assert abs((TB[1] - p[1]) / 600 - d[0] / 12) < 1e-9                     # area of PBC follows the height of P
    print(name, d, 'P', fmt(p), 'centroids', fmt(cen(p, TB, TC)), fmt(cen(p, TA, TB)), fmt(cen(p, TC, TA)))
assert tri((3,4,5)) and tri((4,4,4)) and not any(tri(DOTS[k]) for k in ('loser','near_corner','border','partner_top','partner_C','partner_B'))
assert thrice((10,1,1)) and not thrice((9,2,1)) and not thrice((9,1.5,1.5))
assert at(4,4,4) == cen(TA, TB, TC)

# 4. Half turns: each corner spins about the middle of its cut line onto the middle triangle.
mid = lambda a, b: ((a[0]+b[0])/2, (a[1]+b[1])/2)
MAB, MBC, MCA = mid(TA, TB), mid(TB, TC), mid(TC, TA)
turn = lambda p, o: (2*o[0]-p[0], 2*o[1]-p[1])
close = lambda p, q: math.dist(p, q) < 1e-6
for (e, f), tip, onto, img in (((MAB, MCA), TA, MBC, 'partner_top'), ((MBC, MCA), TC, MAB, 'partner_C'), ((MAB, MBC), TB, MCA, 'partner_B')):
    o = mid(e, f)
    assert close(turn(tip, o), onto) and close(turn(e, o), f) and close(turn(at(3,4,5), o), at(*DOTS[img]))
    assert abs(area(tip, e, f) / T - 1/4) < 1e-9
    print('pivot', img, fmt(o))
print('midpoints AB BC CA', fmt(MAB), fmt(MBC), fmt(MCA))
for i, tip in enumerate((TA, TC, TB)):                                      # variant cuts at area 9
    ends = [at(*[9 if m == i else 3 if m == j else 0 for m in range(3)]) for j in range(3) if j != i]
    assert abs(area(tip, *ends) / T - 1/16) < 1e-9
    print('variant cut at', 'ACB'[i], [fmt(p) for p in ends])

# 5. Script and meta contract.
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58
caps = [re.sub(r'<[^>]+> ?', '', l) for l in lines]
print('lines', len(lines), 'longest', max(map(len, caps)))
assert max(map(len, caps)) <= 99
for w in ('distance', 'equilateral', 'mirror', 'fold', 'eight,', 'over six.', 'over nine', 'height, twelve', 'TWICE', 'choice C'):
    assert not any(w in l for l in lines), w                                # leftovers from the parent
assert any(l.endswith('one over four. The answer is choice B!') for l in lines)
assert any(l.endswith('The chance is three over sixteen!') for l in lines)
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60 and m['question_id'] == 'amc_practice_amc10_counting_template:c2-003'
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json')
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())['questions'] if q['id'] == 'c2-003')
    assert q['correct_index'] == 1 and q['choices'] == [rf'\(\frac{{{a}}}{{{b}}}\)' for a, b in ((1,8),(1,4),(1,3),(1,2),(3,4))]
print('all checks passed')
