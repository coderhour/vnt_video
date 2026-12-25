"""Checks for 2026-12-25-four-roots-one-ratio (bank: amc_practice_amc10_mock_test_template:c3-009). Run from anywhere."""
import json
from itertools import combinations
from math import prod, sqrt, isclose
from pathlib import Path

near = lambda a, b: isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)


def blind(total, product):
    """No pairing trick: bisect the ratio k >= 1 numerically, rebuild the roots, return (roots, a, b)."""
    def roots(k):
        r = (product / k**6) ** 0.25
        return [r * k**i for i in range(4)]
    grid = [sum(roots(1 + i / 100)) for i in range(5000)]
    assert all(x < y for x, y in zip(grid, grid[1:]))  # the sum only grows with k >= 1: one solution
    lo, hi = 1.0, 1000.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if sum(roots(mid)) < total else (lo, mid)
    R = roots(lo)
    return R, sum(x * y for x, y in combinations(R, 2)), sum(prod(c) for c in combinations(R, 3))


def solve(total, product, pair, mid, n, w):
    R, a, b = blind(total, product)
    s, p, q, t = R
    assert 0 < s < p < q < t and near(sum(R), total) and near(prod(R), product)
    # Solution 1
    assert near(t, q * q / p) and near(s, p * p / q) and near(s * t, pair) and near(p * q, pair) and pair**2 == product
    assert near(t, q**3 / pair) and near(s, p**3 / pair)
    assert near(p + q, n) and near((p + q)**3, p**3 + q**3 + 3 * p * q * (p + q))
    assert (n**3 - 3 * pair * n) == pair * (total - n)
    assert near(sum(x * y for x in (p, q) for y in (s, t)), (p + q) * (s + t))
    # Solution 2
    y = q / mid
    assert mid**4 == product and all(near(u, v) for u, v in zip(R, (mid / y**3, mid / y, mid * y, mid * y**3)))
    assert near(y + 1 / y, w) and near(y**3 + 1 / y**3, w**3 - 3 * w) and near(q / p, y * y)
    assert w**3 - 2 * w == total // mid and total % mid == 0 and mid * w == n and mid * (w**3 - 3 * w) == total - n
    assert near(a, 2 * pair + n * (total - n)) and near(b, pair * total)
    # the polynomial really vanishes at the roots
    for x in R:
        assert abs(x**4 - total * x**3 + a * x * x - b * x + product) < 1e-6 * (1 + x**4)
    return R, round(a), round(b)


R, a, b = solve(63, 81, 9, 3, 9, 3)
assert (a, b) == (504, 567)
assert 9**3 - 27 * 9 == 9 * (63 - 9) and 9**3 - 18 * 9 == 729 - 162 == 567
assert [n for n in range(1, 64) if n**3 - 18 * n == 567] == [9]
assert 27 - 6 == 21 and 27 - 9 == 18 and 3 * 18 == 54
k = R[1] / R[0]
assert 6.8 < k < 7 and near(k + 1 / k, 7)  # "a little under seven"
assert near(R[1], (9 - 3 * sqrt(5)) / 2) and near(R[3], 27 + 12 * sqrt(5))

# traps
assert 9 * 54 == 486 and 486 + 9 == 495 and 486 + 63 == 549 and 9 * 63 == 567 and 486 + 18 == 504

# variant
_, va, vb = solve(112, 16, 4, 2, 8, 4)
assert va == 840 == 8 * 104 + 4 + 4 and 8 * 104 == 832 and 112 // 2 == 56 == 64 - 8

# bank
here = Path(__file__).resolve()
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c3-009' and 'prompt' in o:
                yield o
            for v in o.values():
                yield from walk(v)
        elif isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q['choices'][q['correct_index']] == r'\(504\)'
    assert [int(c[2:-2]) for c in q['choices']] == [486, 495, 504, 549, 567]

# script limits
nar = json.loads((here.parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)
assert all(len(nar['captions'].get(l, l)) <= 105 for l in lines)
meta = json.loads((here.parents[4] / 'videos' / here.parent.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '504' not in json.dumps({**meta, 'pinned_comment': ''})
print('all checks pass:', a, 'variant', va, 'lines', len(lines))
