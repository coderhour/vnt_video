"""Checks for 2026-12-15-swap-pairs-functions
(amc_practice_amc10_counting_template:c3-002).

How many f: {1..6} -> {1..6} satisfy f(f(f(x))) = f(x) and f(x) != x for every x?
Choices: 15, 495, 735, 960, 975. Bank: index 4 (975).
"""
from itertools import product, combinations
from math import comb


def good(f, n):
    return all(f[f[f[x]]] == f[x] and f[x] != x for x in range(n))


def brute(n):
    return [f for f in product(range(n), repeat=n) if good(f, n)]


def pairings(k):
    """ways to split k people into k/2 pairs: (k-1)(k-3)...1"""
    r = 1
    for j in range(k - 1, 0, -2):
        r *= j
    return r


def formula(n):
    """Solution 1: choose the 'paired' set (outputs), pair them, loners pick any paired number."""
    terms = {}
    for k in range(2, n + 1, 2):
        terms[k] = comb(n, k) * pairings(k) * k ** (n - k)
    return terms


def handshake(n):
    """Solution 2: count sets of m disjoint swap pairs directly, then loners choose."""
    pairs = list(combinations(range(n), 2))
    terms = {}
    for m in range(1, n // 2 + 1):
        sets = [s for s in combinations(pairs, m) if len({a for p in s for a in p}) == 2 * m]
        terms[m] = (len(sets), len(sets) * (2 * m) ** (n - 2 * m))
    return terms


# ---- main question
sols = brute(6)
N = len(sols)
assert N == 975
choices = [15, 495, 735, 960, 975]
assert choices.index(N) == 4

# structure claims used in the narration
for f in sols:
    img = set(f)
    # every output y is swapped with f(y): f(y) != y, f(f(y)) == y, f(y) also an output
    for y in img:
        assert f[y] != y and f[f[y]] == y and f[y] in img
    # outputs come in pairs: even, at least 2
    assert len(img) % 2 == 0 and len(img) >= 2
    # a loner (not an output) points at an output, and nobody points at a loner
    for x in range(6):
        assert f[x] in img

# conversely every "pairs + loners point into pairs" picture works (counted by formula == brute)
t = formula(6)
assert t == {2: 240, 4: 720, 6: 15}, t
assert comb(6, 2) == 15 and 2 ** 4 == 16 and 15 * 16 == 240
assert comb(6, 4) == 15 and pairings(4) == 3 and 4 ** 2 == 16 and 15 * 3 * 16 == 720
assert pairings(6) == 15 == 5 * 3 * 1
assert sum(t.values()) == 975 == 240 + 720 + 15

# case sizes by brute force
by_k = {}
for f in sols:
    by_k[len(set(f))] = by_k.get(len(set(f)), 0) + 1
assert by_k == {2: 240, 4: 720, 6: 15}, by_k

# Solution 2: handshakes
h = handshake(6)
assert h == {1: (15, 240), 2: (45, 720), 3: (15, 15)}, h
assert 15 * 6 // 2 == 45          # first pair 15 ways, second pair from the other 4: 6 ways, order twice
assert 45 == 15 * 3                # same as choose-4-then-pair

# Warm-up on {1,2,3}: one pair + one loner, 3 pairs * 2 choices = 6
assert len(brute(3)) == 6 == 3 * 2
# ...and {1,2}: just the swap
assert len(brute(2)) == 1

# ---- traps
# A 15: "cancel an f" -> f(f(x)) = x for all x -> only the all-paired functions
cancel = [f for f in product(range(6), repeat=6)
          if all(f[f[x]] == x and f[x] != x for x in range(6))]
assert len(cancel) == 15
# those 15 do satisfy the real rule (they're the 6-output case), but they're not all of them
assert all(good(f, 6) for f in cancel)
# example of a good function where f(f(x)) != x: 1<->2 swap, everyone else -> 1
ex = (1, 0, 0, 0, 0, 0)  # 0-indexed: f(1)=2, f(2)=1, f(3..6)=1
assert good(ex, 6) and ex[ex[2]] != 2
# B 495: one pairing for the 4-output case
assert 240 + 15 * 1 * 16 + 15 == 495
# C 735: drop the 2-output case
assert 720 + 15 == 735
# D 960: drop the 6-output case
assert 240 + 720 == 960
# odd numbers of outputs impossible; 0 outputs impossible
assert all(len(set(f)) not in (1, 3, 5) for f in sols)
# total functions without rules
assert 6 ** 6 == 46656

# ---- variant: same rule on {1,...,5}
v = brute(5)
tv = formula(5)
assert tv == {2: 80, 4: 60}, tv
assert comb(5, 2) * 1 * 2 ** 3 == 10 * 8 == 80
assert comb(5, 4) * 3 * 4 ** 1 == 5 * 3 * 4 == 60
assert len(v) == 140 == 80 + 60

print("all checks pass: 975 (240 + 720 + 15); variant on {1..5}: 140 (80 + 60)")
