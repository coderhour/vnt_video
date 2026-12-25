"""Checks for 2026-12-25-three-dots-quarter-gaps. Run from anywhere: python3 verify.py"""
import json, random
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import factorial
from pathlib import Path


def det(m):
    if len(m) == 1:
        return m[0][0]
    return sum((-1) ** j * m[0][j] * det([r[:j] + r[j + 1:] for r in m[1:]]) for j in range(len(m)))


def corners(n, g):
    """Corners of {0 < x1, x_{i+1} > x_i + g, x_n < 1} (one of the n! orders)."""
    slack = 1 - (n - 1) * g
    return [[i * g + (slack if i >= n - k else 0) for i in range(n)] for k in range(n + 1)]


def prob(n, g):
    """Exact: n! orders times the simplex volume. Does not use the squeeze."""
    v = corners(n, g)
    for p in v:  # every corner sits on the edge of the allowed region
        assert p[0] >= 0 and p[-1] <= 1 and all(b - a >= g for a, b in zip(p, p[1:]))
    vol = abs(det([[a - b for a, b in zip(p, v[0])] for p in v[1:]])) / factorial(n)
    return factorial(n) * vol


def monte(n, g, trials=300000):
    r, hit = random.Random(1), 0
    for _ in range(trials):
        s = sorted(r.random() for _ in range(n))
        hit += all(b - a > g for a, b in zip(s, s[1:]))
    return hit / trials


# Question, warm-up with two points, variant
assert prob(3, F(1, 4)) == F(1, 8) and abs(monte(3, .25) - 1 / 8) < .004
assert prob(2, F(1, 4)) == F(9, 16) > F(1, 2) and abs(monte(2, .25) - 9 / 16) < .005
assert prob(4, F(1, 9)) == F(2, 3) ** 4 == F(16, 81) and abs(monte(4, 1 / 9) - 16 / 81) < .004

# The squeeze on a 100-spot ruler is a perfect one-to-one match with trios in the left half
# (spots at least 26 apart <-> distinct spots; whole-number stand-in for "more than 25")
N, G = 100, 25
good = {t for t in combinations(range(N), 3) if t[1] - t[0] > G and t[2] - t[1] > G}
assert {(a, b - G, c - 2 * G) for a, b, c in good} == set(combinations(range(N - 2 * G), 3))
# Examples on the meter stick
assert (10, 45 - 25, 85 - 50) == (10, 20, 35) and 45 - 10 == 35 and 85 - 45 == 40
assert (20, 21 + 25, 22 + 50) == (20, 46, 72) and 46 - 20 == 72 - 46 == 26
assert 30 - 10 == 20 < 25  # losing trio 10, 30, 85

# Solution 2: six pieces of the cube, slid by 0, 1/4, 1/2 per coordinate, tile the half cube
S = 40  # cell centres at odd/80, avoids ties
cells = set()
for p in product(range(S), repeat=3):
    o = sorted(range(3), key=lambda i: p[i])
    if p[o[1]] - p[o[0]] > 10 and p[o[2]] - p[o[1]] > 10:
        q = list(p); q[o[1]] -= 10; q[o[2]] -= 20
        assert max(q) < 20 and tuple(q) not in cells
        cells.add(tuple(q))
assert cells == set(permutations(range(20), 3))  # everything in the half cube but the ties
assert sorted(corners(3, F(1, 4))) == sorted([[0, F(1, 4), F(1, 2)], [0, F(1, 4), 1], [0, F(3, 4), 1], [F(1, 2), F(3, 4), 1]])

# Wrong choices
assert (F(1, 4) ** 3, F(1, 3) ** 3, F(1, 4) ** 2, F(1, 2) ** 2) == (F(1, 64), F(1, 27), F(1, 16), F(1, 4))
assert 1 - 3 * F(1, 4) == F(1, 4) and prob(3, F(1, 3)) == F(1, 27)

here = Path(__file__).resolve().parent
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-521':
                return o
            o = list(o.values())
        return next((r for x in o if (r := find(x))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and q['choices'][3] == r'\(\frac{1}{8}\)'
n = json.loads((here / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
print('ok: 1/8, two points 9/16, variant 16/81,', len(lines), 'lines')
