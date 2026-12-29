"""6 identical pencils to 4 students, none allowed: 84 (C)."""
from itertools import product, combinations
from math import comb
CH = [10, 56, 84, 126, 4096]; IDX = 2
S = lambda n, k: [t for t in product(range(n + 1), repeat=k) if sum(t) == n]
A = S(6, 4); assert len(A) == CH[IDX] == 84 and (6, 0, 0, 0) in A and (0, 0, 0, 6) in A
# rows of 6 pencils + 3 dividers match the sharings one to one
def read(bars, spots):
    e = (-1,) + bars + (spots,); return tuple(b - a - 1 for a, b in zip(e, e[1:]))
rows = [read(b, 9) for b in combinations(range(9), 3)]
assert sorted(rows) == sorted(A) and len(set(rows)) == 84
row = "PP|P||PPP"; assert len(row) == 9 and read(tuple(i for i, c in enumerate(row) if c == '|'), 9) == (2, 1, 0, 3)
assert 9 * 8 * 7 == 504 and 3 * 2 * 1 == 6 and 504 // 6 == 84
# solution 2: two pairs
assert len(S(2, 2)) == 3 and all(len(S(n, 2)) == n + 1 for n in range(7))
T = [sum(a + b == f for a, b, c, d in A) for f in range(7)]
assert T == [(f + 1) * (7 - f) for f in range(7)] == [7, 12, 15, 16, 15, 12, 7] and sum(T) == 84
# traps
assert sum(min(t) >= 1 for t in A) == CH[0] == 10
assert comb(8, 3) == CH[1] == 56 and 6 + 3 == 9
assert comb(9, 4) == CH[3] == 126
assert 4 ** 6 == len(list(product(range(4), repeat=6))) == CH[4] == 4096
from collections import Counter
N = Counter(tuple(p.count(k) for k in range(4)) for p in product(range(4), repeat=6))  # different pencils per sharing
assert len(N) == 84 and sum(v == 1 for v in N.values()) == 4 and sum(v >= 6 for v in N.values()) == 80  # "most sharings", not each
assert [(f + 1, 7 - f) for f in range(7)][4:] == [(5, 3), (6, 2), (7, 1)]  # mirrored rows, front ways first
# variant: 7 erasers, 3 students
B = S(7, 3); assert len(B) == 36 == 9 * 8 // 2 and 7 + 2 == 9
assert [sum(t[0] == k for t in B) for k in range(8)] == [8, 7, 6, 5, 4, 3, 2, 1]
print("OK 84 (C), variant 36")
