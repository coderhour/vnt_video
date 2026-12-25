"""Checks every number in narration.json / brief.md. No files are read, so it runs from any directory."""
from itertools import product
from math import gcd


def sq(m):
    return {r * r % m for r in range(m)}


# the question, brute force
N, P = 2024, (8, 11, 23)
R = sq(N)
assert 8 * 11 * 23 == N and len(R) == 216
choices = [144, 192, 216, 288, 432]
assert choices[2] == len(R)
assert {n * n % N for n in range(5 * N)} == R
# hook, asked
assert 2 not in R and 2 not in sq(8)
assert 46**2 == 2116 and 2116 - N == 92 and 92 in R
assert tuple(92 % p for p in P) == (4, 4, 0)


# solution 1
def code(n):
    return tuple(n % p for p in P)


assert len({code(n) for n in range(N)}) == N == len(list(product(*map(range, P))))
assert [r * r % 8 for r in range(8)] == [0, 1, 4, 1, 0, 1, 4, 1]
assert [r * r % 11 for r in range(11)] == [0, 1, 4, 9, 5, 3, 3, 5, 9, 4, 1]
l23 = [r * r % 23 for r in range(12)]
assert l23 == [0, 1, 4, 9, 16, 2, 13, 3, 18, 12, 8, 6] and set(l23) == sq(23) and len(set(l23)) == 12
assert all(r * r % p == (p - r) ** 2 % p for p in (11, 23) for r in range(1, p))
assert code(69) == (5, 3, 0) and code(69**2) == (1, 9, 0) and 69**2 == 4761 == 2 * N + 713 and code(713) == (1, 9, 0)
assert {code(r) for r in R} == set(product(sq(8), sq(11), sq(23)))
assert 3 * 6 == 18 and 18 * 12 == 216

# solution 2: three filters
f1 = [n for n in range(N) if n % 8 in (0, 1, 4)]
assert N // 8 == 253 == 23 * 11 and len(f1) == 3 * 253 == 759
assert [8 * i % 11 for i in range(11)] == [0, 8, 5, 2, 10, 7, 4, 1, 9, 6, 3]
f2 = [n for n in f1 if n % 11 in sq(11)]
for s in (0, 1, 4):
    lst = [n for n in f2 if n % 8 == s]
    assert len(lst) == 23 * 6 == 138
    for b in range(0, 253, 11):
        assert sum((s + 8 * i) % 11 in sq(11) for i in range(b, b + 11)) == 6
assert len(f2) == 414 == 3 * 138 == 18 * 23
starts = {n % 88 for n in f2}
assert starts == {n for n in f2 if n < 88} and len(starts) == 18
f3 = [n for n in f2 if n % 23 in sq(23)]
for s in starts:
    lst = [n for n in f2 if n % 88 == s]
    assert len(lst) == 23 and len({n % 23 for n in lst}) == 23 and sum(n in f3 for n in lst) == 12
assert set(f3) == R and N // 88 == 23
assert sorted(starts) == [0, 1, 4, 9, 12, 16, 20, 25, 33, 36, 44, 48, 49, 56, 60, 64, 80, 81]

# traps
assert 6 * 12 == 72 and 2 * 72 == 144 and 4 * 72 == 288 and 2 * 216 == 432
assert 192 % 72 != 0 and 2 * 72 < 192 < 3 * 72
assert all(c % 72 == 0 for c in choices if c != 192)

# variant
assert 7 * 11 * 13 == 1001 and (len(sq(7)), len(sq(11)), len(sq(13))) == (4, 6, 7)
assert len(sq(1001)) == 168 == 4 * 6 * 7
assert sq(7) == {0, 1, 4, 2} and sq(13) == {0, 1, 4, 9, 3, 12, 10}
assert gcd(8, 11) == gcd(8, 23) == gcd(11, 23) == 1
print("all checks pass")
