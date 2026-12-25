"""Checks for floor(x/2) + floor(x/3) = x (6 solutions) and the variant floor(x/2) + floor(x/4) = x (4 solutions)."""
import json
from fractions import Fraction as F
from math import floor, trunc
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def left(x, b, rnd=floor):
    return rnd(F(x, 2)) + rnd(F(x, b))


def solve(b, rnd=floor):
    # x is whole (sum of two floors). For |x| > 12 no match: the floors lose < 2 in all, but x - (x/2 + x/b) = x/6 or x/4
    return [x for x in range(-600, 601) if left(x, b, rnd) == x]


sols, var = solve(3), solve(4)
assert sols == [-7, -5, -4, -3, -2, 0]
assert var == [-5, -3, -2, 0]
# no non-whole x: a fine grid finds nothing new
for b, want in ((3, sols), (4, var)):
    assert [F(k, 12) for k in range(-400, 401) if left(F(k, 12), b) == F(k, 12)] == want


# Solution 1: gaps of the starters, one block changes the gap by 1, and the lane table of the brief
def gap(x, b):
    return x - left(x, b)


assert [gap(x, 3) for x in range(6)] == [0, 1, 1, 1, 1, 2]
assert [(floor(F(x, 2)), floor(F(x, 3))) for x in range(6)] == [(0, 0), (0, 0), (1, 0), (1, 1), (2, 1), (2, 1)]
assert all(gap(x - 6, 3) == gap(x, 3) - 1 for x in range(-300, 300))
assert [r - 6 * gap(r, 3) for r in range(6)] == [0, -5, -4, -3, -2, -7]
assert [[gap(r + d, 3) for r in range(6)] for d in (6, 0, -6, -12)] == [
    [1, 2, 2, 2, 2, 3], [0, 1, 1, 1, 1, 2], [-1, 0, 0, 0, 0, 1], [-2, -1, -1, -1, -1, 0]]
assert [gap(x, 4) for x in range(4)] == [0, 1, 1, 2]
assert all(gap(x - 4, 4) == gap(x, 4) - 1 for x in range(-300, 300))
assert [r - 4 * gap(r, 4) for r in range(4)] == [0, -3, -2, -5]
assert [[gap(r + d, 4) for r in range(4)] for d in (0, -4, -8)] == [[0, 1, 1, 2], [-1, 0, 0, 1], [-2, -1, -1, 0]]

# Solution 2: x = -6 * chopped total, and each x chops exactly the pieces that made it
made = {}
for h in (F(0), F(1, 2)):
    for t in (F(0), F(1, 3), F(2, 3)):
        x = -6 * (h + t)
        assert x / 2 - floor(x / 2) == h and x / 3 - floor(x / 3) == t
        made[(h, t)] = x
assert sorted(made.values()) == sols and len(set(made.values())) == 6

# Worked examples and traps
assert left(-1, 3) == -2 and left(-7, 3) == -4 - 3 == -7
assert solve(3, trunc) == [0] and left(-3, 3, trunc) == -2 and left(-3, 3) == -2 - 1       # A: round toward zero
assert [x for x in sols if x >= -3] == [-3, -2, 0]                                         # B: stop at -3
assert len([x for x in sols if x]) == 5                                                    # C: leave out 0
assert left(-6, 3) == -5 and len(sols + [-6]) == 7                                         # E: -6 slips in


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-710' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
assert q['choices'][q['correct_index']] == rf'\({len(sols)}\)' and q['correct_index'] == 3

# Script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60
assert max(map(len, lines)) <= 100, max(lines, key=len)
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
print('ok', len(lines), 'lines;', sols, var)
