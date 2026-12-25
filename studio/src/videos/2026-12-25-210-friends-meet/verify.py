"""Checks every number in narration.json / brief.md for amc_practice_amc10_mixed_template:c4-071."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
T = lambda m: m * (m + 1) // 2
f = lambda x, n=20: sum(k * abs(x - k) for k in range(1, n + 1))

# Piecewise linear and convex with corners at 1..n, slope -T(n) / +T(n) outside: the minimum is at a corner.
def minimum(n):
    v = {k: f(k, n) for k in range(1, n + 1)}
    m = min(v.values())
    assert all(f(F(i, 12), n) >= m for i in range(-60, 12 * n + 60))
    return m, [k for k in v if v[k] == m]

assert minimum(20) == (840, [14, 15])
assert f(F(29, 2)) == 840 and f(F(167, 12)) > 840 and f(F(181, 12)) > 840

# Solution 1
assert T(20) == 210 == 10 * 21 and 210 // 2 == 105 == T(14)
assert f(1) - f(2) == 209 - 1 == 208
assert [T(m) for m in range(1, 15)] == [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91, 105]
assert all(f(m + 1) - f(m) == T(m) - (210 - T(m)) for m in range(1, 20))
assert T(15) == 120 and f(16) - f(15) == 120 - 90 == 30
left = [k * (14 - k) for k in range(1, 14)]
right = [k * (k - 14) for k in range(15, 21)]
assert left == [13, 24, 33, 40, 45, 48, 49, 48, 45, 40, 33, 24, 13] and sum(left) == 455
assert right == [15, 32, 51, 72, 95, 120] and sum(right) == 385 and 455 + 385 == 840

# Solution 2
people = [k for k in range(1, 21) for _ in range(k)]
L, R = people[:105], people[105:]
assert set(L) == set(range(1, 15)) and set(R) == set(range(15, 21)) and len(R) == 105
assert all(abs(14 - a) + abs(14 - b) == b - a for a in set(L) for b in set(R))
assert [k * k for k in range(15, 21)] == [225, 256, 289, 324, 361, 400]
assert sum(R) == 1855 and sum(L) == 1015 == 14 * 15 * 29 // 6 and 1855 - 1015 == 840
assert 17 - 3 == 14

# Choices: every wrong one is the total at a named wrong spot
choices = dict(A=840, B=868, C=1000, D=1050, E=1100)
assert choices == dict(A=f(14), B=f(13), C=f(11), D=f(F(21, 2)), E=f(10))
assert T(11) == 66 and T(13) == 91 and 210 - 91 == 119 and 119 - 91 == 28 == f(13) - f(14)

# Variant
assert minimum(10) == (112, [7]) and T(10) == 55
assert (T(6), 55 - T(6), T(7), 55 - T(7)) == (21, 34, 28, 27)
assert [k * (7 - k) for k in range(1, 7)] == [6, 10, 12, 12, 10, 6]
assert [k * (k - 7) for k in range(8, 11)] == [8, 18, 30]
assert 6 + 10 + 12 + 12 + 10 + 6 == 56 == 8 + 18 + 30

# Recap rule: the first house where the count reaches at least half is a minimum, for any street length
for n in range(1, 60):
    s = next(m for m in range(1, n + 1) if 2 * T(m) >= T(n))
    assert f(s, n) == min(f(k, n) for k in range(1, n + 1))

# Packaging
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '840' not in meta['title'] + meta['description']
print('ok', len(lines), 'lines; longest', max(map(len, lines)))
