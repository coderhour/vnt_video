"""Verify amc_practice_amc8_counting_template:c1-615 (three kids, 12 identical candies,
no kid gets more than the other two together, a kid may get none). Every number spoken is checked."""
from itertools import product
from math import comb

CHOICES = [7, 19, 28, 49, 91]
CORRECT_INDEX = 2


def splits(n, k=3):
    return [t for t in product(range(n + 1), repeat=k) if sum(t) == n]


def fair(t):
    return all(x <= sum(t) - x for x in t)


N = 12
ALL = splits(N)
GOOD = [t for t in ALL if fair(t)]

# Answer by brute force
assert len(GOOD) == 28 == CHOICES[CORRECT_INDEX]

# Rule <=> each share at most 6 (half of 12)
assert all(fair(t) == (max(t) <= 6) for t in ALL)
assert fair((6, 6, 0))
# asked: (5,4,3) and (3,4,5) are two different ways, both fair
assert fair((5, 4, 3)) and fair((3, 4, 5)) and (5, 4, 3) != (3, 4, 5)

# Solution 1: by Bianca's share a = 0..6, there are a+1 ways; Theo ranges 6-a .. 6
rows = []
for a in range(7):
    ways = [t for t in GOOD if t[0] == a]
    assert len(ways) == a + 1
    assert sorted(t[1] for t in ways) == list(range(6 - a, 7))
    rows.append(len(ways))
assert rows == [1, 2, 3, 4, 5, 6, 7] and sum(rows) == 28
assert [t for t in GOOD if t[0] == 0] == [(0, 6, 6)]
assert sorted((t[1], t[2]) for t in GOOD if t[0] == 1) == [(5, 6), (6, 5)]
assert sorted((t[1], t[2]) for t in GOOD if t[0] == 2) == [(4, 6), (5, 5), (6, 4)]
assert not any(t[0] >= 7 for t in GOOD)

# Solution 2: complement
unr = [len([t for t in ALL if t[0] == a]) for a in range(13)]
assert unr == list(range(13, 0, -1))          # 13, 12, ..., 1
assert sum(unr) == len(ALL) == 91 == comb(14, 2)
greedy_b = [t for t in ALL if t[0] >= 7]
assert len(greedy_b) == 21 == len(splits(5)) == sum(range(1, 7))   # hand 7 first, 5 left: 6+5+...+1
assert 3 * 21 == 63
assert not any(sum(1 for x in t if x >= 7) >= 2 for t in ALL)      # 7+7 = 14 > 12
assert 7 + 7 == 14 > 12
assert 91 - 63 == 28

# sol2-greedy L2: the bars where Bianca gets 7..12 hold 6,5,4,3,2,1
assert unr[7:] == [6, 5, 4, 3, 2, 1] and sum(unr[7:]) == 21
# recap: "no more than the other two together" == "no more than half the candies"
for n in range(1, 20):
    assert all(fair(t) == all(2 * x <= n for x in t) for t in splits(n))

# Traps
assert len(ALL) == 91                         # E: ignore the rule (counts 12,0,0)
assert (12, 0, 0) in ALL and not fair((12, 0, 0))
assert 91 - 2 * 21 == 49                      # D: remove greedy cases for only two kids
assert len([t for t in ALL if t[1] <= 6 and t[2] <= 6]) == 49
sets_fair = {tuple(sorted(t, reverse=True)) for t in GOOD}
assert len(sets_fair) == 7                    # A: only list sets of shares
assert (6, 5, 1) in sets_fair and len({t for t in GOOD if sorted(t) == [1, 5, 6]}) == 6
sets_all = {tuple(sorted(t)) for t in ALL}
assert len(sets_all) == 19                    # B: sets of shares, rule forgotten too

# Variant: 11 candies -> each at most 5 (2a <= 11)
V = [t for t in splits(11) if fair(t)]
assert all(fair(t) == (max(t) <= 5) for t in splits(11))
vrows = [len([t for t in V if t[0] == a]) for a in range(6)]
assert vrows == [0, 1, 2, 3, 4, 5]
assert sorted((t[1], t[2]) for t in V if t[0] == 1) == [(5, 5)]
assert len(V) == 15 == sum(vrows) == comb(13, 2) - 3 * comb(7, 2)
assert 15 not in CHOICES

print("all checks pass: answer 28 (choice C), variant 15")
