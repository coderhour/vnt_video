"""Checks for: how many real x satisfy x^2 - 8*floor(x) + 7 = 0 (4) and the variant with + 9 (5)."""
import json
import re
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def solutions(c):
    """(n, x^2, sign of x) for every real solution of x^2 - 8 floor(x) + c = 0, in exact integers, negative x included."""
    out = []
    for n in range(-1000, 1001):
        t = 8 * n - c
        if t < 0:
            continue
        r = isqrt(t)
        if r == n:                                      # floor(+sqrt t)
            out.append((n, t, 1))
        if t > 0 and -(r if r * r == t else r + 1) == n:  # floor(-sqrt t)
            out.append((n, t, -1))
    return out


assert solutions(7) == [(1, 1, 1), (5, 33, 1), (6, 41, 1), (7, 49, 1)]       # answer: 4
assert solutions(9) == [(2, 7, 1), (3, 15, 1), (4, 23, 1), (5, 31, 1), (6, 39, 1)]  # variant: 5

# Solution 1 table: n, 8n-7, window [n^2, (n+1)^2)
table = [(n, 8 * n - 7, n * n, (n + 1) ** 2) for n in range(1, 9)]
assert table == [(1, 1, 1, 4), (2, 9, 4, 9), (3, 17, 9, 16), (4, 25, 16, 25),
                 (5, 33, 25, 36), (6, 41, 36, 49), (7, 49, 49, 64), (8, 57, 64, 81)]
assert [n for n, v, a, b in table if a <= v < b] == [1, 5, 6, 7]
assert 9 ** 2 - 8 ** 2 == 17 and all((n + 1) ** 2 - n ** 2 > 8 for n in range(4, 1000))

# Solution 2: the two factored rules
for n in range(-100, 101):
    assert (n * n <= 8 * n - 7) == ((n - 1) * (n - 7) <= 0) == (1 <= n <= 7)
    assert (8 * n - 7 < (n + 1) ** 2) == (n * n - 6 * n + 8 > 0) == ((n - 2) * (n - 4) > 0) == (n not in (2, 3, 4))

# variant table: 2 is the first n with 8n - 9 >= 0
assert 8 * 1 - 9 < 0 <= 8 * 2 - 9
assert [(8 * n - 9, n * n, (n + 1) ** 2) for n in range(2, 8)] == [
    (7, 4, 9), (15, 9, 16), (23, 16, 25), (31, 25, 36), (39, 36, 49), (47, 49, 64)]

# hook and first trap: without the floor, exactly two solutions, 1 and 7
assert [x for x in range(-50, 51) if x * x - 8 * x + 7 == 0] == [1, 7] and 8 * 8 - 4 * 7 > 0
# wrong choices
N = range(-100, 101)
rule1 = [n for n in N if n * n <= 8 * n - 7]
closed = [n for n in N if n * n <= 8 * n - 7 <= (n + 1) ** 2]
assert rule1 == [1, 2, 3, 4, 5, 6, 7]                                  # E 7: x >= n only
assert closed == [1, 2, 4, 5, 6, 7]                                    # D 6: open ends (9 and 25) counted
assert [8 * n - 7 for n in set(closed) - {1, 5, 6, 7}] == [9, 25]      # C 5: just one of those two let in
assert len([n for n, _, _ in solutions(7) if n >= 2]) == 3             # A 3: x = 1 missed
assert 1 - 8 + 7 == 0

# picture: hits and near misses of y = x^2 with the stairs y = 8n - 7, in sol1-count's pixels
px = lambda x, y: (round(160 + 110 * x), round(770 - 10.5 * y))
assert [px(v ** 0.5, v) for _, v, _ in solutions(7)] == [(270, 760), (792, 424), (864, 340), (930, 256)]
assert [px(3, 9), px(5, 25), px(8, 64)] == [(490, 676), (710, 508), (1040, 98)]

if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-008':
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(BANK.read_text()))
    assert 'x^2-8\\lfloor x\\rfloor+7=0' in q['prompt']
    assert [int(c.strip('\\()')) for c in q['choices']] == [3, 4, 5, 6, 7] and q['correct_index'] == 1

lines = [re.sub(r'<[^>]*> ?', '', l) for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58 and all(len(l) <= 100 for l in lines), (len(lines), [l for l in lines if len(l) > 100])
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60
print('ok', len(lines), 'lines')
