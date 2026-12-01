"""Verify c5-063: a fair die is rolled until a 6; expected number of different numbers seen (6 included) = 7/2.
Variant: roll until a 5 or 6; expected number of different numbers seen (stopping number included) = 7/3."""
from fractions import Fraction as F
from functools import lru_cache
from itertools import permutations
import random

CHOICES = [F(5, 2), F(10, 3), F(7, 2), F(15, 4), F(9, 2)]
CORRECT_INDEX = 2


def exact_expected(faces, stop):
    """Exact DP over the set of non-stop numbers seen so far. Returns E[# different numbers incl. the stopping one]."""
    others = [f for f in range(1, faces + 1) if f not in stop]
    n = faces

    @lru_cache(None)
    def E(seen):  # expected further NEW numbers (incl. stopping number) from state `seen`
        unseen = [f for f in others if f not in seen]
        # one roll: stop (1 new number), a seen number (stay), an unseen number (move on)
        # E = len(stop)/n * 1 + len(seen)/n * E + sum_{u} 1/n * (1 + E(seen|u))
        num = F(len(stop), n) + sum(F(1, n) * (1 + E(seen | frozenset([u]))) for u in unseen)
        return num / (1 - F(len(seen), n))

    return E(frozenset())


def dist_count(faces, stop):
    """Exact distribution of the count via the same DP (probabilities of each count)."""
    others = [f for f in range(1, faces + 1) if f not in stop]
    n = faces

    @lru_cache(None)
    def P(seen):  # dict: count of NEW numbers still to see (incl. stop) -> prob
        unseen = [f for f in others if f not in seen]
        stay = F(len(seen), n)
        out = {}
        out[1] = out.get(1, 0) + F(len(stop), n) / (1 - stay)
        for u in unseen:
            for k, p in P(seen | frozenset([u])).items():
                out[k + 1] = out.get(k + 1, 0) + F(1, n) / (1 - stay) * p
        return out

    return P(frozenset())


# --- Main question ------------------------------------------------------------
ans = exact_expected(6, {6})
assert ans == F(7, 2), ans
assert CHOICES.index(ans) == CORRECT_INDEX

# Solution 1: indicators. P(k appears before the first 6) = 1/2 for each k in 1..5.
# Exact: only rolls of k or 6 matter; the first of them is k with chance (1/6)/(2/6).
p_before = F(1, 6) / F(2, 6)
assert p_before == F(1, 2)
# check P(3 before first 6) exactly by summing over the roll where the race is decided:
# P = sum_{t>=1} (4/6)^(t-1) * 1/6, a geometric series = (1/6)/(1-4/6)
assert F(1, 6) / (1 - F(4, 6)) == F(1, 2)
assert 1 + 5 * p_before == F(7, 2)

# Solution 2: order of first appearances is a uniformly random ordering of 1..6;
# the count = position of 6 in that order, uniform on 1..6.
dist = dist_count(6, {6})
assert sum(dist.values()) == 1
for k in range(1, 7):
    assert dist[k] == F(1, 6), (k, dist[k])
assert F(sum(range(1, 7)), 6) == F(21, 6) == F(7, 2)
# position of 6 over all 720 orders is uniform (the counting behind "each spot is equally likely")
pos = [0] * 6
for perm in permutations(range(1, 7)):
    pos[perm.index(6)] += 1
assert pos == [120] * 6

# Hook (surprise): the 6 is as likely to be the FIRST new number as the LAST new number.
assert dist[1] == dist[6] == F(1, 6)
# first new number is 6 <=> the very first roll is 6
assert dist[1] == F(1, 6)

# Expected number of rolls is 6 (mentioned? not in script, just a sanity value)
# Monte Carlo sanity
rng = random.Random(2026)
N = 200_000
tot = 0
for _ in range(N):
    seen = set()
    while True:
        r = rng.randint(1, 6)
        seen.add(r)
        if r == 6:
            break
    tot += len(seen)
assert abs(tot / N - 3.5) < 0.02, tot / N

# --- Traps --------------------------------------------------------------------
# A 5/2: left out the 6 itself: 5 * 1/2
assert 5 * F(1, 2) == F(5, 2) == CHOICES[0]
# B 10/3: Solution-2 slip: positions 2..6 added but still divided by 6 (dropped the "6 on the first roll" case, count 1)
assert F(2 + 3 + 4 + 5 + 6, 6) == F(20, 6) == F(10, 3) == CHOICES[1]
# D 15/4: would need each of 1..5 to beat the 6 with chance 11/20, more than one half
assert (CHOICES[3] - 1) / 5 == F(11, 20) and F(11, 20) > F(1, 2)
# also B would need chance 7/15 < 1/2
assert (CHOICES[1] - 1) / 5 == F(7, 15) and F(7, 15) < F(1, 2)
# E 9/2: counted the 6 twice: 1 + 1 + 5/2
assert 1 + 1 + 5 * F(1, 2) == F(9, 2) == CHOICES[4]
# sense range: count is between 1 and 6
assert min(dist) == 1 and max(dist) == 6

# --- Variant: roll until a 5 or a 6 -------------------------------------------
v = exact_expected(6, {5, 6})
p_v = F(1, 6) / F(3, 6)  # number k in 1..4 vs the faces {5, 6}
assert p_v == F(1, 3)
assert 1 + 4 * p_v == F(7, 3) == v, v
# Monte Carlo
tot = 0
for _ in range(N):
    seen = set()
    while True:
        r = rng.randint(1, 6)
        seen.add(r)
        if r >= 5:
            break
    tot += len(seen)
assert abs(tot / N - 7 / 3) < 0.02, tot / N

print("all checks pass: answer 7/2 (C); variant 7/3")
