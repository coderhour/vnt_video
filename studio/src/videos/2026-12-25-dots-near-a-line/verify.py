"""Checks for 2026-12-25-dots-near-a-line (amc_practice_amc10_mock_test_template:c1-322).
Integer points, -10 <= x <= 10, at distance <= 1 from 3x + 4y = 0. Run: python3 verify.py"""
import json
from collections import Counter
from fractions import Fraction as F
from pathlib import Path

def near(x, y, d):                       # distance from the foot of the perpendicular, no formula
    t = F(-4*x + 3*y, 25)                # foot = t * (-4, 3)
    return (x + 4*t)**2 + (y - 3*t)**2 <= d*d

def dots(d, lo, hi): return [(x, y) for x in range(lo, hi+1) for y in range(-40, 41) if near(x, y, d)]

P = dots(1, -10, 10)
choices = [42, 55, 57, 60, 63]
assert len(P) == 57 and choices.index(57) == 2          # C
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists(): assert 'c1-322' in bank.read_text()

# reach triangle: V = O, P straight above it, F the foot of the perpendicular
v = F(5, 4); fx, fy = F(-3, 5), F(9, 20)
assert fx**2 + (v - fy)**2 == 1 and 3*fx + 4*fy == 0
assert fx*fx + fy*fy + 1 == v*v                          # right angle at F
assert F(4, 5) * v == 1                                  # 4 side <-> 1, 5 side <-> 5/4

# solution 1
col = lambda pts, x: [q for p, q in pts if p == x]
assert [col(P, x) for x in range(4)] == [[-1, 0, 1], [-2, -1, 0], [-2, -1], [-3, -2, -1]]
win = lambda x, r: (F(-3*x, 4) - r, F(-3*x, 4) + r)
assert win(0, v) == (F(-5, 4), F(5, 4)) and win(1, v) == (-2, F(1, 2))
assert win(2, v) == (F(-11, 4), F(-1, 4)) and win(3, v) == (F(-7, 2), -1)
for x in range(-10, 11): assert len(col(P, x)) == (2 if x % 4 == 2 else 3)
two = [x for x in range(-10, 11) if len(col(P, x)) == 2]
assert two == [-10, -6, -2, 2, 6, 10] and 21*3 - 6 == 57
assert col(P, 4) == [y - 3 for y in col(P, 0)]

# solution 2
tot = Counter(3*x + 4*y for x, y in P)
assert sorted(tot) == list(range(-5, 6))
assert {k for k in tot if tot[k] == 6} == {-2, 2} and all(tot[k] == 5 for k in tot if abs(k) != 2)
assert 3*-10 + 4*7 == -2 and 3*-10 + 4*8 == 2 and col(P, -10) == [7, 8]
assert 9*5 + 2*6 == 57

# traps
assert [21*2, 5*11, 63-3, 21*3] == [42, 55, 60, 63]
assert sum(len(col(P, x)) for x in range(-10, 10)) == 55 and len(col(P, 10)) == 2

# variant: distance <= 2, 0 <= x <= 10
V = dots(2, 0, 10); r = F(5, 2)
assert len(V) == 58 == 11*5 + 3
assert [col(V, x) for x in range(4)] == [list(range(-2, 3)), list(range(-3, 2)), list(range(-4, 2)), list(range(-4, 1))]
assert win(2, r) == (-4, 1) and win(1, r) == (F(-13, 4), F(7, 4)) and win(3, r) == (F(-19, 4), F(1, 4))
assert [x for x in range(11) if len(col(V, x)) == 6] == [2, 6, 10]

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
ls = [l for s in n['scenes'] for l in s['lines']]
assert len(ls) <= 60, len(ls)
assert all(len(l) <= 105 for l in ls), [l for l in ls if len(l) > 105]
print('all checks passed; answer 57 (C), variant 58,', len(ls), 'lines')
