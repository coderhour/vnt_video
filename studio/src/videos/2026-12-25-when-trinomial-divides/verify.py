"""Checks every number in narration.json / brief.md for amc_practice_amc10_algebra_template:c6-137."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def poly(*exps):
    """Sum of x^e, as coefficients from the constant term up."""
    p = [0] * (max(exps) + 1)
    for e in exps:
        p[e] += 1
    return p


def mul(a, b):
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            out[i + j] += x * y
    return out


def rem(p, d):
    """Long division by a monic d; returns the remainder's coefficients."""
    p = p[:]
    for i in range(len(p) - 1, len(d) - 2, -1):
        c = p[i]
        for j, y in enumerate(d):
            p[i - len(d) + 1 + j] -= c * y
    return (p + [0] * len(d))[: len(d) - 1]


D = [1, 1, 1]
R = {n: rem(poly(2 * n, n, 0), D) for n in range(1, 101)}
works = [n for n in R if R[n] == [0, 0]]
assert works == [n for n in range(1, 101) if n % 3]
assert all(R[n] == [3, 0] for n in range(3, 101, 3))
assert len(works) == 67 == 66 + 1 == 100 - 33 and 100 in works

# Solution 1
assert mul([1, 0, 1], [1, 0, 1]) == [1, 0, 2, 0, 1]                 # (x^2+1)^2 = x^4+2x^2+1
assert mul(D, [1, -1, 1]) == [1, 0, 1, 0, 1]                        # x^4+x^2+1
assert mul(D, [-1, 1]) == [-1, 0, 0, 1]                             # x^3-1
assert mul([-1, 0, 0, 1], [1, 0, 0, 1]) == [-1, 0, 0, 0, 0, 0, 1]   # x^6 = (x^3-1)(x^3+1)+1
assert rem(poly(3), D) == [1, 0] and rem(poly(6), D) == [1, 0]
assert all(rem(poly(n + 3), D) == rem(poly(n), D) for n in range(100))
assert 99 == 33 * 3 and 2 * 33 == 66

# Solution 2
assert 100 == 33 * 3 + 1 and 50 == 16 * 3 + 2
assert rem(poly(100), D) == rem(poly(1), D) and rem(poly(50), D) == rem(poly(2), D)
f = lambda x, n: x ** (2 * n) + x ** n + 1
assert f(10, 1) == 111 and f(10, 2) == 10101 == 91 * 111
assert f(10, 3) == 1001001 == 9018 * 111 + 3

# Traps
assert len(range(3, 101, 3)) == 33                                  # A: the ones that fail
assert len(range(1, 101, 3)) == 34 and range(1, 101, 3)[-1] == 100  # B: only 1, 4, 7, ..., 100
assert len(range(1, 101, 2)) == 50                                  # C: only odd n
assert sum(1 for n in range(1, 100) if n % 3) == 66                 # D: forgets 100

# Variant
D4 = [1, 1, 1, 1]
V = {n: rem(poly(3 * n, 2 * n, n, 0), D4) for n in range(1, 31)}
assert mul(D4, [-1, 1]) == [-1, 0, 0, 0, 1]
assert [e % 4 for e in (9, 6, 3)] == [1, 2, 3] and [e % 4 for e in (6, 4, 2)] == [2, 0, 2]
assert V[2] == [2, 0, 2] and V[4] == [4, 0, 0] and not any(V[1] + V[3])
assert [n for n in V if not any(V[n])] == list(range(1, 31, 2)) and len(range(1, 31, 2)) == 15

# Bank key and script shape
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c6-137':
                return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['choices'][q['correct_index']] == r'\(67\)' and q['correct_index'] == 4
N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(N['captions']) <= set(lines)
assert all(len(N['captions'].get(l, l)) <= 100 for l in lines)
print('ok: 67 (E), variant 15,', len(lines), 'lines')
