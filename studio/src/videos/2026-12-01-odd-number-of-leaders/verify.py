"""Verify amc_practice_amc10_counting_template:c2-068 (odd number of leaders among 10 runners)."""
from fractions import Fraction as F
from itertools import permutations
from math import factorial


def leaders(p):
    best, n = -1, 0
    for h in p:
        if h > best:
            best, n = h, n + 1
    return n


def dist(n):
    """Exact distribution of the leader count over all n! orders (Stirling numbers of the first kind)."""
    c = [1]  # n = 0
    for k in range(1, n + 1):
        # inserting runner k-th from the left in a random spot: new last runner is a leader w.p. 1/k
        new = [0] * (len(c) + 1)
        for j, v in enumerate(c):
            new[j] += v * (k - 1)
            new[j + 1] += v
        c = new
    return c  # c[j] = number of orders with j leaders


# 1. Main answer: brute force all 10! orders.
cnt = [0] * 11
for p in permutations(range(10)):
    cnt[leaders(p)] += 1
assert sum(cnt) == factorial(10) == 3628800
assert cnt == dist(10), (cnt, dist(10))
odd = sum(cnt[1::2])
P = F(odd, factorial(10))
assert P == F(1, 2)
choices = [F(2, 5), F(9, 20), F(1, 2), F(11, 20), F(3, 5)]
assert choices.index(P) == 2  # correct_index 2 = C

# 2. Hook fact: the most likely leader count for 10 runners is 3; exactly one leader is 1/10.
assert max(range(11), key=lambda j: cnt[j]) == 3
assert F(cnt[1], factorial(10)) == F(1, 10)
print("10 runners leader counts:", cnt[1:])

# 3. Solution 1 small cases.
assert dist(2) == [0, 1, 1]
d3 = {p: leaders(p) for p in permutations((1, 2, 3))}
assert d3 == {(1, 2, 3): 3, (1, 3, 2): 2, (2, 1, 3): 2, (2, 3, 1): 2, (3, 1, 2): 1, (3, 2, 1): 1}
assert dist(3) == [0, 2, 3, 1]
assert dist(4) == [0, 6, 11, 6, 1] and 6 + 6 == 12 == 24 // 2
for n in range(2, 11):
    assert 2 * sum(dist(n)[1::2]) == factorial(n)

# 4. Solution 2: swapping the first two changes the count by exactly 1 (all orders, n = 2..8),
#    the taller of the two is a leader both times, later runners unchanged, and swap twice = identity.
for n in range(2, 9):
    for p in permutations(range(n)):
        q = (p[1], p[0]) + p[2:]
        assert abs(leaders(p) - leaders(q)) == 1
        assert (q[1], q[0]) + q[2:] == p
        def flags(r):
            best, out = -1, []
            for h in r:
                out.append(h > best)
                best = max(best, h)
            return out
        fp, fq = flags(p), flags(q)
        assert fp[2:] == fq[2:]
        taller = max(p[0], p[1])
        assert fp[p.index(taller)] and fq[q.index(taller)]

# 5. On-screen example order (heights 1..10): 4 leaders -> swap -> 3 leaders.
ex = (4, 7, 2, 9, 1, 10, 3, 8, 5, 6)
assert leaders(ex) == 4 and [h for i, h in enumerate(ex) if h > max(ex[:i], default=0)] == [4, 7, 9, 10]
ex2 = (7, 4) + ex[2:]
assert leaders(ex2) == 3
hook = (5, 8, 2, 7, 10, 3, 1, 9, 4, 6)
assert [h for i, h in enumerate(hook) if h > max(hook[:i], default=0)] == [5, 8, 10]

# 6. Trap stories: uniform 1..5 guess -> odd 3/5, even 2/5; D/B are 1/2 +- 1/20 leans.
assert F(len([k for k in range(1, 6) if k % 2]), 5) == F(3, 5)
assert F(len([k for k in range(1, 6) if k % 2 == 0]), 5) == F(2, 5)
assert sum(cnt[1::2]) == sum(cnt[0::2])  # even counts together match odd counts together

# 7. Variant: 8 runners, P(odd number of leaders AND more than one) = 1/2 - 1/8 = 3/8.
c8 = [0] * 9
for p in permutations(range(8)):
    c8[leaders(p)] += 1
Pv = F(sum(c8[3::2]), factorial(8))
assert Pv == F(1, 2) - F(1, 8) == F(3, 8)
assert F(c8[1], factorial(8)) == F(1, 8)
# exactly one leader <=> tallest first
for p in permutations(range(6)):
    assert (leaders(p) == 1) == (p[0] == 5)

print("answer:", P, "(C)  variant:", Pv)
print("all checks passed")
