"""c1-858: fewest picks from 1..50 that force a multiple of 3 or 5. Variant: 1..40, multiple of 2 or 7."""
CH = [24, 27, 28, 34, 41]; IDX = 2
def split(N, a, b):
    hit = [n for n in range(1, N+1) if n % a == 0 or n % b == 0]
    return hit, [n for n in range(1, N+1) if n not in hit]
def fewest(N, a, b):
    """smallest k such that every k-subset has a hit: a k-subset with no hit exists exactly when k misses exist"""
    miss = split(N, a, b)[1]
    return next(k for k in range(1, N+1) if len(miss[:k]) < k)
# the same rule checked against full enumeration on small boards
from itertools import combinations
for N in range(5, 13):
    k = next(k for k in range(1, N+1) if all(any(n % 3 == 0 or n % 5 == 0 for n in c) for c in combinations(range(1, N+1), k)))
    assert k == fewest(N, 3, 5)
hit, miss = split(50, 3, 5); ans = fewest(50, 3, 5); assert ans == CH[IDX] == 28
m3 = [n for n in range(1, 51) if n % 3 == 0]; m5 = [n for n in range(1, 51) if n % 5 == 0]
assert len(m3) == 16 and m3[-1] == 48 and len(m5) == 10 and m5[-1] == 50
assert [n for n in m3 if n in m5] == [15, 30, 45] and len(hit) == 16 + 10 - 3 == 23 and len(miss) == 50 - 23 == 27
# solution 2
assert [n for n in miss if n <= 15] == [1, 2, 4, 7, 8, 11, 13, 14]
assert all((n in miss) == (n + 15 in miss) for n in range(1, 36))
assert len([n for n in miss if n <= 45]) == 3*8 == 24 and [n for n in miss if n > 45] == [46, 47, 49] and {48, 50} <= set(hit)
# traps
assert len(miss) == CH[1] and len(hit) + 1 == CH[0]
assert 50 - len(m3) == CH[3] and 50 - len(m5) == 40 and 40 + 1 == CH[4]
# variant
h, w = split(40, 2, 7); v = fewest(40, 2, 7)
assert 40//2 == 20 and 40//7 == 5 and [n for n in range(1, 41) if n % 14 == 0] == [14, 28]
assert len(h) == 20 + 5 - 2 == 23 and len(w) == 17 and v == 18
print('answer', ans, 'variant', v)
