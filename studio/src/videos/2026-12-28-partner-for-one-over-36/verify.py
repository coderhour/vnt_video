"""Verify: ordered pairs (a, b) of positive integers with 1/a + 1/b = 3/100.
Bank: amc_practice_amc10_mixed_template:c1-080, correct_index 1 -> 12."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path


def solve(N):
    """Brute force. The other number is N*a/(3a-N), so a is at most N + N*N."""
    sols = []
    for a in range(1, N * N + N + 1):
        den = 3 * a - N
        if den > 0 and N * a % den == 0:
            sols.append((a, N * a // den))
    assert all(F(1, a) + F(1, b) == F(3, N) for a, b in sols)
    return sols


CHOICES = [6, 12, 13, 24, 25]
N, T = 100, F(3, 100)
sols = solve(N)
assert len(sols) == 12 == CHOICES[1]

# hook: 36 has a partner, 37 has none
assert (36, 450) in sols and not any(a == 37 for a, _ in sols)
assert 3 * 36 - N == 8 == 2 ** 3 and 3 * 37 - N == 11 and 10000 % 11 != 0

# bound
assert F(1, 33) > T > F(1, 34) and min(min(p) for p in sols) == 34

# clearing the fractions and the rectangle
for a, b in sols:
    assert 100 * b + 100 * a == 3 * a * b
    assert 3 * a * 3 * b == 100 * 3 * a + 100 * 3 * b
    assert (3 * a - 100) * (3 * b - 100) == 100 ** 2 == 10000

# factor 1 fails, 2 x 5000 works
assert (1 + 100) % 3 != 0
assert 2 * 5000 == 10000 and 2 + 100 == 102 == 3 * 34 and 5000 + 100 == 5100 == 3 * 1700
assert (34, 1700) in sols

# remainders: a good factor leaves 2, and only remainder 2 works for its partner
assert 100 % 3 == 1 and 10000 % 3 == 1 and 2 % 3 == 2 and 5 % 3 == 2
assert [r for r in range(3) if (r + 100) % 3 == 0] == [2]
assert [r for r in range(3) if 2 * r % 3 == 1] == [2]

# divisors 2^i 5^j
exps = list(product(range(5), repeat=2))
divs = {2 ** i * 5 ** j for i, j in exps}
assert 10000 == 2 ** 4 * 5 ** 4 and divs == {d for d in range(1, 10001) if 10000 % d == 0} and len(divs) == 25
assert all((2 ** i * 5 ** j) % 3 == (2 if (i + j) % 2 else 1) for i, j in exps)
good = [d for d in divs if d % 3 == 2]
assert sorted(((d + 100) // 3, (10000 // d + 100) // 3) for d in good) == sorted(sols)

# solution 1 count
assert len([i for i in range(5) if i % 2 == 0]) == 3 and len([i for i in range(5) if i % 2]) == 2
assert sum(i % 2 == 0 and j % 2 == 1 for i, j in exps) == 6 == 3 * 2
assert sum(i % 2 == 1 and j % 2 == 0 for i, j in exps) == 6 == 2 * 3

# solution 2 count: powers of two 0-1 and 2-3 pair up, power 4 is left over
assert sum(i < 4 for i, _ in exps) == 20 and sum(i < 4 and (i + j) % 2 for i, j in exps) == 10
assert [j for j in range(5) if (4 + j) % 2] == [1, 3] and 10 + 2 == 12

# wrong choices
assert len({tuple(sorted(p)) for p in sols}) == 6 == CHOICES[0]     # A: order ignored
assert all(a != b for a, b in sols) and 100 % 3 == 1                # a = b needs factor 100, remainder 1
assert sum(d % 3 == 1 for d in divs) == 13 == CHOICES[2]            # C: the bad factors
assert 2 * 12 == 24 == CHOICES[3]                                   # D: doubled for order
assert len(divs) == 25 == CHOICES[4]                                # E: every divisor

# variant: 3/50, where the remainder rule flips
vs = solve(50)
assert len(vs) == 8 == 2 * 3 + 1 * 2
assert F(1, 16) > F(3, 50) > F(1, 17) and min(min(p) for p in vs) == 17
assert 50 ** 2 == 2500 == 2 ** 2 * 5 ** 4 and 50 % 3 == 2
assert all((3 * a - 50) * (3 * b - 50) == 2500 and (3 * a - 50) % 3 == 1 for a, b in vs)
vex = list(product(range(3), range(5)))
assert sum(i % 2 == 0 and j % 2 == 0 for i, j in vex) == 6 and sum(i % 2 == 1 and j % 2 == 1 for i, j in vex) == 2
assert (17, 850) in vs and F(1, 17) + F(1, 850) == F(51, 850) == F(3, 50)

# script limits, and every caption override belongs to a real line
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks pass: 12 ordered pairs; variant 8;", len(lines), "lines")
