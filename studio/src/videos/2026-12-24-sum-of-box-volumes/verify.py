"""Checks for amc_practice_amc10_mock_test_template:c2-103 (answer 39200, choice D) and the variant (1000)."""
import json, os
from itertools import combinations, product
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json'


def stretches(n):  # (first cube, last cube), 1-based
    return [(s, e) for s in range(1, n + 1) for e in range(s, n + 1)]


def lens(n):
    return [e - s + 1 for s, e in stretches(n)]


def boxes(a, b, c):  # every box, one by one
    for p in product(stretches(a), stretches(b), stretches(c)):
        yield p, (p[0][1]-p[0][0]+1) * (p[1][1]-p[1][0]+1) * (p[2][1]-p[2][0]+1)


vols = [v for _, v in boxes(4, 5, 6)]
total = sum(vols)
assert total == 39200
assert vols.count(1) == 120 and vols.count(120) == 1
# second brute force: count unit cubes inside each box, cube by cube (smaller block, no product formula)
def by_cells(a, b, c):
    return sum(1 for (x, y, z), _ in boxes(a, b, c)
               for i in range(1, a+1) for j in range(1, b+1) for k in range(1, c+1)
               if x[0] <= i <= x[1] and y[0] <= j <= y[1] and z[0] <= k <= z[1])
assert by_cells(4, 5, 6) == 39200

if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-103':
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
    q = find(json.load(open(BANK)))
    assert '39200' in q['choices'][q['correct_index']] and q['correct_index'] == 3

# solution 1: one direction at a time (length * places)
def rows(n):
    return [w * (n + 1 - w) for w in range(1, n + 1)]
assert rows(4) == [4, 6, 6, 4] and rows(5) == [5, 8, 9, 8, 5] and rows(6) == [6, 10, 12, 12, 10, 6]
assert [sum(rows(n)) for n in (4, 5, 6)] == [20, 35, 56] == [sum(lens(n)) for n in (4, 5, 6)]
assert 20 * 35 == 700 and 700 * 56 == 39200
# example box on screen: 2 (edge 4), 3 (edge 5), 2 (edge 6)
assert 2 * 3 * 2 == 12
# small picture: flat 2 by 3 grid <-> 4 by 10 rectangle cut into 3 x 6 pieces
assert sorted(lens(2)) == [1, 1, 2] and sorted(lens(3)) == [1, 1, 1, 2, 2, 3]
assert sum(lens(2)) == 4 and sum(lens(3)) == 10
assert sum(p * q for p in lens(2) for q in lens(3)) == 40 and len(lens(2)) * len(lens(3)) == 18

# solution 2: (first, marked, last) -> three different spots among n+2, one-to-one both ways
for n, c in ((4, 20), (5, 35), (6, 56)):
    marked = [(s, m, e) for s, e in stretches(n) for m in range(s, e + 1)]
    spots = [(s, m + 1, e + 2) for s, m, e in marked]
    assert sorted(spots) == list(combinations(range(1, n + 3), 3))
    assert len(marked) == comb(n + 2, 3) == (n + 2) * (n + 1) * n // 6 == c == sum(lens(n))

# wrong choices
assert [len(stretches(n)) for n in (4, 5, 6)] == [10, 15, 21] and 10 * 15 * 21 == 3150 == len(vols)      # A
short = lambda n: sum(w * (n - w) for w in range(1, n + 1))
assert [short(n) for n in (4, 5, 6)] == [10, 20, 35] and 10 * 20 * 35 == 7000                          # B
assert 1*3 + 2*2 + 3*1 == 10 and sum(v for _, v in boxes(3, 4, 5)) == 7000
assert 6 + 10 + 12 == 28 and 20 * 35 * 28 == 19600 == total // 2                                      # C
assert 40 * 35 * 56 == 78400 == 2 * total                                                             # E

# variant: 3 by 3 by 3 cube
assert rows(3) == [3, 4, 3] and sum(v for _, v in boxes(3, 3, 3)) == 1000 == by_cells(3, 3, 3)
assert comb(5, 3) == 10

# brief's isometric figure: F = front bottom corner (455, 800), s = 62 px
s, F = 62, (455, 800)
def P(six, five, up):
    return (F[0] + .866*s*(six - five), F[1] - .5*s*(six + five) - s*up)
pts = [P(x, y, z) for x in (0, 6) for y in (0, 5) for z in (0, 4)]
assert 180 < min(p[0] for p in pts) and max(p[0] for p in pts) < 780
assert 205 < min(p[1] for p in pts) and max(p[1] for p in pts) <= 800

nar = json.load(open(os.path.join(HERE, 'narration.json')))
lines = [l for sc in nar['scenes'] for l in sc['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, (len(lines), [l for l in lines if len(l) > 100])
print(f'all checks pass: answer 39200 (D), variant 1000, {len(lines)} lines')
