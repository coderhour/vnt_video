"""Checks for 2026-12-28-divisors-sum-to-72 (amc_practice_amc10_number_theory_template:c1-136).

Divisor sum 72: how many n? Answer 5 (choice C). Variant: divisor sum 60 -> 3 numbers.
"""
import json
from itertools import combinations, combinations_with_replacement
from math import prod
from pathlib import Path


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def sigma(n):
    return sum(divisors(n))


def is_prime(p):
    return p > 1 and len(divisors(p)) == 2


def all_blocks(T):
    """[(value, p, k)] for 1 + p + ... + p^k <= T, k >= 1."""
    out = []
    for p in filter(is_prime, range(2, T)):
        k = 1
        while (v := sum(p ** i for i in range(k + 1))) <= T:
            out.append((v, p, k))
            k += 1
    return sorted(out)


def solve(T):
    """Block products equal to T with distinct primes -> {n: block values}."""
    bl = [b for b in all_blocks(T) if T % b[0] == 0]
    return {prod(p ** k for _, p, k in c): tuple(v for v, _, _ in c)
            for r in range(1, 5) for c in combinations(bl, r)
            if prod(b[0] for b in c) == T and len({b[1] for b in c}) == r}


# ---------- question ----------
brute = [n for n in range(1, 500) if sigma(n) == 72]
assert brute == [30, 46, 51, 55, 71]
assert all(sigma(n) > n for n in range(2, 500))  # so n < 72
assert [3, 4, 5, 6, 7][2] == len(brute)
qf = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json')
if qf.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c1-136':
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(qf.read_text()))
    assert q['correct_index'] == 2 and '72' in q['prompt'] and '5' in q['choices'][2]

# intro / examples
assert sigma(28) == 56
assert divisors(6) == [1, 2, 3, 6] and sigma(6) == 12
assert divisors(12) == [1, 2, 3, 4, 6, 12] and (1 + 2 + 4) * (1 + 3) == 7 * 4 == 28 == sigma(12)
assert sorted(a * b for a in (1, 2, 4) for b in (1, 3)) == divisors(12)

# ---------- blocks ----------
assert divisors(72) == [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72]
good = {v: p for v, p, k in all_blocks(72) if 72 % v == 0}
assert good == {3: 2, 4: 3, 6: 5, 8: 7, 12: 11, 18: 17, 24: 23, 72: 71}
assert set(divisors(72)) - set(good) == {1, 2, 9, 36}
assert not any(map(is_prime, (1, 8, 35)))
longer = [v for v, p, k in all_blocks(72) if k > 1]
assert longer == [7, 13, 15, 31, 31, 40, 57, 63]
assert all(72 % v for v in longer)
assert all(n % (p * p) for n in brute for p in (2, 3, 5, 7))

# ---------- builds ----------
assert solve(72) == {71: (72,), 46: (3, 24), 51: (4, 18), 55: (6, 12), 30: (3, 4, 6)}
assert (46, 51, 55, 30) == (2 * 23, 3 * 17, 5 * 11, 2 * 3 * 5)
# with repeats allowed, 3*3*8 is the only extra product of blocks
rep = [c for r in range(1, 5) for c in combinations_with_replacement(sorted(good), r) if prod(c) == 72]
assert sorted(rep) == sorted([(72,), (3, 24), (4, 18), (6, 12), (3, 4, 6), (3, 3, 8)])
assert min(prod(c) for c in combinations(good, 4)) == 3 * 4 * 6 * 8 == 576

# ---------- solution 2 ----------
assert [(a, 72 // a) for a in divisors(72) if 3 <= a < 72 / a] == [(3, 24), (4, 18), (6, 12), (8, 9)]
assert [c for c in combinations(divisors(72)[2:], 3) if prod(c) == 72] == [(3, 4, 6)]

# ---------- traps ----------
two = [n for n, b in solve(72).items() if len(b) == 2]
assert sorted(two) == [46, 51, 55] and len(two) == 3                 # A
assert len(set(brute) - {71}) == 4 and divisors(71) == [1, 71]        # B
assert 8 * 9 == 72 and 9 == 1 + 8 and len(brute) + 1 == 6             # D
assert 3 * 3 * 8 == 72 and 2 * 2 * 7 == 28 and sigma(28) == 56 and len(brute) + 2 == 7  # E

# ---------- variant ----------
assert [n for n in range(1, 500) if sigma(n) == 60] == [24, 38, 59]
assert [(v, p, k) for v, p, k in all_blocks(60) if 60 % v == 0] == [
    (3, 2, 1), (4, 3, 1), (6, 5, 1), (12, 11, 1), (15, 2, 3), (20, 19, 1), (30, 29, 1), (60, 59, 1)]
assert solve(60) == {59: (60,), 38: (3, 20), 24: (4, 15)}
assert 1 + 2 + 4 + 8 == 15 and 3 * 8 == 24 and 2 * 19 == 38
assert set(divisors(60)) - {3, 4, 6, 12, 15, 20, 30, 60} == {1, 2, 5, 10}
assert not is_prime(4) and not is_prime(9)

# ---------- script shape ----------
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('all checks pass:', brute, '; variant', sorted(solve(60)), ';', len(lines), 'lines')
