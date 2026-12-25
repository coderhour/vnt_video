"""Verify 2026-12-24-cubes-in-12-factorial: perfect cubes dividing 12!. Choices 4, 6, 8, 9, 12; correct_index 2."""
from itertools import product
from math import factorial
def v(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
def roots(n):                                                   # every r with r^3 | n
    out, r = [], 1
    while r**3 <= n:
        if n % r**3 == 0: out.append(r)
        r += 1
    return out
F, CH = factorial(12), [4, 6, 8, 9, 12]
assert 400_000_000 < F < 500_000_000
assert len(roots(F)) == CH[2] == 8
# solution 1
assert {n: v(n, 2) for n in range(1, 13) if v(n, 2)} == {2: 1, 4: 2, 6: 1, 8: 3, 10: 1, 12: 2} and 1 + 2 + 1 + 3 + 1 + 2 == 10 == v(F, 2)
assert {n: v(n, 3) for n in range(1, 13) if v(n, 3)} == {3: 1, 6: 1, 9: 2, 12: 1} and v(F, 3) == 5
assert [n for n in range(1, 13) if n % 5 == 0] == [5, 10] and (v(F, 5), v(F, 7), v(F, 11)) == (2, 1, 1)
assert F == 2**10 * 3**5 * 5**2 * 7 * 11
opts = lambda k: list(range(0, k + 1, 3))
assert opts(10) == [0, 3, 6, 9] and opts(5) == [0, 3] and opts(2) == opts(1) == [0] and 4 * 2 == 8
assert sorted(2**a * 3**b for a, b in product(opts(10), opts(5))) == sorted(r**3 for r in roots(F))
# solution 2
assert 3 * 3 <= v(F, 2) < 3 * 4 and 3 * 1 <= v(F, 3) < 3 * 2 and all(3 * 1 > v(F, p) for p in (5, 7, 11))
assert 2**3 * 3 == 24 and roots(F) == [d for d in range(1, 25) if 24 % d == 0] == [1, 2, 3, 4, 6, 8, 12, 24]
# traps
assert len(opts(10)) == CH[0] and F % 27 == 0
assert len(opts(10)) * len([0, 3, 6]) == CH[4]
evens = len(range(2, 13, 2)); assert evens == 6 and len(opts(evens)) == 3 and 3 * len(opts(5)) == CH[1]
assert len(roots(F)) + 1 == CH[3] and F % 125 and 5**3 == 125
# variant
G = factorial(16)
assert v(14, 2) == 1 and v(16, 2) == 4 and v(G, 2) == 15 and v(13, 2) == v(15, 2) == 0
assert (v(G, 3), v(G, 5), v(G, 7), v(G, 11), v(G, 13)) == (6, 3, 2, 1, 1)
assert opts(15) == [0, 3, 6, 9, 12, 15] and opts(6) == [0, 3, 6] and opts(3) == [0, 3]
assert len(roots(G)) == 6 * 3 * 2 == 36
print('ok: 8 (C), variant 36')
