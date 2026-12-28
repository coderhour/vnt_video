"""Verify 2026-12-28-2310-abc-one-allowed (bank amc_practice_amc10_number_theory_template:c1-039).

2310 = a*b*c, positive integers, a < b < c (so 1 is allowed, once). Choices A 40, B 41, C 81, D 120, E 243.
"""
import json
from itertools import permutations, product
from math import prod
from pathlib import Path

N, CHOICES, CORRECT = 2310, [40, 41, 81, 120, 243], 0


def ordered(n):
    ds = [d for d in range(1, n + 1) if n % d == 0]
    return [(a, b, n // a // b) for a in ds for b in ds if n // a % b == 0]


def omega(x):
    return sum(x % p == 0 for p in (2, 3, 5, 7, 11, 13))


def shape(t):
    return tuple(sorted(map(omega, t), reverse=True))


# --- question
assert N // 10 == 231 == 3 * 77 and 77 == 7 * 11 and prod([2, 3, 5, 7, 11]) == N
assert 5 * 7 * 11 == 385 and 2 * 3 * 385 == N
trip = ordered(N)
ways = [t for t in trip if t[0] < t[1] < t[2]]
assert len(ways) == 40 == CHOICES[CORRECT]

# --- solution 1: with a one / without
with1 = [t for t in ways if 1 in t]
without = [t for t in ways if 1 not in t]
assert all(t.count(1) == 1 and t[0] == 1 for t in with1)
assert len(with1) == 15 == 2 * 2 * 2 * 2 - 1
assert all(1 < t[1] < t[2] for t in with1)
assert len(without) == 25 and len(without) > len(with1)      # opening guess: without wins
assert {shape(t) for t in without} == {(3, 1, 1), (2, 2, 1)}
assert sum(shape(t) == (3, 1, 1) for t in without) == 10 == 5 * 4 // 2
assert sum(shape(t) == (2, 2, 1) for t in without) == 15 == 5 * 3
assert 10 + 15 == 25 and 25 + 15 == 40

# --- solution 2: primes pick boxes
boxes = set()
for pick in product(range(3), repeat=5):
    boxes.add(tuple(prod(p for p, b in zip((2, 3, 5, 7, 11), pick) if b == i) for i in range(3)))
assert len(boxes) == 243 == 3 ** 5 == len(trip) and boxes == set(trip)
repeats = [t for t in trip if len(set(t)) < 3]
assert sorted(repeats) == sorted({(1, 1, N), (1, N, 1), (N, 1, 1)})   # the only repeats: two ones, 3 orders
assert 243 - 3 == 240 and 240 // 6 == 40 and len(set(permutations((2, 3, 385)))) == 6
assert all(sum(tuple(sorted(p)) == p for p in permutations(t)) == 1 for t in ways)

# --- traps
assert CHOICES[1] == len([t for t in trip if t[0] <= t[1] <= t[2]])   # B: also counts 1 x 1 x 2310
assert CHOICES[2] == 243 // 3                                         # C: divided by the 3 boxes
assert CHOICES[3] == 240 // 2                                         # D: two orders instead of six
assert CHOICES[4] == 243                                              # E: stopped at the boxes

# --- variant: 210
V = 2 * 3 * 5 * 7
vt = ordered(V)
vw = [t for t in vt if t[0] < t[1] < t[2]]
assert V == 210 and len(vt) == 81 == 3 * 3 * 3 * 3 and 81 - 3 == 78 and 78 // 6 == 13 == len(vw)
assert sum(1 in t for t in vw) == 7 == 2 * 2 * 2 - 1
assert [shape(t) for t in vw if 1 not in t] == [(2, 1, 1)] * 6 and 4 * 3 // 2 == 6

# --- script limits
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("all checks pass: 40 (A) = 15 + 25 = 240 / 6; variant 210 -> 13;", len(lines), "lines")
