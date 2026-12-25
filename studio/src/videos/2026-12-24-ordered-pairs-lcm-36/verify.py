"""Ordered pairs with lcm 36 (question c1-385): brute force + every number the narration states. Run: python3 verify.py"""
from math import lcm


def pairs(n):
    return [(a, b) for a in range(1, 3 * n) for b in range(1, 3 * n) if lcm(a, b) == n]


def grid(e):  # exponent pairs whose larger one is e
    return [(i, j) for i in range(e + 1) for j in range(e + 1) if max(i, j) == e]


P = pairs(36)
choices = [9, 16, 25, 36, 81]
assert choices.index(len(P)) == 2  # C
assert next(m for m in range(1, 99) if m % 4 == 0 and m % 9 == 0) == 36  # skip-counters by 4 and 9
assert (4, 9) in P and (9, 4) in P

# Solution 1: table and partners
F = [d for d in range(1, 37) if 36 % d == 0]
assert len(F) == 9 and 4 * 9 == 2 * 2 * 3 * 3 == 36
table = [[2 ** i * 3 ** j for i in range(3)] for j in range(3)]
assert table == [[1, 2, 4], [3, 6, 12], [9, 18, 36]] and sorted(sum(table, [])) == F
part = {a: [b for x, b in P if x == a] for a in F}
for a in F:
    for b in F:
        assert ((a, b) in P) == ((a % 4 == 0 or b % 4 == 0) and (a % 9 == 0 or b % 9 == 0))
assert part[6] == [36] and part[4] == part[12] == [9, 18, 36] and part[36] == F
assert all(part[a] == [36] and a % 4 and a % 9 for a in (1, 2, 3, 6))
assert part[9] == part[18] == [4, 12, 36] and 12 % 9 and 4 % 9
rows = [[len(part[d]) for d in r] for r in table]
assert rows == [[1, 1, 3], [1, 1, 3], [3, 3, 9]] and [sum(r) for r in rows] == [5, 5, 15] and 5 + 5 + 15 == 25

assert lcm(2, 2) == 2  # one two from each won't do

# Solution 2: one grid per prime
assert 4 == 2 ** 2 and 18 == 2 * 3 ** 2 and lcm(4, 18) == 36
g = grid(2)
assert len(g) == 3 + 3 - 1 == 5 and len([c for c in g if c[0] == 2]) == len([c for c in g if c[1] == 2]) == 3
assert {(2 ** i * 3 ** k, 2 ** j * 3 ** m) for i, j in g for k, m in g} == set(P) and 5 * 5 == 25

# Traps, as spoken
assert len(F) == 9                                              # A: the factors
assert len([c for c in g if c != (2, 2)]) ** 2 == 16 == 4 * 4   # B: both corners left out
assert (3 + 3) ** 2 == 36 == 6 * 6                              # D: each corner counted twice
assert len(F) ** 2 == 81 and lcm(1, 1) == 1                     # E: every pair of factors, even 1 and 1

# Variant: lcm 24
V = pairs(24)
assert 24 == 8 * 3 == 2 ** 3 * 3 and len(V) == 21 == 7 * 3
assert sum(max(i, j) < 3 for i in range(4) for j in range(4)) == 9 and lcm(8, 3) == 24
assert len(grid(3)) == 7 == 4 * 4 - 3 * 3 and len(grid(1)) == 3 == 2 * 2 - 1
print('ok: answer', len(P), 'variant', len(V))
