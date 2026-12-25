"""Checks every number in narration.json / brief.md for c2-119 (sprinkler-dry-corner)."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

def dist_ab(x, y):  # signed distance to AB (3x + 4y = 24), positive on C's side
    return F(24 - 3 * x - 4 * y) / 5 if isinstance(x, (int, F)) else (24 - 3 * x - 4 * y) / 5

def solve(gap):  # all sign changes of gap(r) on 0 < r < 2 (no circle over radius 2 fits), no algebra used
    out, n = [], 20000
    for i in range(1, n):
        a, b = 2 * i / n, 2 * (i + 1) / n
        if gap(a) == 0: out.append(a)
        elif gap(a) * gap(b) < 0:
            for _ in range(80):
                m = (a + b) / 2
                a, b = (m, b) if gap(a) * gap(m) > 0 else (a, m)
            out.append(a)
    return out

# Independent of the 3:1 shortcut: center (x, r), x from "distance to AB is r"
main = solve(lambda r: math.hypot((24 - 4 * r - 5 * r) / 3, r - 3) - (3 + r))
assert len(main) == 1 and abs(main[0] - 4 / 3) < 1e-9
var = solve(lambda r: math.hypot(r - 4, (24 - 3 * r - 5 * r) / 4) - (4 + r))
assert len(var) == 1 and abs(var[0] - 1) < 1e-9

# Bank
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-119': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)): return r
q = find(json.loads(bank.read_text()))
assert q['correct_index'] == 2 and 'frac{4}{3}' in q['choices'][2]

# Solution 1
assert 8 * 8 + 6 * 6 == 100 and F(8 * 6, 2) / F(8 + 6 + 10, 2) == 2
assert dist_ab(2, 2) == 2 and 8 - 2 == 3 * 2
for r in (F(1, 7), F(1), F(4, 3), F(2), F(16, 3), F(9)):  # polynomial identities (degree 2, 6 points)
    assert abs(dist_ab(8 - 3 * r, r)) == r
    assert (3 + r)**2 - (3 - r)**2 == 12 * r
    assert (8 - 3 * r)**2 - 12 * r == 9 * r * r - 60 * r + 64 == (3 * r - 4) * (3 * r - 16)
r = F(4, 3)
P = (8 - 3 * r, r)
assert P == (4, F(4, 3)) and (P[0], 3 - P[1], 3 + r) == (F(12, 3), F(5, 3), F(13, 3))
assert 4**2 + F(5, 3)**2 == F(13, 3)**2
T_AB = (P[0] + F(3, 5) * r, P[1] + F(4, 5) * r)
J = (P[0] * F(9, 13), 3 - F(5, 3) * F(9, 13))
assert T_AB == (F(24, 5), F(12, 5)) and dist_ab(*T_AB) == 0
assert J == (F(36, 13), F(24, 13)) and J[0]**2 + (J[1] - 3)**2 == 9 and dist_ab(*J) > 0
# Solution 2
assert math.isclose(math.sqrt(12 * r) + 3 * r, 8) and 2 * 2 + 2 * 2 == 8 and (2 + 1)**2 == 9

# Traps
def need(r): return ((8 - 3 * r)**2 + (3 - r)**2, (3 + r)**2)
assert need(F(1)) == (29, 16)
assert need(F(6, 5)) == (F(226, 10), F(1764, 100))
assert need(F(2)) == (5, 25)
assert need(F(16, 3))[0] == need(F(16, 3))[1] == F(625, 9) and 8 - 16 == -8 and F(16, 3) > 5

# Variant: center (r, 6 - 2r), wet circle center (4, 0) radius 4
assert dist_ab(2, 2) == 2 and 6 - 2 == 2 * 2
for t in (F(1, 7), F(1), F(2), F(9)):
    assert abs(dist_ab(t, 6 - 2 * t)) == t and (4 + t)**2 - (4 - t)**2 == 16 * t
assert 2 * 1 + 4 * 1 == 6 and (4 - 1, 6 - 2 * 1, 4 + 1) == (3, 4, 5)
assert (F(1) + F(3, 5), 4 + F(4, 5)) == (F(8, 5), F(24, 5)) and dist_ab(F(8, 5), F(24, 5)) == 0
JV = (4 - 4 * F(3, 5), 4 * F(4, 5))
assert JV == (F(8, 5), F(16, 5)) and (JV[0] - 1)**2 + (JV[1] - 4)**2 == 1

# The wet circles poke out past AB (so draw them whole, not as "ponds" inside the yard)
assert dist_ab(0, 3) < 3 and dist_ab(4, 0) < 4

# Script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60 and m['question_id'].endswith(':c2-119') and '0:00 The question' in m['description']
print('ok', len(lines), 'lines; answer 4/3 (C); variant 1; title', len(m['title']))
