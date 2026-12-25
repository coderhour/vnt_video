"""Checks every number in narration.json / brief.md for amc10_mock_test c1-672."""
import json
from fractions import Fraction as F
from math import floor
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
H = F(1, 2)

def f(x):
    r = x - floor(x)
    return min(r, 1 - r)

def solve(k, lo=-30, hi=30):
    """All x with f(x) = x/k: exact root on each straight half-tooth."""
    out = set()
    for n in range(lo, hi):
        for x, a, b in ((F(k * n, k - 1), n, n + H), (F(k * (n + 1), k + 1), n + H, n + 1)):
            if a <= x <= b:
                assert f(x) == x / k
                out.add(x)
    return sorted(out)

def scan(k):
    """Independent count: exact zeros + sign changes of f(x) - x/k on a fine grid that holds every corner."""
    N = 2002 * (k + 1) * (k - 1)  # the grid 1/N holds every half-integer
    step = N // 1001
    lo, hi = -2 * N, (k // 2 + 3) * N
    pts = sorted(set(range(lo, hi, step)) | set(range(lo, hi, N // 2)))
    g = [f(F(p, N)) - F(p, N) / k for p in pts]
    return sum(v == 0 for v in g) + sum(a * b < 0 for a, b in zip(g, g[1:]))

s = solve(10)
assert s == sorted([F(10 * m, 9) for m in range(5)] + [F(10 * m, 11) for m in range(1, 6)])
assert len(s) == 10 == scan(10)
teeth = [sum(n <= x <= n + 1 for x in s) for n in range(-2, 8)]
assert teeth == [0, 1, 2, 2, 2, 2, 2, 0, 0, 0]  # x = 0 is also the edge of the tooth on its left
assert not any(x.denominator == 1 and x != 0 for x in s)  # no hit at a shared corner
assert F(9, 2) / 10 == F(9, 20) < H
assert f(F(23, 10)) == F(3, 10) and F(23, 10) / 10 == F(23, 100)
# solution 2: distances and ranges of m
for m in range(-9, 10):
    assert F(10 * m, 9) - m == F(m, 9) and m - F(10 * m, 11) == F(m, 11)
assert [m for m in range(-9, 10) if 0 <= F(m, 9) <= H] == [0, 1, 2, 3, 4]
assert [m for m in range(-9, 10) if 0 <= F(m, 11) <= H] == [0, 1, 2, 3, 4, 5]

v = solve(7)
assert v == [0, F(7, 8), F(7, 6), F(7, 4), F(7, 3), F(21, 8), F(7, 2)]
assert len(v) == 7 == scan(7)
assert [sum(n <= x <= n + 1 for x in v) for n in range(5)] == [2, 2, 2, 1, 0]

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
def walk(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-672': yield o
        for c in o.values(): yield from walk(c)
    elif isinstance(o, list):
        for c in o: yield from walk(c)
if bank.exists():
    q = next(walk(json.loads(bank.read_text())))
    assert q['choices'][q['correct_index']] == r'\(10\)'

scenes = json.loads((HERE / 'narration.json').read_text())['scenes']
lines = [l for sc in scenes for l in sc['lines']]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
print('ok', len(lines), 'lines; title', len(meta['title']))
if __name__ == '__main__':
    P = lambda x, y: (round(float(240 + 230 * x), 1), round(float(760 - 800 * y), 1))
    Q = lambda x, y: (round(float(240 + 330 * x), 1), round(float(760 - 800 * y), 1))
    for x in s: print('main', x, P(x, x / 10))
    for x in v: print('variant', x, Q(x, x / 7))
