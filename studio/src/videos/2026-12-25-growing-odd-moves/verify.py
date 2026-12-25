"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def ends(lengths):
    """Every end point, by walking all 2^n routes."""
    pts = set()
    for route in product((0, 1), repeat=len(lengths)):
        x = sum(m for m, r in zip(lengths, route) if r)
        y = sum(m for m, r in zip(lengths, route) if not r)
        pts.add((x, y))
    return pts


def holes(lengths):
    xs = {x for x, _ in ends(lengths)}
    return sorted(set(range(sum(lengths) + 1)) - xs)


# Main question
odd = [2 * k - 1 for k in range(1, 11)]
assert odd == list(range(1, 20, 2)) and sum(odd) == 100 and 2 ** 10 == 1024
P = ends(odd)
assert len(P) == 99 and all(x + y == 100 for x, y in P)
assert holes(odd) == [2, 98]
assert [odd[i] + odd[9 - i] for i in range(5)] == [20] * 5
assert (sum(odd[0::2]), sum(odd[1::2])) == (45, 55)  # route R U R U ...
assert 1 + 7 == 3 + 5 == 8  # two routes, one end point

# Solution 1: old list + slid copy
L = {0, 1}
seen = {1: {0, 1}}
for n in range(2, 11):
    m, T = 2 * n - 1, (n - 1) ** 2
    copy = {a + m for a in L}
    if n >= 4:
        assert T - 2 in copy and m + 2 in L       # each fills the other's middle hole
    assert 2 not in copy and T + m - 2 not in L   # the two outer holes stay
    L = L | copy
    seen[n] = L
    assert set(range(n * n + 1)) - L == {2, n * n - 2}
assert seen[2] == {0, 1, 3, 4}
assert seen[3] - seen[2] == {5, 6, 8, 9} and holes(odd[:3]) == [2, 7]
assert {a + 7 for a in seen[3]} == {7, 8, 10, 11, 12, 13, 15, 16} and holes(odd[:4]) == [2, 14]
assert holes(odd[:9]) == [2, 79] and sum(odd[:9]) == 81
assert 79 - 19 in seen[9] and 21 in seen[9] and 79 + 19 == 98 and 2 + 19 == 21

# Solution 2: build 0..52, then flip
built = {0} | set(odd) | {1 + o for o in odd[1:]}
assert built == set(range(21)) - {2}


def small(limit): return {o for o in odd if 3 <= o <= limit} | {1 + o for o in odd if 3 <= o <= limit}


assert small(17) == set(range(3, 19)) and {19 + a for a in small(17)} == set(range(22, 38))
assert small(15) == set(range(3, 17)) and {36 + a for a in small(15)} == set(range(39, 53))
assert 17 + 3 + 1 == 21 and 19 + 15 + 3 + 1 == 38
built |= {19 + a for a in small(17)} | {36 + a for a in small(15)} | {21, 38}
assert built == set(range(53)) - {2}
assert built | {100 - a for a in built} == {x for x, _ in P}

# Choices
q = {}
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-270': q.update(o)
        for v in o.values(): find(v)
    elif isinstance(o, list):
        for v in o: find(v)


find(json.loads(bank.read_text()))
assert q['choices'][q['correct_index']] == r'\(99\)'
assert [len(range(0, 101, 2)), 101 - 4, 101 - 2, 101 - 1, 101] == [51, 97, 99, 100, 101]
assert {(0, 100), (100, 0), (1, 99)} <= P

# Variant
v = [3, 4, 5, 6, 7, 8]
assert sum(v) == 33 and holes(v) == [1, 2, 31, 32] and len(ends(v)) == 30
assert [3 + 6, 3 + 7, 3 + 8, 8 + 4, 8 + 5, 8 + 6, 8 + 7, 8 + 5 + 3] == list(range(9, 17))
assert len(set(range(17)) - {1, 2}) == 15 and {33 - a for a in range(17)} == set(range(17, 34))

# Script and packaging
N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
M = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(lines) <= 60 and len(M['title']) <= 60
print('all checks pass:', len(lines), 'lines, title', len(M['title']), 'chars; long captions:', [(len(l), l) for l in lines if len(l) > 100])
