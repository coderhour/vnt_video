"""Verify amc_practice_amc8_counting_template:c1-877 (marble colors tie) and every number the narration states."""
from itertools import product

CHOICES = [4, 10, 27, 28, 30]
CORRECT_INDEX = 3


def tie(counts):
    """Two colors she is actually holding (count > 0) appear the same number of times."""
    held = [c for c in counts if c > 0]
    return len(held) != len(set(held))


def tie_with_zero(counts):
    """Alternative reading: a color with 0 marbles also 'appears' 0 times."""
    return len(counts) != len(set(counts))


def hands(n, colors, cap):
    return [h for h in product(range(cap + 1), repeat=colors) if sum(h) == n]


def fewest_sure(colors, cap, pred=tie):
    """Smallest n such that n and every larger draw size up to the whole bag force a tie."""
    total = colors * cap
    sure = [n for n in range(total + 1) if all(pred(h) for h in hands(n, colors, cap))]
    # threshold: smallest n from which every size on is sure
    n = total
    while n - 1 in sure:
        n -= 1
    return n, sure


ans, sure = fewest_sure(3, 10)
assert ans == 28 == CHOICES[CORRECT_INDEX], ans
assert sure == [28, 29, 30], sure  # under the 'held colors' reading only 28+ is ever sure
# 27 fails only through 10, 9, 8 in some order
bad27 = [h for h in hands(27, 3, 10) if not tie(h)]
assert sorted(set(tuple(sorted(h, reverse=True)) for h in bad27)) == [(10, 9, 8)]
assert len(bad27) == 6
# biggest tie-free hand
assert max(sum(h) for h in product(range(11), repeat=3) if len(set(h)) == 3) == 27 == 10 + 9 + 8
# at 28 every color is held (>= 8 each), so the zero reading can't matter at the answer
assert all(min(h) >= 8 for h in hands(28, 3, 10))
# alternative reading (zero counts tie too): 0, 1, 2 marbles would be "sure", not a choice -> note only
_, sure0 = fewest_sure(3, 10, tie_with_zero)
assert sure0 == [0, 1, 2, 28, 29, 30], sure0  # 0-2 "sure" under this reading: not a choice

# Solution 2: leftovers 10-c must be different; smallest three different leftovers 0,1,2 -> 3
assert 0 + 1 + 2 == 3 and 30 - 3 == 27 and 27 + 1 == 28
assert min(sum(10 - c for c in h) for h in product(range(11), repeat=3) if len(set(h)) == 3) == 3

# Traps (as spoken)
assert 3 + 1 == 4  # classic: 3 colors + 1 -> two of the same color
assert (3, 1, 0) in hands(4, 3, 10) and not tie((3, 1, 0))  # "three red, one blue, no green": no tie
assert sum((5, 3, 2)) == 10 and not tie((5, 3, 2))  # ten marbles, three different counts
assert not tie((10, 9, 8)) and sum((10, 9, 8)) == 27  # 27: biggest tie-free hand
assert tie((10, 10, 10)) and 10 * 3 == 30  # whole bag ties, but 28 < 30
assert 28 < 30

# Variant: four colors, ten each
v, _ = fewest_sure(4, 10)
assert v == 35, v
assert 10 + 9 + 8 + 7 == 34 and 34 + 1 == 35
assert 0 + 1 + 2 + 3 == 6 and 40 - 6 == 34 and 4 * 10 == 40
assert not tie((10, 9, 8, 7))

print("OK: answer 28 (choice D), variant 35")
