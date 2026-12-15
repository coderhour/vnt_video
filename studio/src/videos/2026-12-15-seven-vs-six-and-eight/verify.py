"""Checks for 2026-12-15-seven-vs-six-and-eight (amc_practice_amc10_counting_template:c5-060).

Two fair dice are rolled again and again. Ann wins at the first sum of 7; Ben wins as soon as
both a 6 and an 8 have appeared. P(Ann wins) = 63/88 (choice D).
"""
from fractions import Fraction as F
from itertools import product
import random

ways = {s: sum(1 for a, b in product(range(1, 7), repeat=2) if a + b == s) for s in range(2, 13)}
assert (ways[6], ways[7], ways[8]) == (5, 6, 5)
assert ways[6] + ways[8] == 10 and ways[6] + ways[7] + ways[8] == 16  # hook fact: 10 ways vs 6 ways


def ann_exact(stop, pair):
    """Exact Markov chain over all 36 outcomes. State = which of `pair` have been seen."""
    a, b = pair
    p = {s: F(ways[s], 36) for s in ways}
    # value V(state) = P(Ann wins). States: none, a seen, b seen.
    # V(a seen): each roll: stop -> 1, b -> 0, else stay: V = p7 / (p7 + pb)
    va = p[stop] / (p[stop] + p[b])
    vb = p[stop] / (p[stop] + p[a])
    # V(none) = p7*1 + pa*va + pb*vb + rest*V  ->  V = (p7 + pa va + pb vb) / (p7 + pa + pb)
    return (p[stop] + p[a] * va + p[b] * vb) / (p[stop] + p[a] + p[b])


def ann_mass(stop, pair, depth=400):
    """Brute force: push probability mass roll by roll over all 36 outcomes (no shortcut)."""
    a, b = pair
    dist = {(False, False): F(1)}
    won = F(0)
    for _ in range(depth):
        new = {}
        for (sa, sb), m in dist.items():
            for x, y in product(range(1, 7), repeat=2):
                s, q = x + y, m / 36
                if s == stop:
                    won += q
                    continue
                na, nb = sa or s == a, sb or s == b
                if na and nb:
                    continue  # Ben wins
                new[(na, nb)] = new.get((na, nb), 0) + q
        # keep it small: merge to floats would lose exactness, so just keep Fractions (3 states)
        dist = new
    left = sum(dist.values())
    return won, left


ann = ann_exact(7, (6, 8))
assert ann == F(63, 88), ann
ben = 1 - ann
assert ben == F(25, 88)
won, left = ann_mass(7, (6, 8), depth=200)
assert won <= ann <= won + left and left < F(1, 10**12), (float(won), float(left))

# Solution 1 (only 6, 7, 8 matter): first relevant roll, then a two-way race
first7, first6or8 = F(6, 16), F(10, 16)
assert first7 == F(3, 8) and first6or8 == F(5, 8)
other_before_7 = F(5, 11)   # e.g. 6 already seen: 8 (5 ways) vs 7 (6 ways)
seven_before_other = F(6, 11)
assert first7 + first6or8 * seven_before_other == F(63, 88)       # Ann directly: 3/8 + 5/8 * 6/11
assert F(3, 8) == F(33, 88) and F(5, 8) * F(6, 11) == F(30, 88)  # 33/88 + 30/88
assert first6or8 * other_before_7 == F(25, 88)                     # Ben: 5/8 * 5/11
assert 1 - F(25, 88) == F(63, 88)

# Solution 2 (overlap / inclusion-exclusion over the endless roll sequence):
# P(6 before first 7) + P(8 before first 7) - P(6 or 8 before first 7) = P(both before first 7) = Ben
p6 = F(5, 11)
p8 = F(5, 11)
p6or8 = F(10, 16)
assert p6 + p8 - p6or8 == F(25, 88)
assert F(10, 11) == F(80, 88) and F(5, 8) == F(55, 88)

# Monte Carlo sanity check (seeded)
rng = random.Random(2026)
N, wins = 200_000, 0
for _ in range(N):
    s6 = s8 = False
    while True:
        s = rng.randint(1, 6) + rng.randint(1, 6)
        if s == 7:
            wins += 1
            break
        s6 |= s == 6
        s8 |= s == 8
        if s6 and s8:
            break
assert abs(wins / N - 63 / 88) < 0.005, wins / N

# Choices and traps
choices = [F(25, 88), F(3, 8), F(6, 11), F(63, 88), F(96, 121)]
assert choices.index(ann) == 3  # correct_index 3 -> D
assert choices[0] == ben                       # A: Ben's chance
assert choices[1] == first7                    # B: 7 before every 6 and 8 (7 first of the three)
assert choices[2] == seven_before_other        # C: 7 wins a race against just one of the two numbers
assert choices[4] == 1 - p6 * p8               # E: treats "6 before 7" and "8 before 7" as independent
assert p6 * p8 == F(25, 121) and F(25, 121) != F(25, 88)
# the independence trap really is wrong: exact P(both before 7) is 25/88 > 25/121
assert F(25, 88) > F(25, 121)

# Variant: Ann wins at a 7; Ben needs both a 4 and a 10. Answer 5/6.
assert (ways[4], ways[10]) == (3, 3)
v = ann_exact(7, (4, 10))
assert v == F(5, 6), v
won, left = ann_mass(7, (4, 10), depth=200)
assert won <= v <= won + left and left < F(1, 10**12)
assert F(6, 12) * F(3, 9) == F(1, 6)            # Ben: 1/2 * 1/3
assert F(3, 9) + F(3, 9) - F(6, 12) == F(1, 6)  # overlap way
assert 1 - F(1, 6) == F(5, 6)

print("all checks pass: Ann =", ann, "Ben =", ben, "MC =", wins / N, "variant Ann =", v)

# "about seventy-two percent"
assert round(100 * 63 / 88) == 72
