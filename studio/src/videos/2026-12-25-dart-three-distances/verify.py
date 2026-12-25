"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math, random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

def tri(d):            # strict triangle inequality
    return 2 * max(d) < sum(d)
def twice(d):          # variant: one distance > twice the other two together
    m = max(d); return m > 2 * (sum(d) - m)

# 1. Exact: cut the height-12 triangle into n^2 equal cells. All borders (d=6, d=8) are grid lines, so centroids decide cells.
def cells(n):
    u = F(12, n)
    for i in range(n):
        for j in range(n - i):
            k = n - 1 - i - j
            yield tuple(u * (x + F(1, 3)) for x in (i, j, k))              # upright cell
            if k >= 1:
                yield tuple(u * (x + F(2, 3)) for x in (i, j, k - 1))      # upside-down cell
for n in (12, 24, 36):
    c = list(cells(n))
    assert len(c) == n * n and all(sum(d) == 12 for d in c)
    share = lambda f: F(sum(map(f, c)), n * n)
    assert share(tri) == F(1, 4)
    assert share(twice) == F(1, 3)
    assert share(lambda d: d[0] < 6) == F(3, 4)                            # trap A
    for i in range(3):
        assert share(lambda d: d[i] > 6) == F(1, 4) and share(lambda d: d[i] > 8) == F(1, 9)
    for d in c:
        assert tri(d) == all(x < 6 for x in d) and twice(d) == any(x > 8 for x in d)
        assert sum(x > 8 for x in d) <= 1 and sum(x > 6 for x in d) <= 1

# 2. Independent: real perpendicular distances of random points (no height formula used).
random.seed(522)
A, B, C = (0, math.sqrt(3) / 2), (-.5, 0), (.5, 0)
def dist(p, a, b):
    return abs((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])) / math.dist(a, b)
N = 200_000; w = v = one = 0; order = {}
for _ in range(N):
    r, s = random.random(), random.random()
    if r + s > 1: r, s = 1 - r, 1 - s
    p = tuple(A[i] + r*(B[i]-A[i]) + s*(C[i]-A[i]) for i in (0, 1))
    d = dist(p, B, C), dist(p, A, B), dist(p, C, A)
    assert abs(sum(d) - A[1]) < 1e-12
    w += tri(d); v += twice(d)
    o = tuple(sorted(range(3), key=lambda i: d[i])); order.setdefault(o, [0, 0])[tri(d)] += 1
assert abs(w/N - 1/4) < .005 and abs(v/N - 1/3) < .005
assert len(order) == 6 and all(l and k and abs((l+k)/N - 1/6) < .005 for l, k in order.values())  # trap B

# 3. Figure (screen px, y down): distances listed as (bottom, left side, right side).
U = 50; H = 12 * U; HALF = H / math.sqrt(3); CX, Y0 = 620, 780
TA, TB, TC = (CX, Y0 - H), (CX - HALF, Y0), (CX + HALF, Y0)
def at(b, l, r):
    assert abs(b + l + r - 12) < 1e-9
    return (CX + (l - r) / 12 * HALF, Y0 - U * b)
def feet(p, d):
    c, s = math.cos(math.pi/6) * U, .5 * U
    return (p[0], Y0), (p[0] - c*d[1], p[1] - s*d[1]), (p[0] + c*d[2], p[1] - s*d[2])
print('A B C', [tuple(round(x, 1) for x in q) for q in (TA, TB, TC)])
for name, d in dict(winner=(3,4,5), loser=(2,3,7), centre=(4,4,4), mirror_top=(9,1,2), mirror_right=(1,8,3),
                    near_corner=(11.4,.3,.3), border=(6,2,4), variant_edge=(8,1.5,2.5), thumb=(4.5,2.7,4.8)).items():
    p = at(*d)
    for got, want in zip((dist(p, TB, TC), dist(p, TA, TB), dist(p, TC, TA)), d): assert abs(got/U - want) < 1e-9
    for f, (a, b) in zip(feet(p, d), ((TB, TC), (TA, TB), (TC, TA))):       # each foot is on its side
        assert abs(math.dist(f, a) + math.dist(f, b) - math.dist(a, b)) < 1e-6
    print(name, d, 'P', tuple(round(x, 1) for x in p), 'feet b/l/r', [tuple(round(x, 1) for x in f) for f in feet(p, d)])
assert tri((3,4,5)) and tri((4,4,4)) and not any(map(tri, [(2,3,7), (9,1,2), (1,8,3), (6,2,4)]))
assert twice((9,1,2)) and not twice((8,1.5,2.5)) and not twice((2,3,7))

# 4. Fold: mirror images of the winner in the three midpoint lines; the top tip lands on the base midpoint.
mid = lambda a, b: ((a[0]+b[0])/2, (a[1]+b[1])/2)
MAB, MBC, MCA = mid(TA, TB), mid(TB, TC), mid(TC, TA)
def mirror(p, a, b):
    dx, dy = b[0]-a[0], b[1]-a[1]; t = ((p[0]-a[0])*dx + (p[1]-a[1])*dy) / (dx*dx + dy*dy)
    return (2*(a[0]+t*dx) - p[0], 2*(a[1]+t*dy) - p[1])
close = lambda p, q: math.dist(p, q) < 1e-6
for line, tip, onto, img in (((MAB, MCA), TA, MBC, (9,1,2)), ((MBC, MCA), TC, MAB, (1,8,3)), ((MAB, MBC), TB, MCA, (2,3,7))):
    assert close(mirror(tip, *line), onto) and close(mirror(at(3,4,5), *line), at(*img))
# variant cut lines (stick = 8) and their ends on the sides
for ends, want in (((at(8,0,4), at(8,4,0)), ((504.5,380),(735.5,380))), ((at(4,8,0), at(0,8,4)), ((850.9,580),(735.5,780))),
                   ((at(4,0,8), at(0,4,8)), ((389.1,580),(504.5,780)))):
    assert all(math.dist(p, q) < .1 for p, q in zip(ends, want))
print('midpoints AB BC CA', [tuple(round(x, 1) for x in q) for q in (MAB, MBC, MCA)])

# 5. Script and meta contract.
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60
print('lines', len(lines), 'longest', max(map(len, lines)))
mp = ROOT / 'videos' / HERE.name / 'meta.json'
m = json.loads(mp.read_text()); assert len(m['title']) <= 60, len(m['title'])
assert m['question_id'] == 'amc_practice_amc10_mixed_template:c1-522' and '\n0:00 The question\n' in m['description']
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())['questions'] if q['id'] == 'c1-522')
    assert q['correct_index'] == 2 and q['choices'][2] == r'\(\frac{1}{4}\)'
print('all checks passed')
