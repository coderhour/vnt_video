"""Checks every number in narration.json / brief.md for amc_practice_amc10_mixed_template:c1-620."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def total(x, y, c):
    return abs(abs(x) - abs(y)) + abs(abs(x) + abs(y) - c)


def area(c, r, n=16, span=12):
    """Area by midpoints of 1/n cells. Exact when the edges are axis-parallel on the grid (asserted by same_as)."""
    mids = [F(2 * i + 1, 2 * n) for i in range(-span * n, span * n)]
    return F(sum(total(x, y, c) <= r for x in mids for y in mids), n * n)


def same_as(c, r, inside, n=8, span=12):
    pts = [F(i, n) for i in range(-span * n, span * n + 1)]
    return all((total(x, y, c) <= r) == inside(x, y) for x in pts for y in pts)


# Main question
assert area(6, 2) == 16
assert same_as(6, 2, lambda x, y: 2 <= abs(x) <= 4 and 2 <= abs(y) <= 4)
assert total(0, 0, 6) == 6 > 2 and total(3, 3, 6) == total(-3, -3, 6) == 0

# Solution 1: the total in each wedge of the top right quarter, and mirror symmetry
q = [F(i, 4) for i in range(0, 33)]
for x in q:
    for y in q:
        t = total(x, y, 6)
        assert t == total(-x, y, 6) == total(x, -y, 6) == total(-x, -y, 6)
        if x >= y and x + y >= 6: assert t == 2 * x - 6 and (t <= 2) == (x <= 4)   # right
        if y >= x and x + y >= 6: assert t == 2 * y - 6 and (t <= 2) == (y <= 4)   # top
        if y >= x and x + y <= 6: assert t == 6 - 2 * x and (t <= 2) == (x >= 2)   # left
        if x >= y and x + y <= 6: assert t == 6 - 2 * y and (t <= 2) == (y >= 2)   # bottom

# Solution 2: sizes add up to the bigger of |sum| and |difference|
for p in range(-40, 41):
    for s in range(-40, 41):
        assert abs(p) + abs(s) == max(abs(p + s), abs(p - s))
assert (abs(5 + 3), abs(5 - 3), abs(5 + -3), abs(5 - -3)) == (8, 2, 2, 8)
for a in q:
    for b in q:
        P, Q = a - b, a + b - 6
        assert P + Q == 2 * a - 6 and P - Q == 6 - 2 * b

# Choices and trap stories
q_ = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json').read_text())


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-620': return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for v in o if (r := find(v))), None)


bank = find(q_)
assert [c.strip('\\()') for c in bank['choices']] == ['2', '4', '8', '12', '16'] and bank['correct_index'] == 4
side = 4 - 2
assert (side, side**2, 2 * side**2, 3 * side**2, 4 * side**2) == (2, 4, 8, 12, 16)

# Variant: ||x|-|y|| + ||x|+|y|-2| <= 6; the copies merge, so 4 x (6 x 6) = 144 is wrong
assert area(2, 6) == 64
assert same_as(2, 6, lambda x, y: abs(x) <= 4 and abs(y) <= 4)

# Packaging
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '16' not in meta['title'] + meta['description'] and '0:00 The question' in meta['description']
print('ok', len(lines), 'lines; longest', max(map(len, lines)), '; title', len(meta['title']))
