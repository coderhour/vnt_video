"""Asserts every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, re
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(k, n=60):
    """All x <= y <= z <= n, straight from the definition."""
    return [(x, y, z) for x in range(1, n + 1) for y in range(x, n + 1) for z in range(y, n + 1) if x * y * z == k * (x + y + z)]


def z_of(k, x, y):
    return F(k * (x + y), x * y - k) if x * y > k else None  # else z would be negative or missing


# the question; z = 3(x+y)/(xy-3) with xy <= 9 gives z <= 3(1+9), so 60 is a safe range
T = brute(3)
assert T == [(1, 4, 15), (1, 5, 9), (1, 6, 7), (2, 2, 12), (2, 3, 5), (3, 3, 3)]
assert 1 * 5 * 9 == 45 == 3 * (1 + 5 + 9)
assert all(x * y <= 9 for x, y, z in T) and 4 * 4 > 9

# solution 1: tables
pairs = [(x, y) for x in range(1, 10) for y in range(x, 10) if x * y <= 9]
assert [y for x, y in pairs if x == 1] == list(range(1, 10))
assert [y for x, y in pairs if x == 2] == [2, 3, 4] and [y for x, y in pairs if x == 3] == [3]
assert [z_of(3, 1, y) for y in range(1, 10)] == [None] * 3 + [15, 9, 7, 6, F(27, 5), 5]
assert [(3 + 3 * y, y - 3) for y in range(4, 10)] == [(15, 1), (18, 2), (21, 3), (24, 4), (27, 5), (30, 6)]
assert [(6 + 3 * y, 2 * y - 3) for y in (2, 3, 4)] == [(12, 1), (15, 3), (18, 5)]
assert all(F(6 + 3 * y, 2 * y - 3) == z_of(3, 2, y) for y in (2, 3, 4))
assert 9 * 3 == 18 + 3 * 3 == 27 and z_of(3, 3, 3) == 3
assert [sum(t[0] == x for t in T) for x in (1, 2, 3)] == [3, 2, 1]

# solution 2: the factored forms agree with the equation for all y, z
for y in range(1, 80):
    for z in range(1, 80):
        assert (y * z == 3 * (1 + y + z)) == ((y - 3) * (z - 3) == 12)
        assert (2 * y * z == 3 * (2 + y + z)) == ((2 * y - 3) * (2 * z - 3) == 21)
        assert (3 * y * z == 3 * (3 + y + z)) == ((y - 1) * (z - 1) == 4)
assert (1 - 3) * (1 - 3) == 4 < 12
pr = lambda n: [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a <= n // a]
assert [(a + 3, b + 3) for a, b in pr(12)] == [(4, 15), (5, 9), (6, 7)]
assert [((a + 3) // 2, (b + 3) // 2) for a, b in pr(21)] == [(2, 12), (3, 5)]
assert [(a + 1, b + 1) for a, b in pr(4)] == [(2, 5), (3, 3)]

# traps
assert sum(len(set(t)) == 3 for t in T) == 4  # A: no ties
assert sum(t[0] <= 2 for t in T) == 5  # B: missed x = 3
extra = [(3, 2, 5), (3, 5, 2)]
assert all(x * y * z == 3 * (x + y + z) and sorted((x, y, z)) == [2, 3, 5] for x, y, z in extra)
assert len(T) + 1 == 7 and len(T) + 2 == 8  # D, E

# variant
V = brute(2)
assert V == [(1, 3, 8), (1, 4, 5), (2, 2, 4)]
assert [z_of(2, 1, y) for y in range(1, 7)] == [None, None, 8, 5, 4, F(14, 4)]
assert all(z_of(2, 1, y) == F(2 + 2 * y, y - 2) for y in range(3, 7))
assert [z_of(2, 2, y) for y in (2, 3)] == [4, F(10, 4)] == [F(4 + 2 * y, 2 * y - 2) for y in (2, 3)]
assert 3 * 3 > 6

# figure: bar lengths 100 / 170 / 330 fit neither equation at any scale that gives whole numbers
assert not any(F(x, y) == F(100, 170) and F(x, z) == F(100, 330) for x, y, z in T + V)

# bank key
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-073' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert int(re.search(r'\d+', q['choices'][q['correct_index']]).group()) == len(T) == 6

# script shape
N = json.loads((HERE / 'narration.json').read_text())
L = [l for s in N['scenes'] for l in s['lines']]
assert len(L) <= 60 and set(N['captions']) <= set(L)
assert not [l for l in L if len(N['captions'].get(l, l)) > 105]
assert not [l for l in L if re.search(r'\d', l.replace('AMC 10-style', ''))]
print('ok:', len(L), 'lines,', sum(len(l.split()) for l in L), 'words')
