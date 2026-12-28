"""Checks every number in the video. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = ROOT.parent / 'vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json'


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


def shape(n):
    return sorted(exps(n).values(), reverse=True)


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
hit = [n for n in count if count[n] == 21]
assert hit == [24, 40, 54, 56, 88] and all(shape(n) == [3, 1] for n in hit)
assert [8 * q for q in (3, 5, 7, 11)] == [24, 40, 56, 88] and 27 * 2 == 54 and 4 + 1 == 5
assert 100 // 8 == 12 and 100 // 27 == 3 and 5**3 == 125
assert 2**10 == 1024 and len(sols(1024)) == 21  # intro
assert [(a, 21 // a) for a in divs(21)] == [(1, 21), (3, 7), (7, 3), (21, 1)]


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-079':
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


q = find(json.loads(BANK.read_text()))
assert [c.strip('\\()') for c in q['choices']] == ['3', '4', '5', '6', '8'] and q['correct_index'] == 2

# examples
assert sols(2) == [(3, 6), (4, 4), (6, 3)]
assert sols(6) == [(7, 42), (8, 24), (9, 18), (10, 15), (12, 12), (15, 10), (18, 9), (24, 8), (42, 7)]
assert divs(36) == [1, 2, 3, 4, 6, 9, 12, 18, 36]
assert 2 * F(1, 30) == F(1, 15) and 3 * F(1, 30) == F(1, 10) and 5 * F(1, 30) == F(1, 6)
ratios24 = [(r, s) for r in divs(24) for s in divs(24) if gcd(r, s) == 1]
assert len(ratios24) == 21
assert len([1 for r in divs(8) for s in divs(8) if gcd(r, s) == 1]) == 3 + 3 + 1 == 7

# traps
assert [n for n in hit if n not in (54, 88)] == [24, 40, 56]                       # A 3
assert len([n for n in hit if n % 8 == 0]) == 4                                    # B 4
assert sorted([8 * q for q in (3, 5, 7, 9, 11)] + [54]) == sorted(hit + [72])      # D 6
assert len(hit) + 1 == 6 and shape(72) == [3, 2] and count[72] == 7 * 5 == 35
exact_cube = [n for n in range(1, 101) if 3 in exps(n).values()]                   # E 8
assert exact_cube == sorted(hit + [8, 27, 72]) and len(exact_cube) == 8
assert count[8] == count[27] == 7

# variant: exactly 27 solutions, n <= 100
var = [n for n in count if count[n] == 27]
assert var == [30, 42, 48, 66, 70, 78, 80]
assert [n for n in var if shape(n) == [4, 1]] == [48, 80]
assert [n for n in var if shape(n) == [1, 1, 1]] == [30, 42, 66, 70, 78] and 2 + 5 == 7
assert 81 * 2 > 100 and 16 * 7 > 100 and 2**13 == 8192
assert min(2 * 3 * 17, 2 * 5 * 11, 3 * 5 * 7) > 100

# script structure
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58 and not set(nar['captions']) - set(lines)
assert max(len(nar['captions'].get(l, l)) for l in lines) <= 98
assert sum('Vantee' in l for l in lines) == 1
print('all checks pass;', len(lines), 'lines')
