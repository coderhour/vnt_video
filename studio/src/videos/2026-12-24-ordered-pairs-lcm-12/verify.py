"""Ordered pairs with lcm 12 (question c2-326): brute force + every number the narration states. Run: python3 verify.py"""
from math import lcm


def pairs(n):
    return [(a, b) for a in range(1, 3 * n) for b in range(1, 3 * n) if lcm(a, b) == n]


def grid(e):  # exponent pairs whose larger one is e
    return [(i, j) for i in range(e + 1) for j in range(e + 1) if max(i, j) == e]


P = pairs(12)
choices = [6, 9, 12, 15, 18]
assert choices.index(len(P)) == 3  # D
assert next(m for m in range(1, 99) if m % 3 == 0 and m % 4 == 0) == 12  # hook
assert (3, 4) in P and (4, 3) in P

# Solution 1: table and partners
F = [d for d in range(1, 13) if 12 % d == 0]
assert len(F) == 6 and 4 * 3 == 2 * 2 * 3 == 12
table = [[2 ** i * 3 ** j for i in range(3)] for j in range(2)]
assert table == [[1, 2, 4], [3, 6, 12]] and sorted(sum(table, [])) == F
part = {a: [b for x, b in P if x == a] for a in F}
for a in F:
    for b in F:
        assert ((a, b) in P) == ((a % 4 == 0 or b % 4 == 0) and (a % 3 == 0 or b % 3 == 0))
assert part[1] == part[2] == [12] and all(a % 4 and a % 3 for a in (1, 2))
assert part[4] == [3, 6, 12] and part[12] == F and part[3] == part[6] == [4, 12]
rows = [[len(part[d]) for d in r] for r in table]
assert rows == [[1, 1, 3], [2, 2, 6]] and [sum(r) for r in rows] == [5, 10] and 5 + 10 == 15

assert lcm(2, 2) == 2  # one two from each won't do

# Solution 2: one grid per prime
assert 4 == 2 ** 2 and 6 == 2 * 3 and lcm(4, 6) == 12
g2, g3 = grid(2), grid(1)
assert len(g2) == 3 + 3 - 1 == 5 and len(g3) == 3 == 2 * 2 - 1 and (0, 0) not in g3
assert {(2 ** i * 3 ** k, 2 ** j * 3 ** m) for i, j in g2 for k, m in g3} == set(P) and 5 * 3 == 15

# Traps, as spoken
assert len(F) == 6                                                    # A: the factors
assert len([p for p in P if p[0] % 4 == 0]) == 9 == 3 * 3             # B: only a may bring both twos
assert len([p for p in P if p[0] % 4 or p[1] % 4]) == 12 == 4 * 3     # C: the twos corner left out
assert (3 + 3) * 3 == 18 == 6 * 3                                     # E: that corner counted twice

# Variant: lcm 30, three primes
V = pairs(30)
assert 30 == 2 * 3 * 5 and len(V) == 27 == 3 * 3 * 3 == len(grid(1)) ** 3
print('ok: answer', len(P), 'variant', len(V))
