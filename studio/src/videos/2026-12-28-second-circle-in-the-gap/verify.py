"""Checks every number the narration and the brief state. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import isclose, sqrt
D = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(D + '/narration.json'))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'))['questions'] if q['id'] == 'c1-527')
CH = [F(*map(int, re.search(r'frac\{(\d+)\}\{(\d+)\}', c).groups())) for c in Q['choices']]
assert CH == [F(144, 169), F(144, 121), F(36, 25), F(12, 7), F(144, 49)]

def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p) + r'(?![\w-])', S[scene]), (scene, p)

def gap(A, B):
    """Radius of the circle between touching circles A and B on a line, from distances only (bisection, no flip rule)."""
    flat = lambda p, q: sqrt((p + q) ** 2 - (p - q) ** 2)
    lo, hi = 1e-12, min(A, B)
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if flat(A, m) + flat(B, m) < flat(A, B) else (lo, m)
    assert lo < min(A, B)
    return lo
eq = lambda x, y: isclose(float(x), float(y), rel_tol=1e-9)

r = gap(16, 9); t = gap(r, 9)
assert eq(r, F(144, 49)) and eq(t, F(144, 121))
assert [i for i, c in enumerate(CH) if eq(c, t)] == [Q['correct_index']] == [1]
has('question', 'radii sixteen and nine', 'one hundred forty-four over one hundred sixty-nine, one hundred forty-four over one hundred twenty-one, '
    'thirty-six over twenty-five, twelve over seven, or one hundred forty-four over forty-nine')

# solution 1, first gap
assert 16 + 9 == 25 and 16 - 9 == 7 and 25**2 == 625 and 7**2 == 49 and 625 - 49 == 576 == 24**2
has('sol1-big', 'twenty-five apart', 'difference is seven', 'six hundred twenty-five minus forty-nine, five hundred seventy-six', 'twenty-four apart')
for x in (F(1, 3), F(2), F(144, 49)):
    assert (16 + x)**2 - (16 - x)**2 == 32*x + 32*x == 64*x and (9 + x)**2 - (9 - x)**2 == 36*x
    for y in (F(1, 5), F(3)): assert (x + y)**2 - (x - y)**2 == 4*x*y
assert 8**2 == 64 and 6**2 == 36 and 8 + 6 == 14
rr = F(24, 14); assert rr == F(12, 7) and rr**2 == F(144, 49)
has('sol1-left', 'thirty-two r plus thirty-two r leaves sixty-four r', 'eight times root r')
has('sol1-right', 'thirty-six r', 'six times root r')
has('sol1-r', 'fourteen root r equals twenty-four', 'twenty-four over fourteen', 'twelve over seven')
# solution 1, second gap
assert 6 * rr == F(72, 7) and 2 * rr == F(24, 7) and 6 * 7 == 42 and 42 + 24 == 66
rt = F(72, 66); assert rt == F(12, 11) and 6*rt + F(24, 7)*rt == F(72, 7) and rt**2 == F(144, 121)
has('sol1-second', 'seventy-two over seven', 'twenty-four over seven')
has('sol1-solve', 'forty-two root t plus twenty-four root t equals seventy-two', 'sixty-six root t', 'twelve over eleven',
    'one hundred forty-four over one hundred twenty-one', 'choice b')
# solution 2
assert 24 == 2*4*3 and 8 == 2*4 and 6 == 2*3 and F(8, 24) == F(1, 3) and F(6, 24) == F(1, 4)
assert F(1, 3) + F(1, 4) == F(7, 12) == 1/rr and F(7, 12) + F(1, 3) == F(11, 12) == 1/rt
for A, B in [(1, 4), (2, 7), (16, 9), (36, 9), (3, 3)]: assert eq(1/sqrt(gap(A, B)), 1/sqrt(A) + 1/sqrt(B))
has('sol2', 'one third plus one fourth', 'seven twelfths plus one third is eleven twelfths')
# traps
assert CH[4] == rr**2 and CH[3] == rr
c = gap(16, r); a = gap(16, c)
assert eq(c, CH[2]) and eq(a, CH[0])
assert F(7, 12) + F(1, 4) == F(5, 6) and (1/F(5, 6))**2 == CH[2] and F(5, 6) + F(1, 4) == F(13, 12) and (1/F(13, 12))**2 == CH[0]
has('traps', 'choice a', 'choice c', 'choice d', 'choice e', 'five sixths', 'thirteen over twelve')
# variant
v1 = gap(36, 9); v2 = gap(36, v1)
assert eq(v1, 4) and eq(v2, F(9, 4)) and F(9, 4) not in CH
assert F(1, 6) + F(1, 3) == F(1, 2) and F(1, 2) + F(1, 6) == F(2, 3) and F(3, 2)**2 == F(9, 4)
has('variant', 'radii thirty-six and nine'); has('variant-answer', 'one half', 'two thirds', 'three over two', 'nine over four')

# brief figures: [x, y, radius] on the line y = 800, neighbours tangent
def fig(circles, pairs):
    for x, y, q in circles: assert abs(y + q - 800) < 0.11, (x, y, q)
    for i, j in pairs:
        (x, y, q), (X, Y, Z) = circles[i], circles[j]
        assert abs(sqrt((x - X)**2 + (y - Y)**2) - q - Z) < 0.2, (i, j)
P = [(0, 1), (0, 2), (1, 2), (2, 3), (1, 3)]            # big left, big right, first, second (beside the right one)
fig([(420, 540, 260), (934, 546, 254), (678.5, 735.8, 64.2), (764, 771.6, 28.4)], P)                      # A
fig([(330, 512, 288), (762, 638, 162), (576.9, 747.1, 52.9), (644.2, 778.6, 21.4)], P)                    # B
fig([(-293.7, 224, 576), (570.3, 476, 324), (200, 694.2, 105.8), (334.7, 757.2, 42.8)], P)                # C
W = [(0, 1), (0, 2), (1, 2), (2, 3), (0, 3)]            # variant: second circle beside the left one
fig([(500, 570, 230), (895.5, 630, 170), (712.7, 750.8, 49.2), (645.4, 777, 23)], W)                      # D
fig([(400, 440, 360), (760, 710, 90), (640, 760, 40), (580, 777.5, 22.5)], W)                             # E
fig([(330, 512, 288), (576.9, 747.1, 52.9), (502.8, 774.1, 25.9), (462.9, 784.7, 15.3)], [(0, 1), (0, 2), (1, 2), (2, 3), (0, 3)])  # trap ghosts
# off-scale figures are no ruler
near = lambda x: min(CH, key=lambda k: abs(k - x))
assert near(28.4 * 16 / 260) != CH[1] and near(28.4 * 9 / 254) != CH[1]
assert abs(23 * 36 / 230 - 2.25) > 1 and abs(23 * 9 / 170 - 2.25) > 1

lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(N['captions']) <= set(lines)
print('OK', CH[1], F(9, 4), len(lines), 'lines')
