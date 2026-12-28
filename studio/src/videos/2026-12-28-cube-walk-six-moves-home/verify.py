"""Checks for 2026-12-28-cube-walk-six-moves-home (amc_practice_amc10_counting_template:c5-073)."""
import json
from collections import Counter
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def ends(n):
    """Where each of the 3^n switch-flip lists ends: Counter of corner (3-bit tuple)."""
    return Counter(tuple(s.count(a) % 2 for a in 'xyz') for s in product('xyz', repeat=n))


# Answer, by walking a cube graph built from coordinates (no parity shortcut)
V = list(product((0, 1), repeat=3))
nbrs = {v: [u for u in V if sum(a != b for a, b in zip(u, v)) == 1] for v in V}
START = (0, 0, 0)
walks = [(START,)]
for _ in range(6):
    walks = [w + (u,) for w in walks for u in nbrs[w[-1]]]
assert len(walks) == len(set(walks)) == 3 ** 6 == 729
final = Counter(w[-1] for w in walks)
assert final == ends(6)
CHOICES = [93, 138, 180, 183, 729]
assert final[START] == 183 == CHOICES[3]          # D

# Solution 1: groups, edge counts, table
assert [sum(sum(v) == d for v in V) for d in range(4)] == [1, 3, 3, 1]
for v in V:
    c = Counter(sum(u) for u in nbrs[v])
    assert c == [{1: 3}, {0: 1, 2: 2}, {1: 2, 3: 1}, {2: 3}][sum(v)]
rows = [(1, 0, 0, 0), (0, 3, 0, 0), (3, 0, 6, 0), (0, 21, 0, 6), (21, 0, 60, 0), (0, 183, 0, 60), (183, 0, 546, 0)]
for n, row in enumerate(rows):
    e = ends(n)
    assert row == tuple(sum(k for v, k in e.items() if sum(v) == d) for d in range(4))
assert (3 * 3, 6 * 2, 9 + 12, 6 * 1) == (9, 12, 21, 6)
assert 21 * 2 + 6 * 3 == 60 and 21 * 3 + 60 * 2 == 183
assert 183 + 546 == 729 and 183 * 2 + 60 * 3 == 546
assert 2 * 183 < 729 and abs(183 / 729 - 1 / 4) < 0.002           # "about one in four"
assert all(final[v] == 182 for v in V if sum(v) == 2) and 3 * 182 == 546

# Solution 2: the three cases
cases = Counter(tuple(sorted((s.count(a) for a in 'xyz'), reverse=True))
                for s in product('xyz', repeat=6) if all(s.count(a) % 2 == 0 for a in 'xyz'))
assert cases == {(6, 0, 0): 3, (4, 2, 0): 90, (2, 2, 2): 90}
assert 6 * 5 // 2 == comb(6, 2) == 15 and comb(4, 2) == 6
assert 3 * 2 * 15 == 90 and 15 * 6 == 90 and 3 + 90 + 90 == 183

# Traps
assert 3 + 90 == CHOICES[0]                        # case two left out
assert 3 + 3 * 15 + 90 == 3 + 45 + 90 == CHOICES[1]  # 3 choices of switches, not 6
assert 90 + 90 == CHOICES[2]                       # one-switch walks forgotten
assert len(walks) == CHOICES[4]                    # every walk

# Variant: four lamps, four moves, all off again
var = [s for s in product(range(4), repeat=4) if all(s.count(i) % 2 == 0 for i in range(4))]
vc = Counter(len(set(s)) for s in var)
assert vc == {1: 4, 2: 36} and 4 * 3 // 2 == 6 == comb(4, 2) and 6 * 6 == 36
assert len(var) == 4 + 36 == 40

# Script limits and leftovers from the parent
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58
assert max(map(len, lines)) <= 95
text = ' '.join(lines).lower()
for bad in ('minute', 'route', 'pyramid', 'crawl', 'two hundred forty-three', 'eighty-four', 'twenty-four', 'answer is c'):
    assert bad not in text, bad
print(f'all checks pass: answer 183 (D), variant 40, {len(lines)} lines, longest {max(map(len, lines))}')
