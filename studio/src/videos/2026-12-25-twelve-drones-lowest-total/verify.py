import re
"""Checks every number in narration.json / brief.md for amc_practice_amc10_algebra_template:c6-052."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
f = lambda x, n=12: sum(abs(k * x - 3) for k in range(1, n + 1))


def minimum(n):
    """Convex and piecewise linear, slopes -T and +T at the ends: the minimum is at a corner 3/k."""
    v = {k: f(F(3, k), n) for k in range(1, n + 1)}
    m = min(v.values())
    assert all(f(F(i, 840), n) >= m for i in range(-840, 4 * 840))
    return m, [k for k in v if v[k] == m]


assert minimum(12) == (14, [9])
assert f(F(1, 3) - F(1, 10**6)) > 14 < f(F(1, 3) + F(1, 10**6))

# Solution 1: speeds and heights
assert f(0) == 36 and sum(range(1, 13)) == 78
assert all(abs(k * F(-i, 50) - 3) > 3 for k in range(1, 13) for i in range(1, 200))
up = 0
table = []
for k in (12, 11, 10, 9):
    up += k
    table.append((up, 78 - up))
assert table == [(12, 66), (23, 55), (33, 45), (42, 36)]
assert 33 < F(78, 2) <= 42
h = [abs(F(k, 3) - 3) * 3 for k in range(1, 13)]
assert h == [8, 7, 6, 5, 4, 3, 2, 1, 0, 1, 2, 3] and sum(h[:8]) == 36 and sum(h[9:]) == 6 and F(42, 3) == 14
# graph corners in the brief
assert [round(float(f(F(3, k))), 2) for k in (12, 11, 10, 9, 8, 7, 6)] == [16.5, 15.27, 14.4, 14, 14.25, 15.43, 18]

# Solution 2: lower bound, as (constant, x-coefficient)
add = lambda *t: tuple(map(sum, zip(*t)))
low = add(*[(3, -k) for k in range(1, 9)])
high = add(*[(-3, k) for k in (10, 11, 12)])
assert low == (24, -36) and high == (-9, 33) and add(low, high) == (15, -3)
assert add(low, high, (-1, 3)) == (14, 0)
assert all(abs(9 * x - 3) == 3 * abs(3 * x - 1) >= 3 * x - 1 for x in (F(i, 60) for i in range(-300, 300)))

# Wrong choices
assert f(F(1, 2)) == 18 and [abs(k - 6) for k in range(1, 13)] == [5, 4, 3, 2, 1, 0, 1, 2, 3, 4, 5, 6]
assert sum(F(3, k) <= F(1, 2) for k in range(1, 13)) == 7  # drones 6..12 have landed
assert F(sum(h[:8]), 3) == 12 and sum(h) == 42 and F(42, 2) == 21
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json').read_text())
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c6-052':
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
q = find(bank)
assert q['choices'][q['correct_index']] == r'\(14\)' and q['correct_index'] == 1

# Variant: 8 drones
assert minimum(8) == (9, [6]) and sum(range(1, 9)) == 36 and 8 + 7 == 15 < 18 <= 8 + 7 + 6 == 21
g = [abs(F(k, 2) - 3) * 2 for k in range(1, 9)]
assert g == [5, 4, 3, 2, 1, 0, 1, 2] and sum(g[:5]) == 15 and sum(g[6:]) == 3 and F(18, 2) == 9
assert f(F(1, 3), 8) == 12  # reusing x = 1/3

# Recap rule for any number of drones
for n in range(1, 60):
    s, k = 0, n + 1
    while 2 * s < n * (n + 1) // 2:
        k -= 1
        s += k
    assert f(F(3, k), n) == min(f(F(3, j), n) for j in range(1, n + 1))

# Packaging
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 102, [l for l in lines if len(l) > 102]
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '14' not in meta['title'] + re.sub(r'(?m)^\d+:\d\d ', '', meta['description'])
print('ok', len(lines), 'lines; longest', max(map(len, lines)))
