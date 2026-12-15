"""Verify every number in 2026-12-15-mirror-pair-functions.

Question amc_practice_amc10_mixed_template:c2-051: how many f: {1..10} -> {1..10} with
f(f(n)) = n and f(11-n) = 11 - f(n) for every n?  Choices 26, 81, 142, 312, 832; answer 312 (D).
Variant: {1..8}, f(f(n)) = n, f(9-n) = 9 - f(n), and f(n) != n for every n -> 25.
"""
from itertools import product
from math import comb


def involutions(elems):
    """All f with f(f(n)) = n on elems (rule one forces a bijection that undoes itself)."""
    elems = list(elems)
    if not elems:
        yield {}
        return
    a, rest = elems[0], elems[1:]
    for f in involutions(rest):          # a is a fixed point
        g = dict(f); g[a] = a; yield g
    for i, b in enumerate(rest):         # a swaps with b
        for f in involutions(rest[:i] + rest[i + 1:]):
            g = dict(f); g[a] = b; g[b] = a; yield g


def count(N, no_fixed=False):
    """Functions on 1..N with f(f(n)) = n and f(N+1-n) = N+1-f(n) (optionally f(n) != n)."""
    m = N + 1
    c = 0
    for f in involutions(range(1, N + 1)):
        if all(f[m - n] == m - f[n] for n in f) and (not no_fixed or all(f[n] != n for n in f)):
            c += 1
    return c


def brute(N, no_fixed=False):
    """Every one of the N^N functions, no shortcuts."""
    m = N + 1
    c = 0
    for vals in product(range(1, N + 1), repeat=N):
        f = dict(zip(range(1, N + 1), vals))
        if all(f[f[n]] == n and f[m - n] == m - f[n] for n in f) and (not no_fixed or all(f[n] != n for n in f)):
            c += 1
    return c


# --- the involution generator is complete: compare with plain brute force on small sets
for N in (2, 4, 6):
    assert count(N) == brute(N), N
    assert count(N, True) == brute(N, True), N
assert sum(1 for _ in involutions(range(10))) == 9496   # rule one alone on 10 numbers

# --- the answer
ANSWER = count(10)
assert ANSWER == 312
choices = [26, 81, 142, 312, 832]
assert choices.index(ANSWER) == 3          # correct_index 3 = D

# --- facts used in Solution 1
pairs = [(n, 11 - n) for n in range(1, 6)]
assert pairs == [(1, 10), (2, 9), (3, 8), (4, 7), (5, 6)]
assert 10 ** 10 == 10_000_000_000          # all functions (not narrated, just in case)
for f in involutions(range(1, 11)):
    if not all(f[11 - n] == 11 - f[n] for n in f):
        continue
    # f moves whole pairs: the image of a pair is a pair
    for a, b in pairs:
        assert f[a] + f[b] == 11
    # every pair stays home or swaps with exactly one other pair (pair-level involution)
    P = {n: min(n, 11 - n) for n in range(1, 11)}
    for a, _ in pairs:
        assert P[f[P[f[a]]]] == a

# example lines: f(1) = 3 forces f(10) = 8, f(3) = 1, f(8) = 10
ex = [f for f in involutions(range(1, 11))
      if all(f[11 - n] == 11 - f[n] for n in f) and f[1] == 3]
assert all(f[10] == 8 and f[3] == 1 and f[8] == 10 for f in ex)
# f(1) = 3 fixes the swap of pairs {1,10},{3,8} completely; the other 3 pairs give 20 ways (a(3) below)
assert len(ex) == 20

# a pair staying home: 2 ways (fixed, or flipped); two pairs swapping: 2 ways
def ways_home(no_fixed=False):
    return sum(1 for f in involutions([1, 10]) if f[10] == 11 - f[1] and (not no_fixed or f[1] != 1))
