"""Verify amc_practice_amc10_counting_template:c1-456 (five friends, random gifts, P(some pair trade))."""
from fractions import Fraction as F
from itertools import product, combinations


def brute(n):
    """Return (#outcomes with at least one mutual pair, #outcomes with exactly k pairs dict, total)."""
    people = range(n)
    choices = [[j for j in people if j != i] for i in people]
    good = 0
    by_k = {}
    total = 0
    for g in product(*choices):
        total += 1
        k = sum(1 for a, b in combinations(people, 2) if g[a] == b and g[b] == a)
        by_k[k] = by_k.get(k, 0) + 1
        if k:
            good += 1
    return good, by_k, total


# ---- Main question: 5 friends ----
good, by_k, total = brute(5)
assert total == 4 ** 5 == 1024
assert good == 580 and F(good, total) == F(145, 256)
assert by_k == {0: 444, 1: 520, 2: 60}, by_k
choices = [F(111, 256), F(65, 128), F(9, 16), F(145, 256), F(5, 8)]
assert choices.index(F(good, total)) == 3  # correct_index 3

# Solution 1: add and subtract (inclusion-exclusion) with probabilities
pairs = list(combinations(range(5), 2))
assert len(pairs) == 10
p_pair = F(1, 4) * F(1, 4)
assert p_pair == F(1, 16)
disjoint = [(p, q) for p, q in combinations(pairs, 2) if not set(p) & set(q)]
sharing = [(p, q) for p, q in combinations(pairs, 2) if set(p) & set(q)]
assert len(disjoint) == 15 and len(sharing) == 30
assert 5 * 3 == 15  # pick the friend left out (5), then split the other four into two pairs (3)
assert F(1, 16) ** 2 == F(1, 256)  # two separate pairs both trade: four independent picks
# three pairs need six friends: impossible
assert not any(not (set(a) & set(b)) and not (set(a) & set(c)) and not (set(b) & set(c))
               for a, b, c in combinations(pairs, 3))
sol1 = 10 * F(1, 16) - 15 * F(1, 256)
assert sol1 == F(160, 256) - F(15, 256) == F(145, 256)

# Count version of solution 1 (out of 1024)
assert 10 * 4 ** 3 == 640       # each pair trades: other 3 friends free, 64 ways
assert 15 * 4 == 60             # two pairs trade: last friend free, 4 ways
assert 640 - 60 == 580

# Solution 2: cases, exactly one pair vs two pairs (outcome counts)
two_pairs = 15 * 4
assert two_pairs == 60 == by_k[2]
# exactly one pair A-B: C, D, E each 4 choices (64) minus a trade among C, D, E:
# pair C-D trades -> E has 4 choices; 3 such pairs; two of them can't both happen
rest = 4 ** 3 - 3 * 4
assert rest == 52
assert 10 * rest == 520 == by_k[1]
assert 520 + 60 == 580
assert F(580, 1024) == F(145, 256)
assert 580 / 1024 > 0.5   # hook: more likely than not
assert F(1, 16) == F(16, 256)

# Traps
assert 1 - F(145, 256) == F(111, 256)           # 111/256 = chance NO pair trades
assert F(10, 16) == F(5, 8) == F(160, 256)      # 5/8 = add 10 pairs, forget the overlaps
assert F(160 - 30, 256) == F(65, 128)            # 65/128 = subtract overlaps twice (30 instead of 15)
assert F(10, 16) - F(1, 16) == F(9, 16) == F(144, 256)  # 9/16 = overlap rounded to 1/16 (16/256 not 15/256)
assert F(15, 256) != F(1, 16)

# ---- Variant: 4 friends, each gives to one of the other 3 ----
vg, vk, vt = brute(4)
assert vt == 81
assert vg == 51 and F(vg, vt) == F(17, 27)
vpairs = list(combinations(range(4), 2))
assert len(vpairs) == 6
vdis = [(p, q) for p, q in combinations(vpairs, 2) if not set(p) & set(q)]
assert len(vdis) == 3
v = 6 * F(1, 9) - 3 * F(1, 81)
assert v == F(54, 81) - F(3, 81) == F(51, 81) == F(17, 27)
assert vk == {0: 30, 1: 48, 2: 3}, vk
print("all checks pass: 145/256 (580 of 1024); variant 17/27 (51 of 81)")
