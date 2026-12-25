"""Checks for 2026-12-25-box-inside-a-box. Polynomials are coefficient lists, constant first."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def add(a, b):
    n = max(len(a), len(b))
    return [(a[i] if i < len(a) else 0) + (b[i] if i < len(b) else 0) for i in range(n)]


def mul(a, b):
    r = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            r[i + j] += x * y
    return r


def rem(a, d):
    """Remainder of a divided by the monic polynomial d."""
    a = a[:]
    while len(a) >= len(d):
        k = a[-1]
        for i in range(len(d)):
            a[len(a) - len(d) + i] -= k * d[i]
        a.pop()
    return a


def nest(b, c):
    p = [c, b, 1]
    return add(add(mul(p, p), [b * t for t in p]), [c])


def val(b, c, x):
    return x * x + b * x + c


R = range(-15, 16)
# the question, by real long division over a grid of (b, c)
hits = [(b, c) for b in R for c in R
        if not any(rem(nest(b, c), [c - 1, b, 1])) and not any(rem(nest(b, c), [c + 2, b, 1]))]
assert hits == [(1, -2)]
assert val(1, -2, 3) == 10
CHOICES = [2, 4, 10, 18, 20]
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-066':
                yield o
            for v in o.values():
                yield from find(v)
        elif isinstance(o, list):
            for v in o:
                yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert [int(c.strip('\\()')) for c in q['choices']] == CHOICES and CHOICES[q['correct_index']] == 10

for b in R:
    for c in R:
        # leftover rule: dividing p(p(x)) by p(x) - a leaves the plain number p(a)
        for a in range(-5, 6):
            assert rem(nest(b, c), [c - a, b, 1]) == [val(b, c, a), 0]
        # the written-out "mess" on screen
        assert nest(b, c) == [c * c + b * c + c, 2 * b * c + b * b, b * b + 2 * c + b, 2 * b, 1]
        # (1 + b + c) - (4 - 2b + c) = 3b - 3
        assert val(b, c, 1) == 1 + b + c and val(b, c, -2) == 4 - 2 * b + c
        assert val(b, c, 1) - val(b, c, -2) == 3 * b - 3
# 3b = 3 gives b = 1, then c = -2: the only real pair, not just the only one on the grid.

for u in range(-9, 10):  # the three pieces, u = the box
    assert u * u == (u - 1) * (u + 1) + 1 and u * u == (u + 2) * (u - 2) + 4
    for b in R:
        assert b * u == b * (u - 1) + b and b * u == b * (u + 2) - 2 * b

# solution 2 and the number check
assert all(val(1, -2, x) == (x - 1) * (x + 2) for x in R)
assert (3 - 1) * (3 + 2) == 10
assert val(1, -2, 10) == 9 * 12 == 108 and 10 - 1 == 9 and 10 + 2 == 12

# traps: zeros used -> value at 3
z = lambda r, s, x=3: (x - r) * (x - s)
assert z(-1, 2) == 4 * 1 == 4
assert z(1, 2) == 2 * 1 == 2
assert z(-1, -2) == 4 * 5 == 20
assert z(1, -2, 4) == 3 * 6 == 18

# variant: divisible by p(x) - 2, remainder 6 on division by p(x) - 4, find p(5)
v = [(b, c) for b in R for c in R
     if rem(nest(b, c), [c - 2, b, 1]) == [0, 0] and rem(nest(b, c), [c - 4, b, 1]) == [6, 0]]
assert v == [(-3, 2)]
assert val(-3, 2, 2) == 0 and val(-3, 2, 4) == 6 and 25 - 15 + 2 == val(-3, 2, 5) == 12
assert all(val(b, c, 4) - val(b, c, 2) == 12 + 2 * b for b in R for c in R)

# files
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and len(lines) == len(set(lines))
assert set(n['captions']) <= set(lines), set(n['captions']) - set(lines)
assert all(len(n['captions'].get(l, l)) <= 100 for l in lines)
m = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert m['title'] == n['title'] and len(m['title']) <= 60 and '0:00 The question' in m['description']
print('all checks pass,', len(lines), 'lines')