assert ways_home() == 2 and ways_home(True) == 1
swaps = [f for f in involutions([1, 10, 3, 8])
         if all(f[11 - n] == 11 - f[n] for n in f) and f[1] in (3, 8)]
assert len(swaps) == 2

# cases by number of pair swaps
case0 = 2 ** 5
case1 = comb(5, 2) * 2 * 2 ** 3
case2 = 5 * 3 * (2 * 2 * 2)
assert comb(5, 2) == 10 and 5 * 4 // 2 == 10
assert (case0, case1, case2) == (32, 160, 120)
assert case0 + case1 + case2 == ANSWER
# split 4 pairs into 2 teams: the first pair picks its teammate, 3 ways
assert comb(4, 2) // 2 == 3
# brute-force the case split by number of swapped pair-couples
by_swaps = {}
for f in involutions(range(1, 11)):
    if all(f[11 - n] == 11 - f[n] for n in f):
        s = sum(1 for a, _ in pairs if f[a] not in (a, 11 - a)) // 2
        by_swaps[s] = by_swaps.get(s, 0) + 1
assert by_swaps == {0: 32, 1: 160, 2: 120}

# --- Solution 2: grow one pair at a time  a(k) = 2 a(k-1) + 2 (k-1) a(k-2)
a = {0: 1, 1: 2}
for k in range(2, 7):
    a[k] = 2 * a[k - 1] + 2 * (k - 1) * a[k - 2]
assert [a[k] for k in range(1, 6)] == [2, 6, 20, 76, 312]
for k in range(1, 6):
    assert a[k] == count(2 * k), k
assert 2 * 2 + 1 * 2 * 1 == 6
assert 2 * 6 + 2 * 2 * 2 == 20
assert 2 * 20 + 3 * 2 * 6 == 76
assert 2 * 76 == 152 and 4 * 2 * 20 == 160 and 152 + 160 == 312
# the six functions on 1..4 (pairs {1,4}, {2,3}), listed on screen
six = [f for f in involutions(range(1, 5)) if all(f[5 - n] == 5 - f[n] for n in f)]
assert len(six) == 6
assert sorted(tuple(f[n] for n in range(1, 5)) for f in six) == sorted([
    (1, 2, 3, 4), (4, 2, 3, 1), (1, 3, 2, 4), (4, 3, 2, 1),   # both pairs home
    (2, 1, 4, 3), (3, 4, 1, 2)])                               # the two pairs swap

# --- traps
pair_matchings = 1 + 10 + 15                 # ways to match up the 5 pairs, no inner choices
assert pair_matchings == 26
assert 1 + 10 * 2 + 15 * 2 * 2 == 81          # swaps 2 ways, home pairs 1 way
assert 10 * 2 == 20 and 15 * 4 == 60
assert 32 + 10 * 1 * 8 + 15 * 1 * 1 * 2 == 142   # home pairs 2 ways, swaps 1 way
assert 10 * 8 == 80 and 15 * 2 == 30
assert 2 ** 5 * 26 == 832                     # every pair 2 choices, even swapped ones
assert 832 > 312
# hook: 312 is closer to 26 than to 832
assert abs(312 - 26) == 286 and abs(832 - 312) == 520 and 286 < 520

# --- variant: 1..8, mirror pairs add to 9, no fixed numbers
V = count(8, no_fixed=True)
assert V == 25   # full brute force over 8^8 functions: python3 verify.py --full
assert 1 + comb(4, 2) * 2 + 3 * 2 * 2 == 25
assert comb(4, 2) == 6 and 6 * 2 == 12 and 3 * 4 == 12
# variant without the extra rule would be a(4) = 76 (not used as the answer)
assert count(8) == 76

if __name__ == "__main__":
    import sys
    if "--full" in sys.argv:   # ~1 min: every one of 8^8 functions for the variant
        assert brute(8, no_fixed=True) == 25
        assert brute(8) == 76
    print("all checks pass: answer", ANSWER, "(D); variant", V)
