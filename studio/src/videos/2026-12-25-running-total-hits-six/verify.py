"""Checks for: chance a running die total hits exactly 6 (16807/46656), and the variant, a 4-sided die hitting 4 (125/256)."""
import json
from fractions import Fraction as F
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')


def brute(sides, n):
    """All n-roll sequences (n rolls always reach n or more): does some running total equal n?"""
    hits = 0
    for r in product(range(1, sides + 1), repeat=n):
        t = 0
        for x in r:
            t += x
            if t >= n:
                break
        hits += t == n
    return F(hits, sides ** n)


def look_back(sides, n):
    p = [F(1)]
    for k in range(1, n + 1):
        p.append(sum(p[max(0, k - sides):k]) / sides)
    return p


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-112':
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


ans = F(16807, 46656)
p = look_back(6, 200)
assert brute(6, 6) == p[6] == ans
q = find(json.loads(BANK.read_text()))
assert q['choices'][q['correct_index']] == r'\(\frac{16807}{46656}\)' and q['correct_index'] == 2

# solution 1: ways by number of rolls, cuts in 5 gaps
ways = [sum(1 for r in product(range(1, 7), repeat=k) if sum(r) == 6) for k in range(1, 7)]
assert ways == [1, 5, 10, 10, 5, 1] == [comb(5, k) for k in range(6)] and 5 * 4 // 2 == 10
tops = [w * 6 ** (6 - k) for k, w in enumerate(ways, 1)]
assert tops == [7776, 6480, 2160, 360, 30, 1] and sum(tops) == 16807 and 6 ** 6 == 46656

# solution 2: look back one roll, x 7/6 each step
assert p[1:7] == [F(1, 6), F(7, 36), F(49, 216), F(343, 1296), F(2401, 7776), ans]
assert all(p[k] == p[k - 1] * F(7, 6) for k in range(2, 7))
assert all(sum(p[:k]) == 6 * p[k] for k in range(1, 7))
assert 7 ** 5 == 16807 and round(float(ans), 3) == .360

# traps, and the hook (6 beats 7)
assert ans * F(7, 6) == F(117649, 279936) and 7 ** 6 == 117649 and 6 ** 7 == 279936
assert p[7] == F(117649, 279936) - F(1, 6) == F(70993, 279936) == brute(6, 7) and F(1, 6) == F(46656, 279936)
assert round(float(p[7]), 3) == .254 and p[6] > p[7]
assert p[6] == max(p[1:])
assert F(sum(range(1, 7)), 6) == F(7, 2) and abs(p[200] - F(2, 7)) < F(1, 10 ** 9)

# asked: sample rolls; gap example: cuts after dots 1 and 4
assert [2, 2 + 3, 2 + 3 + 1] == [2, 5, 6] and 4 + 5 == 9 and [1, 4 - 1, 6 - 4] == [1, 3, 2]

# variant
v = look_back(4, 4)
assert brute(4, 4) == v[4] == F(125, 256) and v[1:] == [F(1, 4), F(5, 16), F(25, 64), F(125, 256)]
assert F(1, 4) + F(3, 16) + F(3, 64) + F(1, 256) == v[4] < F(1, 2)

# script contract
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
assert max(len(n['captions'].get(l, l)) for l in lines) <= 100
assert max(len(l.split()) for s in n['scenes'][:1] for l in s['lines']) <= 14
print('ok', len(lines), 'lines,', sum(len(l.split()) for l in lines), 'words')
