"""Verification for amc_practice_amc10_counting_template:c2-040 (stop-while-ahead).

A fair coin is flipped up to N times; after any flip you may stop; score = heads/flips.
Maximise the expected score. Bank answer: 133/192 (index 2).
"""
from fractions import Fraction as F
from functools import lru_cache
from itertools import product

half = F(1, 2)


def solve(N, min_flips=1):
    @lru_cache(None)
    def V(n, h):
        stop = F(h, n) if n >= min_flips else None
        if n == N:
            return stop
        go = half * (V(n + 1, h) + V(n + 1, h + 1))
        return go if stop is None else max(stop, go)
    return V, half * (V(1, 0) + V(1, 1))


# --- Solution 1: work backwards table -------------------------------------
V, ans = solve(4)
assert ans == F(133, 192)
# after 3 flips: stop vs flip
assert [V(3, h) for h in range(4)] == [F(1, 8), F(3, 8), F(2, 3), 1]
assert half * (F(1, 4) + F(2, 4)) == F(3, 8) > F(1, 3)     # 1 head of 3: flip (3/8 > 1/3)
assert half * (F(2, 4) + F(3, 4)) == F(5, 8) < F(2, 3)     # 2 heads of 3: stop (2/3 > 5/8)
assert half * (0 + F(1, 4)) == F(1, 8)                     # 0 heads of 3: flip
# after 2 flips
assert [V(2, h) for h in range(3)] == [F(1, 4), F(25, 48), 1]
assert half * (F(3, 8) + F(2, 3)) == F(25, 48) > half       # tied 1 of 2: flipping beats stopping by 1/48
assert F(25, 48) - half == F(1, 48)
assert half * (F(1, 8) + F(3, 8)) == F(1, 4)
# after 1 flip
assert V(1, 1) == 1 and V(1, 0) == F(37, 96)
assert half * (F(1, 4) + F(25, 48)) == F(37, 96)
assert half * (1 + F(37, 96)) == F(133, 192)
assert F(133, 192) > F(2, 3) and F(133, 192) < F(17, 24)

# --- Solution 2: rule "stop the moment heads > tails" + 16 equally likely paths
def play(seq):
    h = 0
    for n, c in enumerate(seq, 1):
        h += c == 'H'
        if h > n - h or n == len(seq):
            return F(h, n)

paths = [''.join(p) for p in product('HT', repeat=4)]
rule_ev = sum(play(p) for p in paths) / 16
assert rule_ev == F(133, 192)
# path groups used on screen
assert sum(play(p) for p in paths if p[0] == 'H') == 8                 # 8 paths score 1
assert all(play(p) == F(2, 3) for p in paths if p[:3] == 'THH')       # 2 paths score 2/3
rest = sorted(play(p) for p in paths if p[0] == 'T' and p[:3] != 'THH')
assert rest == [0, F(1, 4), F(1, 4), F(1, 4), F(1, 2), F(1, 2)]
assert sum(rest) == F(7, 4)
assert F(8, 16) + F(2, 16) * F(2, 3) + F(7, 4) / 16 == F(133, 192)
assert F(1, 2) + F(1, 12) + F(7, 64) == F(133, 192)
assert F(96, 192) + F(16, 192) + F(21, 192) == F(133, 192)

# brute force over ALL stopping strategies (any decision at each history)
def best(prefix, N):
    n = len(prefix); h = prefix.count('H')
    go = half * (best(prefix + 'H', N) + best(prefix + 'T', N)) if n < N else None
    if n == 0:
        return go
    if go is None:
        return F(h, n)
    return max(F(h, n), go)
assert best('', 4) == F(133, 192)

# --- Traps ---------------------------------------------------------------
assert solve(3)[1] == F(2, 3)          # only 3 flips -> 2/3 (choice B)
assert solve(5)[1] == F(17, 24)        # 5 flips -> 17/24 (choice D)
assert sum(F(p[:1].count('H'), 1) for p in paths) / 16 == half       # always stop after flip 1
assert sum(F(p.count('H'), 4) for p in paths) / 16 == half          # always flip all 4
assert half * (1 + half) == F(3, 4)    # assuming a first tail still averages 1/2 -> 3/4 (choice E)
assert F(37, 96) < half
# stopping on a tie (stop when heads >= tails) is worse
def play_tie(seq):
    h = 0
    for n, c in enumerate(seq, 1):
        h += c == 'H'
        if h >= n - h or n == len(seq):
            return F(h, n)
tie_ev = sum(play_tie(p) for p in paths) / 16
assert tie_ev < F(133, 192)
print('stop-on-tie strategy:', tie_ev)

# --- Variant: at least 2 flips, at most 3 ----------------------------------
Vv, var = solve(3, min_flips=2)
assert var == F(13, 24)
assert Vv(2, 0) == F(1, 6) and Vv(2, 1) == half and Vv(2, 2) == 1
assert F(1, 4) * F(1, 6) + F(1, 2) * F(1, 2) + F(1, 4) * 1 == F(13, 24)
assert F(1, 24) + F(6, 24) + F(6, 24) == F(13, 24)

print('main answer', ans, '| variant', var, '| all checks pass')
