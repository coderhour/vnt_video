"""Checks for x^2 - 8*floor(x) + 7 = 0 (sum of squares 124) and the variant with + 8 (104)."""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def squares(c):
    """x^2 for every real solution of x^2 - 8 floor(x) + c = 0, by exact integers.

    x^2 = 8n - c with n = floor(x); x^2 >= 0 and c > 0 force n >= 1, so x = +sqrt(8n - c)."""
    return {n: 8 * n - c for n in range(-1000, 1001)
            if 8 * n - c >= 0 and n >= 1 and isqrt(8 * n - c) == n}


sol, var = squares(7), squares(8)
assert sol == {1: 1, 5: 33, 6: 41, 7: 49} and sum(sol.values()) == 124
assert var == {2: 8, 4: 24, 5: 32, 6: 40} and sum(var.values()) == 104


def count_by_steps(c):
    """Second method, no substitution: on each step [n, n+1), including negative n, look for a root of x^2 = 8n - c."""
    hits = 0
    for n in range(-50, 51):
        t = 8 * n - c
        if t < 0:
            continue
        r = t ** 0.5
        for x in {r, -r}:
            x = round(x) if abs(x - round(x)) < 1e-12 else x
            hits += n <= x < n + 1
    return hits


assert count_by_steps(7) == count_by_steps(8) == 4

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
    # variant, same rules: (n-3)^2 > 0
    assert (8 * n - 8 < (n + 1) ** 2) == ((n - 3) ** 2 > 0)

# variant table
assert [(8 * n - 8, n * n, (n + 1) ** 2) for n in range(1, 8)] == [
    (0, 1, 4), (8, 4, 9), (16, 9, 16), (24, 16, 25), (32, 25, 36), (40, 36, 49), (48, 49, 64)]

# hook: without the floor, exactly two solutions, 1 and 7
assert [x for x in range(-50, 51) if x * x - 8 * x + 7 == 0] == [1, 7] and 8 * 8 - 4 * 7 > 0
# traps
assert 1 + 49 == 50
assert 9 + 33 + 41 + 49 == 132
assert 1 + 25 + 41 + 49 == 116
assert 1 + 17 + 41 + 49 == 108 and 17 > 4 ** 2
assert 1 + 41 + 49 + 7 == 98
# picture: hits and near misses of y = x^2 with the stairs y = 8n - 7, in SolSum's pixels
px = lambda x, y: (round(160 + 110 * x), round(770 - 10.5 * y))
assert [px(v ** 0.5, v) for v in sol.values()] == [(270, 760), (792, 424), (864, 340), (930, 256)]
assert [px(3, 9), px(5, 25), px(8, 64)] == [(490, 676), (710, 508), (1040, 98)]

if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c3-016':
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(BANK.read_text()))
    assert [int(c.strip('\\()')) for c in q['choices']] == [98, 108, 116, 124, 132] and q['correct_index'] == 3

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '\n0:00 ' in meta['description']
print('ok', len(lines), 'lines')
