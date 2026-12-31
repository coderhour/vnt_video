"""verify.py for 2026-12-24-punch-folded-triangle (amc_practice_amc8_geometry_template:c1-975).
Everything is computed from a fold model; say() then checks that the narration speaks the computed numbers."""
import json, os, re
from fractions import Fraction as F

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) else bank
q = next(x for x in qs if x['id'] == 'c1-975')
choices = [int(re.sub(r'\D', '', c)) for c in q['choices']]
ANSWER = choices[q['correct_index']]
TEXT = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()

def w(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')

def say(pattern, *nums):
    """Some narration line contains the pattern with the COMPUTED numbers filled in as words."""
    s = pattern.format(*map(w, nums))
    assert any(s.lower() in t.lower() for t in TEXT), 'not spoken: ' + s

say('{}, {}, {}, {}, or {}?', *choices)

def reflect(p, a, b):
    """Mirror image of p in the line a-b (exact)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = F((p[0] - a[0]) * dx + (p[1] - a[1]) * dy, dx * dx + dy * dy)
    return (2 * (a[0] + t * dx) - p[0], 2 * (a[1] + t * dy) - p[1])

def unfold(points, creases):
    """Undo the folds, last one first: every hole gets its mirror copy. Returns the set after each step."""
    s = set(points); steps = [s]
    for a, b in reversed(creases):
        s = s | {reflect(p, a, b) for p in s}; steps.append(s)
    return steps

# sheet [0,8]^2; fold x=4 (right onto left), fold y=4 (top onto bottom), fold the small square [0,4]^2 along y=x or along x+y=4
H = [((4, 0), (4, 8)), ((0, 4), (8, 4))]
for diag, pts in ((((0, 0), (4, 4)), [(F(3), F(1)), (F(5, 2), F(3, 4)), (F(7, 2), F(1, 2))]),
                  (((4, 0), (0, 4)), [(F(1), F(1)), (F(1, 2), F(2)), (F(3, 2), F(1))])):   # either diagonal, any spot
    for p in pts:
        st = unfold([p], H + [diag])
        assert [len(s) for s in st] == [1, 2, 4, 8] and all(0 < x < 8 and 0 < y < 8 for x, y in st[-1])
        for qx in (0, 4):
            for qy in (0, 4):
                assert sum(qx < x < qx + 4 and qy < y < qy + 4 for x, y in st[-1]) == 2       # two holes in each quarter
n = len(st[-1]); assert n == ANSWER == 8 and q['correct_index'] == 3
# the open sheet folds back onto the one spot: layer count = number of sheet points over it
def fold_pt(p):
    x, y = p; x = min(x, 8 - x); y = min(y, 8 - y); return (max(x, y), min(x, y))
grid = [(F(i, 2), F(j, 2)) for i in range(17) for j in range(17)]
assert sum(fold_pt(p) == (3, 1) for p in grid) == 8
two = lambda p: (min(p[0], 8 - p[0]), min(p[1], 8 - p[1]))
L2 = sum(two(p) == (3, 1) for p in grid); assert L2 == 4
say('on the other: {} layers', 2); say('{} times {}, {} layers', 2, 2, L2); say('{} times {}. One hole', L2, 2); say('{} holes! Choice D', n)
say('mirror copy appears: {} holes', len(st[1])); say('Both holes get a copy: {} holes', len(st[2])); say('All {} get a copy: {} holes again', len(st[2]), n)
say('has {} holes, and four times {} is {}', 2, 2, n)
# traps
assert choices == [3, L2, 2 + 2 + 2, n, 2 ** 4]
say('Choice A, {}, counts the folds', len(H) + 1); say('Choice B, {}, leaves out', len(unfold([(F(3), F(1))], H)[-1])); say('Choice C, {}, is', 6); say('Choice E, {}, treats', n * 2)
say('{}, {}, {}, not {}, {}, {}', 2, 4, 8, 2, 4, 6)
# variant: fold along y=x (keep y<x: corners (0,0),(8,0),(8,8)), then along the triangle's own mirror line x+y=8
V = [((0, 0), (8, 8)), ((8, 0), (0, 8))]
for tri in ([(F(6), F(1)), (F(4), F(1)), (F(5), F(2))], [(F(2), F(1)), (F(4), F(2)), (F(5), F(1))]):
    assert all(0 < y < x and x + y < 8 for x, y in tri)
    vs = unfold(tri, V); assert [len(s) for s in vs] == [3, 6, 12] and all(0 < x < 8 and 0 < y < 8 for x, y in vs[-1])
vn = 12; assert len(vs[-1]) == vn and vn not in choices
say('doubles them: {} layers', len(vs[-1]) // 3); say('each punch makes {} holes', len(vs[-1]) // 3); say('{} holes!', vn)
# the hole positions the scenes draw
assert unfold([(3, 1)], H + [((0, 0), (4, 4))])[-1] == {(3, 1), (1, 3), (3, 7), (1, 5), (5, 1), (7, 3), (5, 7), (7, 5)}
drawn = unfold([(4, 1), (2, 1), (5, 2)], V)[-1]
assert len(drawn) == vn and not any(x == y or x + y == 8 for x, y in drawn)   # no hole sits on a crease
print('ALL OK')
