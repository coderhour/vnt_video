"""Verify c1-389: factors of 10^6 that are perfect squares or perfect cubes (or both)."""
from math import isqrt


def is_square(n):
    return isqrt(n) ** 2 == n


def is_cube(n):
    r = round(n ** (1 / 3))
    return any((r + d) ** 3 == n for d in (-1, 0, 1))


def factors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def exps(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


N = 10 ** 6
F = factors(N)
sq = [d for d in F if is_square(d)]
cu = [d for d in F if is_cube(d)]
both = [d for d in F if is_square(d) and is_cube(d)]
either = [d for d in F if is_square(d) or is_cube(d)]

# question / answer
CHOICES = [9, 16, 21, 25, 29]
CORRECT_INDEX = 2
assert N == 10 * 10 * 10 * 10 * 10 * 10 == 1_000_000
assert len(either) == 21 == CHOICES[CORRECT_INDEX]

# Solution 1: six twos times six fives; 7 x 7 grid of factors
assert N == 2 ** 6 * 5 ** 6
assert len(F) == 49 == 7 * 7
assert all(set(range(7)) == {exps(d, p) for d in F} for p in (2, 5))
# squares: even counts 0,2,4,6 -> 4 x 4
assert all(is_square(d) == (exps(d, 2) % 2 == 0 and exps(d, 5) % 2 == 0) for d in F)
assert len(sq) == 16 == 4 * 4
# cubes: counts 0,3,6 -> 3 x 3
assert all(is_cube(d) == (exps(d, 2) % 3 == 0 and exps(d, 5) % 3 == 0) for d in F)
assert len(cu) == 9 == 3 * 3
# both: counts 0 or 6 -> 2 x 2; the four numbers
assert len(both) == 4 == 2 * 2
assert both == [1, 64, 15625, 1_000_000]
assert 2 ** 6 == 64 and 5 ** 6 == 15625
assert 16 + 9 - 4 == 21

# Solution 2: roots. square factor r*r <=> r divides 1000; cube r^3 <=> r divides 100; both r^6 <=> r divides 10
assert 1000 == 2 ** 3 * 5 ** 3 and 100 == 2 ** 2 * 5 ** 2 and 10 == 2 * 5
assert sorted(r * r for r in factors(1000)) == sq and len(factors(1000)) == 16 == 4 * 4
assert factors(100) == [1, 2, 4, 5, 10, 20, 25, 50, 100]
assert sorted(r ** 3 for r in factors(100)) == cu
assert factors(10) == [1, 2, 5, 10] and sorted(r ** 6 for r in factors(10)) == both
# root of a square factor is never above 1000 etc. (brute force over all roots)
assert [r for r in range(1, 1001) if N % (r * r) == 0] == factors(1000)
assert [r for r in range(1, 101) if N % (r ** 3) == 0] == factors(100)
# "both a square and a cube" <=> every count a multiple of six <=> sixth power
assert all((is_square(d) and is_cube(d)) == (exps(d, 2) % 6 == 0 and exps(d, 5) % 6 == 0) for d in F)

# Traps (the story told for each wrong choice)
assert len(cu) == 9 == CHOICES[0]           # A: cubes only
assert len(sq) == 16 == CHOICES[1]          # B: squares only
assert len(sq) + len(cu) == 25 == CHOICES[3]  # D: no overlap removed
assert len(sq) + len(cu) + len(both) == 29 == CHOICES[4]  # E: added the overlap instead of subtracting

# Variant: one billion = ten to the ninth = nine twos times nine fives
V = 10 ** 9
assert V == 2 ** 9 * 5 ** 9
VF = [2 ** a * 5 ** b for a in range(10) for b in range(10)]
assert all(V % d == 0 for d in VF) and len(VF) == 100
vsq = [d for d in VF if is_square(d)]
vcu = [d for d in VF if is_cube(d)]
vboth = [d for d in VF if is_square(d) and is_cube(d)]
vans = len([d for d in VF if is_square(d) or is_cube(d)])
assert len(vsq) == 25 == 5 * 5      # 0,2,4,6,8
assert len(vcu) == 16 == 4 * 4      # 0,3,6,9
assert len(vboth) == 4 == 2 * 2     # 0,6
assert vans == 25 + 16 - 4 == 37
VCHOICES = [16, 25, 37, 41, 45]
assert VCHOICES[2] == vans and len(set(VCHOICES)) == 5
# variant distractors mirror the traps: cubes only, squares only, no overlap, overlap added
assert VCHOICES == sorted([len(vcu), len(vsq), vans, len(vsq) + len(vcu), len(vsq) + len(vcu) + len(vboth)])

print("all checks pass: answer 21 (C); variant 37")
