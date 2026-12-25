"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')


def sols(n):
    """Brute force: 1/x + 1/y = 1/n forces x > n; the smaller of x, y is <= 2n, so the larger is <= n(n+1)."""
    return [(x, n * x // (x - n)) for x in range(n + 1, n * (n + 1) + 1) if n * x % (x - n) == 0]


def divs(m):
    return [d for d in range(1, m + 1) if m % d == 0]


def exps(n):
    e, p = {}, 2
    while n > 1:
        while n % p == 0:
            e[p] = e.get(p, 0) + 1
            n //= p
        p += 1
    return e


count = {n: len(sols(n)) for n in range(1, 101)}
for n in range(1, 101):
    assert all(F(1, x) + F(1, y) == F(1, n) for x, y in sols(n))
    prod = 1
    for e in exps(n).values():
        prod *= 2 * e + 1
    assert count[n] == prod
for n in range(1, 41):
    assert count[n] == len(divs(n * n))
    # solution 2: ordered pairs (r, s) of divisors of n with no common factor <-> solutions
    pairs = [(r, s) for r in divs(n) for s in divs(n) if gcd(r, s) == 1]
    assert sorted((n * (r + s) // r, n * (r + s) // s) for r, s in pairs) == sorted(sols(n))
    assert all(n * (r + s) % r == 0 and n * (r + s) % s == 0 for r, s in pairs)

# answer
nine = [n for n in count if count[n] == 9]
fourth = [n for n in nine if len(exps(n)) == 1]
pq = [n for n in nine if len(exps(n)) == 2]
assert fourth == [16, 81] and 5**4 == 625 and len(pq) == 30 and len(nine) == 32
rows = {p: [n // p for n in pq if min(exps(n)) == p] for p in (2, 3, 5, 7)}
assert rows == {2: [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47],
                3: [5, 7, 11, 13, 17, 19, 23, 29, 31], 5: [7, 11, 13, 17, 19], 7: [11, 13]}
assert [len(r) for r in rows.values()] == [14, 9, 5, 2] and 11 * 13 == 143 > 100
bank = json.loads(BANK.read_text())


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-072':
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


q = find(bank)
assert q['choices'][q['correct_index']] == r'\(32\)'

# examples
assert sols(2) == [(3, 6), (4, 4), (6, 3)]
assert sols(6) == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12), (15, 10), (18, 9), (24, 8), (42, 7)]
assert divs(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36]
assert count[97] == 3 and divs(97**2) == [1, 97, 9409]
assert 2 * F(1, 30) == F(1, 15) and 3 * F(1, 30) == F(1, 10) and 5 * F(1, 30) == F(1, 6)
assert count[16] == 9 and len(divs(256)) == 9

# traps
squares = [4, 9, 25, 49]
assert len(pq) == 30 and len(pq) + 1 == 31 and len(pq) + 4 == 34 and len(nine) + 4 == 36
assert all(count[s] == 5 for s in squares) and divs(16) == [1, 2, 4, 8, 16]

# variant: exactly 15 solutions, n <= 60
var = [n for n in range(1, 61) if count[n] == 15]
assert var == [12, 18, 20, 28, 44, 45, 50, 52] and 2**7 == 128
assert 4 * 17 > 60 and 9 * 7 > 60 and 25 * 3 > 60 and 49 * 2 > 60

# script structure
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and not set(nar['captions']) - set(lines)
assert max(len(nar['captions'].get(l, l)) for l in lines) <= 112
assert sum('Vantee' in l for l in lines) == 1
print('all checks pass;', len(lines), 'lines')
