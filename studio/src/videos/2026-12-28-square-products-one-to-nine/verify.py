"""Verify 2026-12-28-square-products-one-to-nine.

Question (amc_practice_amc10_counting_template:c5-021): how many subsets of {1,...,9} (empty set counts)
have a perfect-square product?  Bank: correct_index 2 -> 32.  Variant: {1,...,14} -> 256.
"""
import json
from itertools import combinations
from math import isqrt, prod
from pathlib import Path

CHOICES = [16, 31, 32, 64, 128]


def is_sq(n):
    return isqrt(n) ** 2 == n


def subsets(xs):
    xs = list(xs)
    return [s for r in range(len(xs) + 1) for s in combinations(xs, r)]


def squares(xs):
    return [s for s in subsets(xs) if is_sq(prod(s))]


def exp(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


def lights(s, primes=(2, 3, 5, 7)):
    return {p for p in primes if sum(exp(k, p) for k in s) % 2}


# --- main question, real products
sq = squares(range(1, 10))
assert len(sq) == 32 == CHOICES[2] and () in sq and (1,) in sq
assert not any(7 in s or 5 in s for s in sq)            # hook; five and seven always stay out
assert all((not lights(s)) == is_sq(prod(s)) for s in subsets(range(1, 10)))
assert 2 * 3 * 6 == 36 == 6 * 6 == 2 * 2 * 3 * 3

# --- solution 1
P, free = [2, 3, 5, 7], [1, 4, 6, 8, 9]
assert sorted(P + free) == list(range(1, 10))
assert all(lights([p]) == {p} for p in P)
assert not any(k % 5 == 0 or k % 7 == 0 for k in free)
built = {tuple(sorted(s + tuple(lights(s)))) for s in subsets(free)}
assert built == set(sq) and 2 ** len(free) == 32
assert lights([6]) == {2, 3} and exp(8, 2) == 3 and lights([6, 8]) == {3}
assert 6 * 8 * 3 == 144 == 12 ** 2

# --- solution 2
assert all(is_sq(k) and not lights([k]) for k in (1, 4, 9)) and len(subsets([1, 4, 9])) == 8
rest = [2, 3, 6, 8]
assert [k for k in rest if 3 in lights([k])] == [3, 6]
assert [k for k in rest if 2 in lights([k])] == [2, 6, 8]
assert squares(rest) == [(), (2, 8), (2, 3, 6), (3, 6, 8)]
assert 2 * 8 == 16 and 3 * 6 * 2 == 36 and 3 * 6 * 8 == 144 and 4 * 8 == 32

# --- traps
assert len(sq) - 1 == 31                                                     # B: no empty set
assert len(squares(range(2, 10))) == 16 == 2 ** 4                            # A: forgot the number 1
assert sum(not lights(s, (2, 3, 5)) for s in subsets(range(1, 10))) == 64 == 2 ** 6    # D: seven free
assert sum(not lights(s, (2, 3)) for s in subsets(range(1, 10))) == 128 == 2 ** 7      # E: five and seven free
assert [k for k in range(1, 10) if 5 in lights([k])] == [5]
assert [k for k in range(1, 10) if 7 in lights([k])] == [7]

# --- variant 1..14
vp = [p for p in range(2, 15) if all(p % q for q in range(2, p))]
assert vp == [2, 3, 5, 7, 11, 13]
assert [k for k in range(1, 15) if k not in vp] == [1, 4, 6, 8, 9, 10, 12, 14]
assert len(squares(range(1, 15))) == 256 == 2 ** 8 and 256 not in CHOICES

# --- script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 58
print("answer 32 (C), variant 256: all checks passed")
