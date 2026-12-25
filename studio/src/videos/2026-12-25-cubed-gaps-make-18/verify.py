"""Checks every number in the cubed-gaps video. Runs from any directory."""
import json
from itertools import product
from pathlib import Path


def solve(cubes, total, reach=60):
    """All integer (x, y, z); cubes != 0. Gaps beyond `reach` are impossible (see monotone check)."""
    out = set()
    for a, b in product(range(-reach, reach + 1), repeat=2):  # a = x-y, b = y-z
        if a**3 + b**3 + (-a - b) ** 3 == cubes:
            y3 = total - a + b  # x+y+z = 3y + a - b
            if y3 % 3 == 0:
                y = y3 // 3
                out.add((y + a, y, y - b))
    return out


# |sum of cubes| = 3pq(p+q) >= 3*(p+q-1)*(p+q), so a long step above 60 gives more than 10000
assert 3 * 60 * 61 > 10000

sols = solve(18, 2026)
assert sols == {(677, 674, 675), (675, 677, 674), (674, 675, 677)}, sols
ans = max(s[0] for s in sols)
assert ans == 677
for x, y, z in sols:
    assert (x - y) ** 3 + (y - z) ** 3 + (z - x) ** 3 == 18 and x + y + z == 2026
CH = [674, 675, 676, 677, 678]
assert CH.index(ans) == 3
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c6-110':
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 3 and [int(c.strip('\\()')) for c in q['choices']] == CH

# identity, block picture, "long cube beats both short ones", growth
for a, b in product(range(-15, 16), repeat=2):
    c = -a - b
    assert a**3 + b**3 + c**3 == 3 * a * b * c
f = lambda p, q: (p + q) ** 3 - p**3 - q**3
for p, q in product(range(1, 20), repeat=2):
    assert f(p, q) == 3 * p * q * (p + q) > 0 and f(p, q + 1) > f(p, q)
for p, q in product(range(1, 5), repeat=2):  # unit blocks: two corner cubes + 3 boxes tile the big cube
    L = p + q
    lo, hi, al = range(p), range(p, L), range(L)
    parts = [(lo, lo, lo), (hi, hi, hi), (lo, al, hi), (hi, lo, al), (al, hi, lo)]
    cells = [c for t in parts for c in product(*t)]
    assert len(cells) == len(set(cells)) == L**3
    assert all(sorted(map(len, t)) == sorted((p, q, L)) for t in parts[2:])

# Solution 1 list and placing
assert [f(1, 1), f(1, 2), f(1, 3), f(2, 2)] == [6, 18, 36, 48]
assert (2026 - 4) == 3 * 674 and (2026 - 5) == 2021 and 2021 % 3 == 2
assert 674 + 675 + 677 == 2026
x, y, z = 677, 674, 675
assert (z - x, y - z, x - y) == (-2, -1, 3) and 27 - 8 - 1 == 18

triples = lambda n: [(a, b, n // a // b) for a in range(1, n + 1) if n % a == 0
                     for b in range(a, n + 1) if (n // a) % b == 0 and n // a // b >= b]
assert triples(6) == [(1, 1, 6), (1, 2, 3)]

# traps
assert 674 + 2 == 676 and 675 + 3 == 678
x, y, z = 677, 675, 674
assert (x - y) ** 3 + (y - z) ** 3 + (z - x) ** 3 == 8 + 1 - 27 == -18

# variant
v = solve(126, 100)
assert v == {(36, 29, 35), (35, 36, 29), (29, 35, 36)}, v
assert triples(42) == [(1, 1, 42), (1, 2, 21), (1, 3, 14), (1, 6, 7), (2, 3, 7)]
assert [t for t in triples(42) if t[0] + t[1] == t[2]] == [(1, 6, 7)]
assert 126 == 3 * 42 and 100 - 8 == 92 and 92 % 3 == 2 and 100 - 13 == 87 == 3 * 29
assert 343 - 216 - 1 == 126

# script shape
n = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(k in lines for k in n.get('captions', {})), [k for k in n['captions'] if k not in lines]
print('all checks pass; answer 677 (D), variant 36,', len(lines), 'lines')
