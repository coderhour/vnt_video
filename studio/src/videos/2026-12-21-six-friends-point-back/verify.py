"""Verify 2026-12-21-six-friends-point-back (amc_practice_amc10_mixed_template:c4-064).

Six friends; each points at one of the other five, uniformly and independently.
P(no two friends point at each other) = 1472/3125 (choice B).
Variant: five friends, each points at one of the other four -> 111/256.
"""
from fractions import Fraction as F
from itertools import product, combinations
from math import comb

def brute(n):
    """Count outcomes with no mutual pair among n friends (each points at one of the other n-1)."""
    targets = [[j for j in range(n) if j != i] for i in range(n)]
    total = good = 0
    by_exact = {}
    for f in product(*targets):
        total += 1
        k = sum(1 for i in range(n) for j in range(i + 1, n) if f[i] == j and f[j] == i)
        by_exact[k] = by_exact.get(k, 0) + 1
        good += (k == 0)
    return total, good, by_exact

def matchings(people, k):
    """All sets of k disjoint pairs from people."""
    pairs = list(combinations(people, 2))
    return [s for s in combinations(pairs, k) if len({x for p in s for x in p}) == 2 * k]

# ---- main question ----
total, good, exact = brute(6)
assert total == 5 ** 6 == 15625
assert good == 7360
ans = F(good, total)
assert ans == F(1472, 3125)
choices = [F(2, 5), F(1472, 3125), F(59, 125), F(3, 5), F(24, 25)]
assert choices.index(ans) == 1  # correct_index 1 (B)
print("answer", ans, float(ans))  # ~0.471 -> "about forty-seven percent"
assert round(float(ans) * 100) == 47

# Solution 1: complement + inclusion-exclusion
assert comb(6, 2) == 15 == 6 * 5 // 2
assert F(1, 5) * F(1, 5) == F(1, 25)
m1, m2, m3 = (len(matchings(range(6), k)) for k in (1, 2, 3))
assert (m1, m2, m3) == (15, 45, 15)
assert m2 == comb(6, 2) * 3          # choose the 2 left out (15), split other 4 into 2 pairs (3 ways)
assert m3 == 5 * 3 * 1               # partner for Ann 5, next friend 3, last two 1
assert len(matchings(range(4), 2)) == 3
# overlapping pairs can never both be mutual (one finger each)
for f in product(*[[j for j in range(6) if j != i] for i in range(6)]):
    mut = [(i, j) for i in range(6) for j in range(i + 1, 6) if f[i] == j and f[j] == i]
    used = [x for p in mut for x in p]
    assert len(used) == len(set(used))
p1, p2, p3 = F(1, 25), F(1, 625), F(1, 15625)
assert p2 == p1 ** 2 and p3 == p1 ** 3
first = m1 * p1
assert first == F(15, 25) == F(3, 5)
assert m2 * p2 == F(45, 625) == F(9, 125)
assert m3 * p3 == F(15, 15625) == F(3, 3125)
at_least_one = first - m2 * p2 + m3 * p3
assert 1 - at_least_one == ans
# common denominator 3125
assert (3125, 1875, 225, 3) == (3125, 3 * 625, 9 * 25, 3)
assert 3125 - 1875 == 1250 and 1250 + 225 == 1475 and 1475 - 3 == 1472
# P(at least one) = 1653/3125
assert at_least_one == F(1653, 3125)

# Solution 2: sort outcomes by exactly how many mutual pairs
assert exact == {0: 7360, 1: 7170, 2: 1080, 3: 15}
assert 5 * 5 - 1 == 24
assert 45 * 24 == 1080
h4 = 5 ** 4 - comb(4, 2) * 24 - 3   # other four: no mutual pair among themselves (each still has 5 choices)
assert comb(4, 2) * 24 == 144 and h4 == 478
# check 478 by brute force: four friends of the six (fixed pair 0,1 mutual), others free
cnt = 0
for f in product(*[[j for j in range(6) if j != i] for i in range(2, 6)]):
    g = {0: 1, 1: 0, **{i: f[i - 2] for i in range(2, 6)}}
    if not any(g[i] == j and g[j] == i for i in range(2, 6) for j in range(i + 1, 6)):
        cnt += 1
assert cnt == 478
assert 15 * 478 == 7170
bad = 7170 + 1080 + 15
assert bad == 8265 and 15625 - bad == 7360
assert F(7360, 15625) == ans and 7360 // 5 == 1472 and 15625 // 5 == 3125

# ---- traps (choice_notes) ----
assert 1 - first == F(2, 5)                              # A: subtract and stop
assert 1 - first + m2 * p2 == F(59, 125)                 # C: forget the triples
assert first == F(3, 5)                                  # D: the first estimate of "at least one"
assert 1 - p1 == F(24, 25)                               # E: one pair not mutual
assert F(59, 125) - ans == F(3, 3125)                    # C misses by the tiny triple term
# not a choice, but a tempting idea: treating 15 pairs as independent
assert abs(float(F(24, 25) ** 15) - 0.542) < 0.001

# ---- variant: five friends, each points at one of the other four ----
vt, vg, vex = brute(5)
assert vt == 4 ** 5 == 1024
assert comb(5, 2) == 10 and F(1, 4) ** 2 == F(1, 16)
v2 = len(matchings(range(5), 2))
assert v2 == 15 == 5 * 3
assert len(matchings(range(5), 3)) == 0                  # no triples
var = 1 - 10 * F(1, 16) + v2 * F(1, 256)
assert var == F(vg, vt) == F(111, 256)
assert 256 - 160 + 15 == 111
print("variant", var, float(var))
# ---- figure demo outcomes (brief) ----
N = ["Ann", "Bo", "Cal", "Dee", "Eve", "Fay"]
def mutual(o):
    return {frozenset((a, b)) for a, b in o.items() if o[b] == a}
demo0 = {"Ann": "Dee", "Bo": "Ann", "Cal": "Fay", "Dee": "Bo", "Eve": "Cal", "Fay": "Ann"}
assert all(a != b for a, b in demo0.items()) and mutual(demo0) == set()
demo1 = dict(demo0, Cal="Eve")               # intro L2: Cal turns to Eve -> one mutual pair
assert mutual(demo1) == {frozenset(("Cal", "Eve"))}
print("all checks pass")
