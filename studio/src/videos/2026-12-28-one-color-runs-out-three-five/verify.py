"""Checks for 2026-12-28-one-color-runs-out-three-five
(amc_practice_amc10_mock_test_template:c2-107).

3 red, 5 blue marbles drawn without replacement until all marbles of one color are drawn.
Expected number drawn = 25/4 (choice C). Every color row is enumerated (all equally likely).
"""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path


def bag(red, blue):
    N = red + blue
    rows = [''.join('R' if i in c else 'B' for i in range(N)) for c in combinations(range(N), red)]
    drawn, red_left, blue_left, gap_b, gap_r = [], 0, 0, [0] * (red + 1), [0] * (blue + 1)
    for r in rows:
        stop = min(r.rindex('R'), r.rindex('B')) + 1
        rest = r[stop:]
        assert len(set(rest)) == 1 and stop <= N - 1        # only one color is left, never all drawn
        drawn.append(stop)
        red_left += rest.count('R')
        blue_left += rest.count('B')
        b, g = [len(x) for x in r.split('R')], [len(x) for x in r.split('B')]
        assert b[-1] == rest.count('B') and g[-1] == rest.count('R')   # leftovers = last gap, in EVERY row
        gap_b = [x + y for x, y in zip(gap_b, b)]
        gap_r = [x + y for x, y in zip(gap_r, g)]
    n = len(rows)
    return dict(E=F(sum(drawn), n), red=F(red_left, n), blue=F(blue_left, n), max=max(drawn),
                gap_b=[F(x, n) for x in gap_b], gap_r=[F(x, n) for x in gap_r])


# ---------- main question ----------
q = bag(3, 5)
ans = q['E']
choices = [F(86, 15), F(6), F(25, 4), F(27, 4), F(15, 2)]
assert ans == F(25, 4) and choices.index(ans) == 2          # choice C
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-107':
                return o
            o = list(o.values())
        return next((x for x in map(find, o) if x), None) if isinstance(o, list) else None
    assert find(json.loads(bank.read_text()))['correct_index'] == 2

# Solution 1: a blue is last of itself + 3 reds, a red is last of itself + 5 blues
assert q['blue'] == 5 * F(1, 4) == F(5, 4)
assert q['red'] == 3 * F(1, 6) == F(3, 6) == F(1, 2)
assert F(5, 4) + F(1, 2) == F(7, 4) and F(8) == F(32, 4) and F(32, 4) - F(7, 4) == ans

# Solution 2: every gap has the same average
assert q['gap_b'] == [F(5, 4)] * 4 and q['gap_r'] == [F(1, 2)] * 6
row = 'RBRBRBBB'                                             # example row in the brief
assert row.count('R') == 3 and [len(x) for x in row.split('R')] == [0, 1, 1, 3]
assert [len(x) for x in row.split('B')] == [1, 1, 1, 0, 0, 0]
assert min(row.rindex('R'), row.rindex('B')) + 1 == 5 and 5 not in choices and 3 not in choices
row2 = 'BBRBBRBR'                                            # the blues-run-out-first row in the brief
assert row2.count('R') == 3 and min(row2.rindex('R'), row2.rindex('B')) + 1 == 7

# Traps
assert 8 - F(5, 4) == choices[3]                             # D: only the blues left
assert 8 - F(1, 2) == choices[4] and q['max'] == 7 < choices[4]   # E: only the reds left; 7 draws at most
assert 8 * F(1, 4) == 2 and 8 - 2 == choices[1]              # B: 1/4 for all eight marbles
assert 5 * F(1, 3) + 3 * F(1, 5) == F(34, 15) and 8 - F(34, 15) == choices[0]   # A: forgets the marble itself

# ---------- variant: 2 red, 5 blue ----------
v = bag(2, 5)
assert v['blue'] == 5 * F(1, 3) == F(5, 3) and v['red'] == 2 * F(1, 6) == F(1, 3)
assert F(5, 3) + F(1, 3) == 2 and 7 - 2 == 5 == v['E']

print('all checks pass: answer 25/4 (C), variant 5')
