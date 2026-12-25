"""Brute-force check of every number in narration.json (runs from any directory)."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def pairings(people):
    if not people:
        yield ()
        return
    a, *rest = people
    for b in rest:
        for m in pairings([p for p in rest if p != b]):
            yield ((a, b),) + m


def neighbors(n, ring=True):
    s = {(i, i + 1) for i in range(1, n)}
    return s | {(1, n)} if ring else s


def good(n, ring=True):
    return [m for m in pairings(list(range(1, n + 1))) if not set(m) & neighbors(n, ring)]


def disjoint_sets(n, k):
    return [c for c in combinations(sorted(neighbors(n)), k) if len({p for e in c for p in e}) == 2 * k]


ALL, G = list(pairings(list(range(1, 9)))), good(8)
assert (len(ALL), len(G)) == (105, 31)
choices = [F(625, 2401), F(31, 105), F(12, 35), F(3, 7), F(74, 105)]
assert choices.index(F(len(G), 105)) == 1

# Solution 1: person 1's partner
by = lambda p: [m for m in G if (1, p) in m]
assert [len(by(p)) for p in range(3, 8)] == [6, 6, 7, 6, 6]
side = lambda p: 0 if p < 5 else 1
five = by(5)
cross = [m for m in five if all(side(a) != side(b) for a, b in m if a != 1)]
assert len(cross) == 6 and set(five) - set(cross) == {((1, 5), (2, 4), (3, 7), (6, 8))}
assert Counter(next(e for e in m if e[0] >= 5) for m in by(4)) == {(5, 7): 2, (5, 8): 2, (6, 8): 2}
assert Counter(dict(m)[2] for m in by(3)) == {4: 1, 5: 1, 6: 2, 7: 1, 8: 1}

# Solution 2: inclusion-exclusion
k = [len(disjoint_sets(8, i)) for i in range(5)]
rest = [sum(1 for _ in pairings(list(range(8 - 2 * i)))) for i in range(5)]
assert k == [1, 8, 20, 16, 2] and rest == [105, 15, 3, 1, 1]
assert 105 - 120 + 60 - 16 + 2 == 31 == sum((-1) ** i * k[i] * rest[i] for i in range(5))
first = (1, 2)
assert sum(not set(first) & set(e) for e in neighbors(8)) == 5
left = [set(range(1, 9)) - {p for e in c for p in e} for c in disjoint_sets(8, 3)]
assert all(sum(p % 2 for p in s) == 1 for s in left) and len({frozenset(s) for s in left}) == 16

# Traps
assert F(5, 7) == F(sum(not set(m) & {(1, 2), (1, 8)} for m in ALL), 105)
assert F(5, 7) ** 4 == choices[0]
assert len(good(8, ring=False)) == 36 and F(36, 105) == choices[2]
assert F(105 - 120 + 60, 105) == F(45, 105) == choices[3]
assert 1 - F(31, 105) == choices[4]

# Variant
V = good(6)
assert sum(1 for _ in pairings(list(range(6)))) == 15 and len(V) == 4
assert Counter(m[0][1] for m in V) == {4: 2, 3: 1, 5: 1}
assert ((1, 3), (2, 5), (4, 6)) in V and ((1, 5), (2, 4), (3, 6)) in V
assert {m for m in V if m[0] == (1, 4)} == {((1, 4), (2, 5), (3, 6)), ((1, 4), (2, 6), (3, 5))}

# Script limits
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 110, max(lines, key=len)
if __name__ == '__main__':
    print('lines', len(lines))
    for p in (5, 4, 3):
        print(p, ' · '.join(' '.join(f'{a}{b}' for a, b in m) for m in by(p)))
    print('ok')
