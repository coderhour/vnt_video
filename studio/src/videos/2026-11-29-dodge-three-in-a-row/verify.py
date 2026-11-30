"""Verify c1-872 (amc_practice_amc8_counting_template): fewest picks from 1..25 that force 3 consecutive."""
from itertools import combinations
from functools import lru_cache

CHOICES = [13, 16, 17, 18, 19]
CORRECT_INDEX = 3


def has_run(s, r=3):
    s = set(s)
    return any(all(x + i in s for i in range(r)) for x in s)


@lru_cache(None)
def max_safe(n, r=3):
    """Largest subset of 1..n with no r consecutive (DP over trailing run length)."""
    best = {0: 0}  # trailing run length -> max count
    for _ in range(n):
        nb = {}
        for t, c in best.items():
            nb[0] = max(nb.get(0, -1), c)          # skip
            if t + 1 < r:
                nb[t + 1] = max(nb.get(t + 1, -1), c + 1)  # take
        best = nb
    return max(best.values())


def brute_max_safe(n, r=3):
    for k in range(n, -1, -1):
        if any(not has_run(c, r) for c in combinations(range(1, n + 1), k)):
            return k


def fewest(n, r=3):
    return max_safe(n, r) + 1


# brute force cross-check of the DP on small n
for n in range(1, 16):
    assert max_safe(n) == brute_max_safe(n), n

# main answer
assert max_safe(25) == 17
assert fewest(25) == 18 == CHOICES[CORRECT_INDEX]
# brute-ish: every 18-subset has a run <=> no safe 18-set (DP max 17 proves it); 17-set below is safe

# sol1: the dodger list (two in, one out), 1,2,4,5,...,22,23,25
dodge = [x for x in range(1, 26) if x % 3 != 0]
assert dodge[:4] == [1, 2, 4, 5] and dodge[-3:] == [22, 23, 25]
assert 24 not in dodge and 3 not in dodge and 6 not in dodge and 9 not in dodge
assert len(dodge) == 17 and not has_run(dodge)
assert 8 * 2 == 16 and 16 + 1 == 17
# blocks
blocks = [list(range(3 * i + 1, 3 * i + 4)) for i in range(8)]
assert blocks[0] == [1, 2, 3] and blocks[1] == [4, 5, 6] and blocks[-1] == [22, 23, 24]
assert sum(len(b) for b in blocks) == 24 and 25 not in sum(blocks, [])
assert 8 * 2 + 1 == 17 and 17 + 1 == 18
# dodger list takes exactly 2 per block and 25
assert all(len(set(b) & set(dodge)) == 2 for b in blocks) and 25 in dodge

# sol2: walls. Pick k -> 25-k walls -> at most 25-k+1 stretches, each <= 2 picked
assert 25 - 18 == 7 and 7 + 1 == 8 and 8 * 2 == 16 and 16 < 18
assert 25 - 17 == 8 and 8 + 1 == 9 and 9 * 2 == 18 and 18 >= 17
for k in range(26):
    walls = 25 - k
    possible = k <= 2 * (walls + 1)
    assert possible == (k <= max_safe(25)), k

# traps
# 17: largest safe set, not adding one (bank note)
assert CHOICES[2] == max_safe(25)
# 16: two from each block of three, forgetting the lone 25 (stopping without +1)
assert 8 * 2 == 16 == CHOICES[1]
assert len(dodge) > 16  # a 17-pick dodge exists, so 16 not enough
# 13: the odd numbers, every other number
odds = list(range(1, 26, 2))
assert len(odds) == 13 == CHOICES[0] and not has_run(odds)
assert all(b - a == 2 for a, b in zip(odds, odds[1:]))  # no two neighbors
# 19: give the lone 25 two spots like a full block: 8*2+2, plus one
assert 8 * 2 + 2 == 18 and 18 + 1 == 19 == CHOICES[4]
assert fewest(25) < 19

# variant: 1..20, three consecutive
assert 6 * 3 == 18
vblocks = [list(range(3 * i + 1, 3 * i + 4)) for i in range(6)]
assert vblocks[-1] == [16, 17, 18]
vdodge = [x for x in range(1, 21) if x % 3 != 0]
assert vdodge[:4] == [1, 2, 4, 5] and vdodge[-2:] == [19, 20] and 18 not in vdodge
assert len(vdodge) == 14 and not has_run(vdodge)
assert 6 * 2 + 2 == 14
assert max_safe(20) == 14 and fewest(20) == 15
assert brute_max_safe(14) == max_safe(14)

# no off-scale concern: number line of 25 equal cells, no lengths.
print("all checks pass: answer 18 (choice D), variant 15")
