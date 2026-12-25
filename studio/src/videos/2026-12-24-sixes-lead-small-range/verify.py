"""c2-649: five positive whole numbers, mean 8, median 7, 6 the unique mode: smallest range 5. Variant mean 10, median 6, mode 5 -> 13."""
from collections import Counter
from itertools import combinations_with_replacement as cwr
def lists(mean, med, mode):
    out = []
    for a, b in cwr(range(1, med + 1), 2):
        for d in range(med, 5 * mean):
            e = 5 * mean - a - b - med - d
            if e < d: break
            L = (a, b, med, d, e); c = Counter(L)
            if c[mode] and all(c[mode] > v for k, v in c.items() if k != mode): out.append(L)
    return out
rng = lambda L: L[-1] - L[0]
A = lists(8, 7, 6); choices = [4, 5, 6, 7, 9]
assert min(map(rng, A)) == 5 and choices.index(5) == 1
assert [L for L in A if rng(L) == 5] == [(6, 6, 7, 10, 11)]
assert all(L[:3] == (6, 6, 7) and L[3] >= 8 and L[3] + L[4] == 21 for L in A)
assert 5 * 8 == 40 and 6 + 6 + 7 == 19 and 40 - 19 == 21 and 10 + 10 == 20 == 21 - 1
# solution 2: 5 below, split 5 above
assert [8 - v for v in (6, 6, 7)] == [2, 2, 1]
assert all((L[3] - 8) + (L[4] - 8) == 5 for L in A)
assert all(L[4] - 8 >= 4 for L in A if L != (6, 6, 7, 10, 11))
# traps
assert (6, 6, 7, 9, 12) in A and rng((6, 6, 7, 9, 12)) == 6
assert 6 + 9 == 15 and 21 - 15 == 6 and sorted([6, 6, 7, 15, 6])[2] == 6 and sorted([6, 6, 7, 15, 6]).count(6) == 3
assert 10 - 6 == 4
# variant
B = lists(10, 6, 5)
assert min(map(rng, B)) == 13 and [L for L in B if rng(L) == 13] == [(5, 5, 6, 16, 18)]
assert 5 + 5 + 6 == 16 and 50 - 16 == 34 == 17 + 17 == 16 + 18 and (5, 5, 6, 17, 17) not in B
assert all(L[:3] == (5, 5, 6) for L in B)
print("OK 5, variant 13")
