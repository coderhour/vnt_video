"""Check every number in the 18-divisors video: brute force, both solutions, traps, variant, bank answer."""
import json, re
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = 'c1-538'


def fac(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def d(n):  # naive on purpose: independent of the exponent rule
    return sum(n % k == 0 for k in range(1, n + 1))


def by_shape(limit, count):
    g = defaultdict(list)
    for n in range(1, limit):
        if d(n) == count:
            g[tuple(sorted(fac(n).values(), reverse=True))].append(n)
    return dict(g)


# main answer
g = by_shape(1000, 18)
assert g[(8, 1)] == [768] and g[(5, 2)] == [288, 800, 972] and len(g[(2, 2, 1)]) == 13
assert set(g) == {(8, 1), (5, 2), (2, 2, 1)}
ALL = sorted(sum(g.values(), []))
assert len(ALL) == 17

# opening example
assert [k for k in range(1, 13) if 12 % k == 0] == [1, 2, 3, 4, 6, 12]

# solution 1: products making 18, near misses
assert 2**17 == 131072 and 256 * 3 == 768 and 256 * 5 == 1280 and 3**8 == 6561
assert (32 * 9, 32 * 25, 32 * 49, 243 * 4, 243 * 25, 5**5) == (288, 800, 1568, 972, 6075, 3125)
rows = {(2, 3): [5, 7, 11, 13, 17, 19, 23], (2, 5): [3, 7], (2, 7): [3, 5], (3, 5): [2], (3, 7): [2]}
assert sorted(p * p * q * q * r for (p, q), rs in rows.items() for r in rs) == g[(2, 2, 1)]
assert 36 * 27 == 972 and 36 * 28 == 1008 and 100 * 10 == 1000
assert (196 * 3, 196 * 5, 196 * 11, 225 * 2, 225 * 7, 441 * 2, 441 * 5) == (588, 980, 2156, 450, 1575, 882, 2205)
assert (484 * 3, 1089, 1225) == (1452, 33**2, 35**2)

# solution 2: every answer = square x prime, root at most 22
primes = [p for p in range(2, 1000) if d(p) == 2]
assert 22**2 == 484 and 23**2 == 529
sq = {k: [k * k * r for r in primes if k * k * r < 1000 and d(k * k * r) == 18] for k in range(1, 32)}
sq = {k: v for k, v in sq.items() if v}
assert sq == {6: [180, 252, 396, 468, 612, 684, 828], 10: [300, 700], 12: [288], 14: [588, 980], 15: [450],
              16: [768], 18: [972], 20: [800], 21: [882]}
assert sorted(sum(sq.values(), [])) == ALL
assert [k for k in range(1, 23) if len(fac(k)) == 2] == [6, 10, 12, 14, 15, 18, 20, 21, 22]
for s in g:
    assert sum(e % 2 for e in s) == 1

# traps
assert 13 + 2 == 15 and 17 + 1 == 18 and fac(972) == {2: 2, 3: 5}
under28 = [p for p in primes if p < 28]
assert len(under28) == 9 and 9 - 7 + 17 == 19 and d(72) == d(108) == 12

# variant
v = by_shape(100, 12)
assert v == {(5, 1): [96], (3, 2): [72], (2, 1, 1): [60, 84, 90]}
assert (2**11, 32 * 5, 27 * 4, 8 * 25, 4 * 5 * 7, 4 * 3 * 11, 9 * 2 * 7, 25 * 2 * 3) == (2048, 160, 108, 200, 140, 132, 126, 150)

# bank answer (skipped if the vnt repo is not on this machine)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == QID:
                return x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                if (r := find(y)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert re.sub(r'\D', '', q['choices'][q['correct_index']]) == '17'

# script limits
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(c in lines for c in n['captions'])
print('ok', len(lines), 'lines')
