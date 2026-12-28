"""Verify 2026-12-28-five-kings-five-rows (amc_practice_amc10_counting_template:c5-110).

Five kings on 5x5, one per row and column, none touching. Choices 14,24,32,53,120; correct_index 0 (= 14).
"""
import json
from itertools import combinations, permutations
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [14, 24, 32, 53, 120]
CORRECT_INDEX = 0


def touch(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1])) == 1


def boards(rows, cols):
    """One king per row, all columns different, no touching: checked on the real board, not through the code."""
    out = []
    for ks in combinations([(r, c) for r in range(1, rows + 1) for c in range(1, cols + 1)], rows):
        if len({r for r, _ in ks}) == rows == len({c for _, c in ks}) and not any(touch(a, b) for a, b in combinations(ks, 2)):
            out.append(''.join(str(c) for _, c in sorted(ks)))
    return sorted(out)


def ok(p):
    return all(abs(int(a) - int(b)) != 1 for a, b in zip(p, p[1:]))


ALL = [''.join(p) for p in permutations('12345')]
G = boards(5, 5)
assert G == sorted(p for p in ALL if ok(p))          # touching rule = neighbor rule
assert len(G) == 14 == CHOICES[CORRECT_INDEX]

# question: "more than fifty, or fewer" does not rule out every wrong choice
assert [c for c in CHOICES if c > 50] == [53, 120]
# sol1-code: the board shown
assert '13524' in G

# sol1: possible neighbors
nb = {d: [e for e in range(1, 6) if e != d and abs(e - d) != 1] for d in range(1, 6)}
assert nb == {1: [3, 4, 5], 2: [4, 5], 3: [1, 5], 4: [1, 2], 5: [1, 2, 3]}
# sol1-ends
first = [g for g in G if g[0] == '3']
last = [g for g in G if g[4] == '3']
assert first == ['31425', '31524', '35142', '35241']
assert sorted(g[::-1] for g in first) == last and len(first) + len(last) == 8
# sol1-middle
mid = {k: [g for g in G if g[k] == '3'] for k in (1, 2, 3)}
assert mid == {1: ['13524', '53142'], 2: ['25314', '41352'], 3: ['24135', '42531']}
assert sorted(g[::-1] for g in mid[1]) == mid[3]
assert all('135' in g or '531' in g for k in mid for g in mid[k])
assert 8 + 6 == 14

# sol2: pentagon 1,3,5,2,4 + shortcut 1-5
edges = {frozenset((a, b)) for a in nb for b in nb[a]}
ring = [1, 3, 5, 2, 4]
sides = {frozenset((ring[i], ring[(i + 1) % 5])) for i in range(5)}
assert len(edges) == 6 and edges - sides == {frozenset((1, 5))} and sides < edges
trips = {''.join(str(ring[(s + d * i) % 5]) for i in range(5)) for s in range(5) for d in (1, -1)}
assert len(trips) == 10 and trips < set(G)
short = sorted(set(G) - trips)
assert short == sorted(['31524', '35142', '42513', '24153'])
assert all(('15' in g or '51' in g) and '3' in (g[0], g[4]) for g in short)

# traps
assert len(ALL) == 120 == factorial(5)
assert sum(all(int(b) - int(a) != 1 for a, b in zip(p, p[1:])) for p in ALL) == 53
assert 2 ** 5 == 32
assert sum(p[0] == '3' for p in ALL) == 24 == factorial(4)

# variant: 4 rows, 5 columns
V = boards(4, 5)
by_out = {d: [v for v in V if d not in v] for d in '12345'}
assert {d: len(v) for d, v in by_out.items()} == {'1': 2, '2': 4, '3': 8, '4': 4, '5': 2}
assert len(V) == 20 == 8 + 2 + 2 + 4 + 4
r4 = '1524'
assert by_out['3'] == sorted({''.join(r4[(s + d * i) % 4] for i in range(4)) for s in range(4) for d in (1, -1)})
assert by_out['1'] == ['3524', '4253'] and by_out['5'] == ['2413', '3142']
assert by_out['2'] == ['3514', '4135', '4153', '5314']
assert by_out['4'] == ['1352', '2513', '2531', '3152']
left = lambda out, d: [e for e in nb[d] if e != out]
assert left(2, 4) == [1] and left(4, 2) == [5]       # the dot that must sit at an end

# script size
lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(len(l.replace('<short pause> ', '')) for l in lines) <= 96
print('all checks passed:', len(G), G, '| variant', len(V), by_out)
