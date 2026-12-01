"""Checks for amc_practice_amc10_mixed_template:c4-096 (f(f(x)) = f(x) on {1..5})."""
from itertools import product, combinations
from math import comb


def idempotents(n):
    return [f for f in product(range(n), repeat=n) if all(f[f[x]] == f[x] for x in range(n))]


# Brute force over all 5^5 = 3125 functions
assert 5 ** 5 == 3125
fs = idempotents(5)
assert len(fs) == 196
choices = [156, 191, 196, 225, 243]
assert choices[2] == 196  # correct_index 2 -> C

# Key fact: every value is a fixed point ("home"); non-homes point straight at a home
for f in fs:
    homes = {x for x in range(5) if f[x] == x}
    assert set(f) == homes  # image = set of fixed points
# Converse: any "homes + arrows to homes" map works
for k in range(1, 6):
    for H in combinations(range(5), k):
        others = [x for x in range(5) if x not in H]
        for t in product(H, repeat=len(others)):
            f = list(range(5))
            for x, h in zip(others, t):
                f[x] = h
            assert all(f[f[x]] == f[x] for x in range(5))

# Solution 1: by number of homes k: C(5,k) * k^(5-k)
by_k = {k: comb(5, k) * k ** (5 - k) for k in range(1, 6)}
assert by_k == {1: 5, 2: 80, 3: 90, 4: 20, 5: 1}
assert sum(by_k.values()) == 196
for k in range(1, 6):  # each term matches brute force
    assert sum(1 for f in fs if len(set(f)) == k) == by_k[k]
assert comb(5, 2) == 10 and 2 ** 3 == 8 and comb(5, 3) == 10 and 3 ** 2 == 9 and comb(5, 4) == 5

# Solution 2: teams (set partitions) then a captain per team
shapes = {  # shape: (number of splits, captain choices)
    (5,): (1, 5),
    (4, 1): (5, 4),
    (3, 2): (10, 6),
    (3, 1, 1): (10, 3),
    (2, 2, 1): (15, 4),
    (2, 1, 1, 1): (10, 2),
    (1, 1, 1, 1, 1): (1, 1),
}
assert 5 * 3 == 15  # loner, then pair up the other four in 3 ways
terms = {s: a * b for s, (a, b) in shapes.items()}
assert list(terms.values()) == [5, 20, 60, 30, 60, 20, 1]
assert sum(terms.values()) == 196
# brute-force the split counts
def team_shape(f):
    from collections import Counter
    return tuple(sorted(Counter(f).values(), reverse=True))
from collections import Counter
cnt = Counter(team_shape(f) for f in fs)
for s, v in terms.items():
    assert cnt[s] == v, (s, cnt[s], v)
assert sum(a for a, _ in shapes.values()) == 52  # Bell number B5

# Traps
assert 196 - 5 == 191  # B: leave out the 5 constant functions
assert sum(1 for f in fs if len(set(f)) == 1) == 5
assert 5 + 40 + 90 + 20 + 1 == 156  # A: two-home case counted as 40 (halved) instead of 80
assert 225 > 196 and 243 > 196  # D, E: too many (cases are disjoint and complete)

# Hook example: 1->1, 2->1, 3->3, 4->3, 5->3 (0-indexed below) obeys the rule and moves numbers
ex = (0, 0, 2, 2, 2)
assert ex in fs and any(ex[x] != x for x in range(5))

# Variant: {1,2,3,4} -> 41
v_terms = [comb(4, k) * k ** (4 - k) for k in range(1, 5)]
assert v_terms == [4, 24, 12, 1]
assert sum(v_terms) == 41 == len(idempotents(4))
assert comb(4, 2) == 6 and comb(4, 3) == 4

print("all checks passed: 196 (variant 41)")
