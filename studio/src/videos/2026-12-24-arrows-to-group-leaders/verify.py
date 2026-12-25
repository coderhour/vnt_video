"""Checks every number used in the video (question amc_practice_amc10_mock_test_template:c1-667)."""
import json
from collections import Counter
from itertools import combinations, product
from math import comb, factorial
from pathlib import Path


def funcs(n, below=True, twice=True):
    for f in product(range(1, n + 1), repeat=n):
        g = lambda x: f[x - 1]
        if (not below or all(g(x) <= x for x in range(1, n + 1))) and (not twice or all(g(g(x)) == g(x) for x in range(1, n + 1))):
            yield f


def split(f):
    return frozenset(frozenset(x for x in range(1, len(f) + 1) if f[x - 1] == v) for v in set(f))


def partitions(xs):
    if not xs:
        yield []
        return
    first, rest = xs[0], xs[1:]
    for k in range(len(rest) + 1):
        for mates in combinations(rest, k):
            for p in partitions([r for r in rest if r not in mates]):
                yield [frozenset((first, *mates))] + p


F = list(funcs(5))
assert len(F) == 52  # choice C

# Solution 1: functions <-> splits, leader = smallest member
P = {frozenset(p) for p in partitions([1, 2, 3, 4, 5])}
assert {split(f) for f in F} == P and len(P) == 52
assert all(f[min(g) - 1] == min(g) and all(f[x - 1] == min(g) for x in g) for f in F for g in split(f))
sizes = Counter(tuple(sorted(map(len, p), reverse=True)) for p in P)
assert sizes == {(5,): 1, (4, 1): 5, (3, 2): 10, (3, 1, 1): 10, (2, 2, 1): 15, (2, 1, 1, 1): 10, (1,) * 5: 1}
assert 5 * 4 // 2 == comb(5, 2) == 10 and 5 * 3 == 15 and 1 + 5 + 10 + 10 + 15 + 10 + 1 == 52

# Solution 2: rows of the table, by number of leaders
rows = {1: [1], 2: [1, 1], 3: [1, 3, 1], 4: [1, 7, 6, 1], 5: [1, 15, 25, 10, 1]}
for n, row in rows.items():
    c = Counter(len(set(f)) for f in funcs(n))
    assert [c[k] for k in range(1, n + 1)] == row
    if n > 1:
        up = rows[n - 1] + [0]
        assert row == [up[i] * (i + 1) + (up[i - 1] if i else 0) for i in range(n)]
assert [v * (k + 2) for k, v in enumerate(rows[4])] == [2, 21, 24, 5] and 2 + 21 + 24 + 5 == 52

# Traps
assert len(list(funcs(5, twice=False))) == factorial(5) == 120
bad = (1, 1, 2, 4, 5)  # 3 -> 2 -> 1
assert bad not in F and all(v <= i for i, v in enumerate(bad, 1)) and bad[bad[2] - 1] == 1 != bad[2]
assert len(list(funcs(5, below=False))) == 196


def crosses(p):
    return any(a < b < c < d for g, h in combinations(p, 2) for s, t in ((g, h), (h, g))
               for a, c in combinations(sorted(s), 2) for b, d in combinations(sorted(t), 2))


assert sum(not crosses(p) for p in P) == comb(10, 5) // 6 == 42 and sum(map(crosses, P)) == 10
assert crosses([{1, 3}, {2, 4}, {5}]) and 2 ** 5 == 32

# Figure examples used in the brief
for ex in [(1, 2, 1, 2, 2), (1, 1, 1, 1, 1), (1, 1, 1, 1, 5), (1, 1, 1, 4, 4), (1, 1, 1, 4, 5),
           (1, 1, 3, 3, 5), (1, 1, 3, 4, 5), (1, 2, 3, 4, 5), (1, 2, 3, 2, 3)]:
    assert ex in F, ex
assert split((1, 2, 3, 2, 3)) == {frozenset({1}), frozenset({2, 4}), frozenset({3, 5})}
assert (3, 3, 3, 4, 4) in set(funcs(5, below=False)) - set(F)  # trap E picture

# Variant: {1..6}
assert len(list(funcs(6))) == 203 == sum([2, 45, 100, 50, 6])
assert [v * (k + 2) for k, v in enumerate(rows[5])] == [2, 45, 100, 50, 6] and sum(rows[5]) == 52

n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert (count := sum(len(s["lines"]) for s in n["scenes"])) <= 60
print("all checks pass; lines:", count)
