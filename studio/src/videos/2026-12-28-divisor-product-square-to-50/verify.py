"""Checks for 2026-12-28-divisor-product-square-to-50.

Question amc_practice_amc10_number_theory_template:c1-640: how many n <= 50 have a perfect-square divisor product?
Answer 21 (choice C, correct_index 2). Variant: n <= 30, perfect cube -> 10.
"""
import json
from math import isqrt, prod
from pathlib import Path


def divisors(n):
    return [k for k in range(1, n + 1) if n % k == 0]


def d(n):
    return len(divisors(n))


def product(n):
    return prod(divisors(n))


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def is_square(x):
    return isqrt(x) ** 2 == x


def is_cube(x):
    lo, hi = 0, x
    while lo < hi:
        mid = (lo + hi + 1) // 2
        lo, hi = (mid, hi) if mid ** 3 <= x else (lo, mid - 1)
    return lo ** 3 == x


def rule(n, k):
    """Every exponent e*d/2 of the product is a multiple of k."""
    return all(e * d(n) % (2 * k) == 0 for e in factor(n).values())


# --- main question ---
SOL = [n for n in range(1, 51) if is_square(product(n))]
assert SOL == [n for n in range(1, 51) if rule(n, 2)]
CHOICES = [17, 19, 21, 23, 25]
assert len(SOL) == 21 == CHOICES[2]

# intro, asked
assert is_square(4) and product(4) == 8 and not is_square(8)
assert not is_square(6) and product(6) == 36 == 6 * 6

# sol1-pair, sol1-rule
for n in range(1, 51):
    assert product(n) ** 2 == n ** d(n)
assert divisors(12) == [1, 2, 3, 4, 6, 12] and product(12) == 12 ** 3 == 1728
assert divisors(16) == [1, 2, 4, 8, 16] and product(16) == 1024 == 32 * 32 == 2 ** 10 == 4 ** 5
assert factor(16) == {2: 4} and d(16) == 5 and 4 * 5 == 20

# sol1-shapes, sol1-rest: every n in 1..50 is in exactly one shape
shapes = {}
for n in range(1, 51):
    shapes.setdefault(tuple(sorted(factor(n).values(), reverse=True)), []).append(n)
PQ_EVEN, PQ_ODD = [6, 10, 14, 22, 26, 34, 38, 46], [15, 21, 33, 35, 39]
assert shapes == {
    (): [1],
    (1,): [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47],
    (2,): [4, 9, 25, 49],
    (1, 1): sorted(PQ_EVEN + PQ_ODD),
    (3,): [8, 27],
    (4,): [16],
    (3, 1): [24, 40],
    (1, 1, 1): [30, 42],
    (2, 1): [12, 18, 20, 28, 44, 45, 50],
    (5,): [32],
    (2, 2): [36],
    (4, 1): [48],
}
assert len(PQ_EVEN) == 8 and len(PQ_ODD) == 5
works = {(), (1, 1), (3,), (4,), (3, 1), (1, 1, 1)}
for shape, ns in shapes.items():
    assert all((n in SOL) == (shape in works) for n in ns), shape
assert (d(6), d(8), d(24), d(40), d(30), d(42)) == (4, 4, 8, 8, 8, 8)
assert (d(12), d(32), d(36), d(48)) == (6, 6, 9, 10)
assert factor(12) == {2: 2, 3: 1} and factor(48) == {2: 4, 3: 1}
assert 4 * 10 % 4 == 0 and 1 * 10 % 4 != 0
assert all(x % 4 for x in (1 * 2, 2 * 3, 1 * 6, 5 * 6, 2 * 9)) and not any(x % 4 for x in (1 * 4, 3 * 4, 1 * 8, 3 * 8))
assert product(1) == 1 == 1 * 1
assert 13 + 2 + 2 + 2 + 1 + 1 == 21

# sol2
four, eight = [n for n in range(1, 51) if d(n) == 4], [n for n in range(1, 51) if d(n) == 8]
assert len(four) == 15 and four == sorted(PQ_EVEN + PQ_ODD + [8, 27])
assert eight == [24, 30, 40, 42]
AUTO = [n for n in range(1, 51) if d(n) % 4 == 0]
assert AUTO == sorted(four + eight) and len(AUTO) == 19
assert next(n for n in range(1, 100) if d(n) == 12) == 60
assert all((d(n) % 2 == 1) == is_square(n) for n in range(1, 51))
assert not any(n in SOL for n in range(1, 51) if d(n) % 4 == 2)
squares = [n for n in range(1, 51) if is_square(n)]
assert all(product(n) == isqrt(n) ** d(n) for n in squares)
assert [n for n in squares if n in SOL] == [1, 16] == [k ** 4 for k in (1, 2)] and 3 ** 4 == 81 > 50

# traps
assert len(AUTO) == 19 == CHOICES[1] and set(SOL) - set(AUTO) == {1, 16}
assert 21 - len(eight) == 17 == CHOICES[0]
assert [n for n in range(1, 51) if n % 16 == 0] == [16, 32, 48]
assert not {32, 48} & set(SOL) and 21 + 2 == 23 == CHOICES[3]
assert (product(32), product(48)) == (2 ** 15, 2 ** 20 * 3 ** 5)
assert not {4, 9, 25, 49} & set(SOL) and 21 + 4 == 25 == CHOICES[4]
assert [product(n) for n in (4, 9, 25, 49)] == [8, 27, 125, 343]

# --- variant: n <= 30, perfect cube ---
VAR = [n for n in range(1, 31) if is_cube(product(n))]
assert VAR == [n for n in range(1, 31) if rule(n, 3)]
D3 = [n for n in range(1, 31) if d(n) % 3 == 0]
assert D3 == [4, 9, 12, 18, 20, 25, 28]
CUBES = [1, 8, 27]
assert [n for n in VAR if n not in D3] == CUBES == [n for n in range(1, 31) if is_cube(n)]
assert len(D3) == 7 and len(CUBES) == 3 and len(VAR) == 10
assert all(e * d(n) % 2 == 0 for n in range(1, 31) for e in factor(n).values())  # so 3 | e*d is enough
assert product(12) == 12 ** 3 and product(28) == 28 ** 3 and product(8) == 4 ** 3 and product(27) == 9 ** 3

# --- script limits ---
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58

print("all checks pass: answer 21 (C), variant 10")
