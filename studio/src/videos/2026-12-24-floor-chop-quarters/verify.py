"""Checks for floor(x^2) = 4x - 3 (sum 8) and the variant floor(x^2) = 4x - 4 (sum 14)."""
import json
from fractions import Fraction as F
from math import floor
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')


def solve(b):
    # 4x is whole because floor(x^2) is whole; for |m| > 100, m^2/16 is far above 4x - b, so the range is complete
    return [F(m, 4) for m in range(-400, 401) if floor(F(m, 4) ** 2) == m - b]


sols = solve(3)
assert sols == [F(3, 4), 1, 3, F(13, 4)] and sum(sols) == 8
var = solve(4)
assert var == [F(m, 4) for m in range(5, 12)] and len(var) == 7 and sum(var) == 14


def by_intervals(b):
    # second method, no "quarters" idea: on each step x^2 in [k, k+1) the line needs x = (k+b)/4
    return sorted(x for k in range(1000) for x in [F(k + b, 4)] if k <= x * x < k + 1)


assert by_intervals(3) == sols and by_intervals(4) == var

# Solution 1 table: m, floor(m^2/16), m-3
table = [(m, floor(F(m * m, 16)), m - 3) for m in range(3, 15)]
assert table == [(3, 0, 0), (4, 1, 1), (5, 1, 2), (6, 2, 3), (7, 3, 4), (8, 4, 5), (9, 5, 6),
                 (10, 6, 7), (11, 7, 8), (12, 9, 9), (13, 10, 10), (14, 12, 11)]
assert all(l < r for m, l, r in table if 5 <= m <= 11)
assert F(14 ** 2, 16) - 11 == F(5, 4)          # already more than 1 ahead
assert F(15 ** 2 - 14 ** 2, 16) == F(29, 16)   # and each later step adds more than 1

# Solution 2: x^2 - (4x-3) = (x-2)^2 - 1, so 1 <= (x-2)^2 < 2, x in quarters
for m in range(-40, 60):
    x = F(m, 4)
    assert x * x - (4 * x - 3) == (x - 2) ** 2 - 1
    assert x * x - (4 * x - 4) == (x - 2) ** 2
    assert (x in sols) == (1 <= (x - 2) ** 2 < 2)
    assert (x in var) == ((x - 2) ** 2 < 1)
assert F(3, 4) ** 2 < 1 and F(5, 4) ** 2 == F(25, 16) < 2 and F(3, 2) ** 2 == F(9, 4) > 2

# asked scene and traps
assert floor(F(3, 2) ** 2) == 2 and 4 * F(3, 2) - 3 == 3
assert [x for x in range(-50, 51) if x * x == 4 * x - 3] == [1, 3]
assert floor(2 ** 2) == 4 and 4 * 2 - 3 == 5
assert (1 + 3, 1 + 2 + 3, sum(sols) - 1, sum(sols) + 2) == (4, 6, 7, 10)

if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-070':
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(BANK.read_text()))
    assert q['choices'][q['correct_index']] == r'\(8\)'
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
print('ok', len(lines), 'lines')
