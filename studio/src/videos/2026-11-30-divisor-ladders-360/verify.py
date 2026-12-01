"""Verification for 2026-11-30-divisor-ladders-360.

Question (amc_practice_amc10_number_theory_template:c2-040): largest number of divisors of 360
that can be chosen so that none divides another. Choices 4,5,6,7,8; correct_index 2 -> 6.
Variant (used in the video): same question for 840 -> 8. (420 -> 7 also checked, not used.)
"""
from itertools import combinations


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def omega(n):  # prime factors counted with repeats
    k, p = 0, 2
    while n > 1:
        while n % p == 0:
            n //= p
            k += 1
        p += 1
    return k


def is_free(s):  # no chosen number divides another
    return all(b % a and a % b for a, b in combinations(s, 2))


def width_by_matching(n):
    """Dilworth: max antichain = #elements - max matching in the comparability bipartite graph."""
    ds = divisors(n)
    adj = {a: [b for b in ds if b != a and b % a == 0] for a in ds}
    match = {}

    def aug(a, seen):
        for b in adj[a]:
            if b in seen:
                continue
            seen.add(b)
            if b not in match or aug(match[b], seen):
                match[b] = a
                return True
        return False

    m = sum(aug(a, set()) for a in ds)
    return len(ds) - m


def max_free_bruteforce(n):
    """Exact max by branch and bound over all subsets."""
    ds = divisors(n)
    best = [0]

    def go(i, chosen):
        if len(chosen) + (len(ds) - i) <= best[0]:
            return
        if i == len(ds):
            best[0] = max(best[0], len(chosen))
            return
        d = ds[i]
        if all(d % c for c in chosen):  # earlier chosen are smaller, so only check c | d
            go(i + 1, chosen + [d])
        go(i + 1, chosen)

    go(0, [])
    return best[0]


# ---- main question: 360 ----
ds = divisors(360)
assert len(ds) == 24
assert omega(360) == 6  # 2*2*2*3*3*5
layers = {k: [d for d in ds if omega(d) == k] for k in range(7)}
assert [len(layers[k]) for k in range(7)] == [1, 3, 5, 6, 5, 3, 1]
assert layers[3] == [8, 12, 18, 20, 30, 45]
assert layers[2] == [4, 6, 9, 10, 15]          # the "5" trap layer
assert layers[4] == [24, 36, 40, 60, 90]
assert layers[1] == [2, 3, 5]
for k in range(7):
    assert is_free(layers[k])          # same layer never divides
assert is_free(layers[3])

# a divides b with the same prime-factor count forces a == b
for a in ds:
    for b in ds:
        if a != b and b % a == 0:
            assert omega(b) > omega(a)

assert width_by_matching(360) == 6
assert max_free_bruteforce(360) == 6
ans = 6
choices = [4, 5, 6, 7, 8]
assert choices[2] == ans

# extra check (not in the video): six prime-step ladders cover all 24 divisors exactly once
ladders = [
    [1, 2, 4, 8, 24, 72, 360],
    [5, 10, 20, 40, 120],
    [3, 6, 12, 36, 180],
    [15, 30, 60],
    [9, 18, 90],
    [45],
]
flat = sorted(x for L in ladders for x in L)
assert flat == ds
for L in ladders:
    for a, b in zip(L, L[1:]):
        assert b % a == 0 and omega(b) == omega(a) + 1
    for a, b in combinations(L, 2):
        assert b % a == 0      # any two in one ladder: smaller divides bigger
# each ladder has exactly one middle-layer number
for L in ladders:
    assert sum(omega(x) == 3 for x in L) == 1

# ---- traps ----
# 4: start with the prime powers 8, 9, 5, add 12 (or 6) and you are stuck (maximal, not maximum)
for extra in (12, 6):
    s = [5, 8, 9, extra]
    assert is_free(s)
    assert all(not is_free(s + [d]) for d in ds if d not in s), extra
# the only additions to {5, 8, 9} are 6 and 12
assert sorted(d for d in ds if d not in (5, 8, 9) and is_free([5, 8, 9, d])) == [6, 12]
# 3: the primes 2, 3, 5 are stuck at three
assert all(not is_free([2, 3, 5, d]) for d in ds if d not in (2, 3, 5))
# 5: the layer with two prime factors
assert len(layers[2]) == 5
# 7: one per layer = the seven layers 0..6, but one per layer is a ladder, not a free set
assert len(layers) == 7
# 8: the eight divisors built from different primes (square-free): 1,2,3,5,6,10,15,30 -- 2 divides 6
sqf = [d for d in ds if all(d % (p * p) for p in (2, 3, 5))]
assert sqf == [1, 2, 3, 5, 6, 10, 15, 30] and not is_free(sqf)
# 7 and 8 are impossible: 7 numbers in 6 ladders -> two share a ladder (pigeonhole)
assert not any(is_free(list(c)) for c in combinations(ds, 7))  # every 7-set fails

# ---- alternative variant considered (not used): 420 = 2*2*3*5*7 -> 7 ----
dv = divisors(420)
assert len(dv) == 24 and omega(420) == 5
lv = {k: [d for d in dv if omega(d) == k] for k in range(6)}
assert [len(lv[k]) for k in range(6)] == [1, 4, 7, 7, 4, 1]
assert lv[2] == [4, 6, 10, 14, 15, 21, 35]
assert is_free(lv[2]) and is_free(lv[3])
assert width_by_matching(420) == 7
assert max_free_bruteforce(420) == 7
print("layer 3 of 420:", lv[3])
print("360 -> 6; 420 -> 7")

# ---- Solution 1: the doubling grid (columns = odd part, rows = number of twos) ----
odd = [d for d in ds if d % 2]
assert odd == [1, 3, 5, 9, 15, 45] == divisors(45)
grid = {m: [m * 2 ** k for k in range(4)] for m in odd}
assert sorted(x for col in grid.values() for x in col) == ds        # 6 x 4 = 24, each once
for col in grid.values():
    for a, b in combinations(col, 2):
        assert b % a == 0                                            # same column: smaller divides bigger
# staircase pick: bigger odd part -> fewer twos
twos = {1: 3, 3: 2, 5: 2, 9: 1, 15: 1, 45: 0}
team = sorted(m * 2 ** twos[m] for m in odd)
assert team == [8, 12, 18, 20, 30, 45] == layers[3]
assert is_free(team)

# ---- variant: 840 = 2*2*2*3*5*7 -> 8 ----
dv = divisors(840)
assert len(dv) == 32 and omega(840) == 6
lv = {k: [d for d in dv if omega(d) == k] for k in range(7)}
assert [len(lv[k]) for k in range(7)] == [1, 4, 7, 8, 7, 4, 1]
assert lv[3] == [8, 12, 20, 28, 30, 42, 70, 105] and is_free(lv[3])
oddv = [d for d in dv if d % 2]
assert oddv == [1, 3, 5, 7, 15, 21, 35, 105]                      # 8 columns
assert sorted(m * 2 ** k for m in oddv for k in range(4)) == dv     # 8 x 4 = 32
assert width_by_matching(840) == 8
assert max_free_bruteforce(840) == 8
print("all checks pass: 360 -> 6, variant 840 -> 8")
