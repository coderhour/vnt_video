"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent


def ring(v):
    return sum(v[i] * v[(i + 1) % len(v)] for i in range(len(v)))


def row(v):
    return sum(a * b for a, b in zip(v, v[1:]))


def shares(total, n):
    for bars in combinations(range(total + n - 1), n - 1):
        b = (-1, *bars, total + n - 1)
        yield [b[i + 1] - b[i] - 1 for i in range(n)]


# brute force: every way to share 1 in steps of 1/20 among six
assert F(max(map(ring, shares(20, 6))), 400) == F(1, 4)

# nine boxes = six neighbor products + three opposite pairs
x = sp.symbols('x1:7')
A, B, t = x[0] + x[2] + x[4], x[1] + x[3] + x[5], sp.symbols('t')
assert sp.expand(A * B - ring(x) - x[0] * x[3] - x[2] * x[5] - x[4] * x[1]) == 0
assert sp.expand((sp.Rational(1, 2) + t) * (sp.Rational(1, 2) - t)) == sp.Rational(1, 4) - t**2
assert ring([F(1, 2), F(1, 2), 0, 0, 0, 0]) == F(1, 4)

# the drawn rectangle: height .40, width .60, and it is NOT the best one
hs, ws = [16, 14, 10], [20, 18, 22]
assert sum(hs) + sum(ws) == 100 and sum(hs) == 40

# slide: linear in the amount moved between non-neighbors
for j in (2, 3, 4):
    v = list(x); v[0] += t; v[j] -= t
    gain = t * ((x[5] + x[1]) - (x[j - 1] + x[(j + 1) % 6]))
    assert sp.expand(ring(v) - ring(x) - gain) == 0

# slide demo (1-based from -> to), with neighbor sums (from, to) and score
v, log = [1] * 6, [6]
nb = lambda i: v[i - 1] + v[(i + 1) % 6]
for a, b, na, nb_, state in [(4, 1, 2, 2, [2, 1, 1, 0, 1, 1]), (5, 2, 1, 3, [2, 2, 1, 0, 0, 1]),
                             (3, 1, 2, 3, [3, 2, 0, 0, 0, 1]), (6, 2, 3, 3, [3, 3, 0, 0, 0, 0])]:
    assert (a - b) % 6 not in (1, 5) and (nb(a - 1), nb(b - 1)) == (na, nb_)
    v[b - 1] += v[a - 1]; v[a - 1] = 0
    assert v == state
    log.append(ring(v))
assert log == [6, 6, 8, 9, 9] and F(9, 36) == F(1, 4) and F(6, 36) == F(1, 6)
# no three positions in the ring are all neighbors of each other
assert not [c for c in combinations(range(6), 3) if all((p - q) % 6 in (1, 5) for p, q in combinations(c, 2))]

# traps
assert ring([F(1, 6)] * 6) == F(1, 6) and F(1, 4) - 3 * F(1, 36) == F(1, 6)
assert 3 * F(1, 9) == F(1, 3) and ring([F(1, 3)] * 3 + [0] * 3) == F(2, 9)
assert F(1, 6) < F(1, 5) < F(1, 4)

# variant: row of five, sum 10 (steps of 1/2)
assert max(F(row(s), 4) for s in shares(20, 5)) == 25 == row([0, 5, 5, 0, 0])
y = sp.symbols('y1:6')
assert sp.expand((y[0] + y[2] + y[4]) * (y[1] + y[3]) - row(y) - y[0] * y[3] - y[1] * y[4]) == 0

# bank
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-062':
            return o
        o = list(o.values())
    if isinstance(o, list):
        for i in o:
            if (r := find(i)):
                return r
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
q = find(json.loads(bank.read_text()))
assert q['choices'][q['correct_index']] == r'\(\frac{1}{4}\)'

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 105, [l for l in lines if len(l) > 105]
print('all checks passed;', len(lines), 'lines')
