"""Verify: unimodal permutations of 1..7 with a2 < a5 (answer 44, choice C)."""
from itertools import permutations, product
from math import comb


def unimodal(p):
    k = p.index(max(p))
    return all(p[i] < p[i + 1] for i in range(k)) and all(p[i] > p[i + 1] for i in range(k, len(p) - 1))


def mountains(n):
    return [p for p in permutations(range(1, n + 1)) if unimodal(p)]


M7 = mountains(7)
assert len(M7) == 64 == 2 ** 6
import math
assert math.factorial(7) == 5040
good = [p for p in M7 if p[1] < p[4]]
assert len(good) == 44
choices = [24, 32, 44, 48, 52]
assert choices.index(44) == 2  # correct_index

# Solution 1: casework on the peak position k (7 at a_k); left set L of size k-1, increasing; right decreasing.
by_k = {}
for k in range(1, 8):
    by_k[k] = sum(1 for p in good if p.index(7) == k - 1)
    assert sum(1 for p in M7 if p.index(7) == k - 1) == comb(6, k - 1)
assert by_k == {1: 0, 2: 0, 3: 6, 4: 16, 5: 15, 6: 6, 7: 1}
# k=3: need 5 and 6 both on the right -> left pair from {1,2,3,4}
assert all(({5, 6} <= set(p[3:])) == (p[1] < p[4]) for p in M7 if p.index(7) == 2)
assert comb(4, 2) == 6 and comb(6, 2) == 15
# k=4: fails exactly when 5 and 6 both on the left
assert all(({5, 6} <= set(p[:3])) == (p[1] > p[4]) for p in M7 if p.index(7) == 3)
assert comb(6, 3) - 4 == 16
assert comb(6, 4) == 15 and comb(6, 5) + comb(6, 6) == 7
assert 0 + 0 + 6 + 16 + 15 + 6 + 1 == 44

# Solution 2: place 1..6 at the left or right end of the open spots, 7 last.
def build(moves, n=7):
    spots = [None] * n
    lo, hi = 0, n - 1
    for v, m in enumerate(moves, start=1):
        if m == 'L':
            spots[lo] = v; lo += 1
        else:
            spots[hi] = v; hi -= 1
    assert lo == hi
    spots[lo] = n
    return tuple(spots)

built = {build(m): m for m in product('LR', repeat=6)}
assert set(built) == set(M7)  # every LR string gives a different mountain, all 64
# a2 < a5  <=>  at least two L among the first four moves
for p, m in built.items():
    assert (p[1] < p[4]) == (m[:4].count('L') >= 2)
first4 = [m for m in product('LR', repeat=4)]
assert sum(1 for m in first4 if m.count('L') == 0) == 1
assert sum(1 for m in first4 if m.count('L') == 1) == 4
assert sum(1 for m in first4 if m.count('L') >= 2) == 11 == 16 - 1 - 4 == 6 + 4 + 1
assert 11 * 4 == 44

# Example from the build animation: moves L R L R R L -> 1 3 6 7 5 4 2
assert build('LRLRRL') == (1, 3, 6, 7, 5, 4, 2)
ex = build('LRLRRL'); assert ex[1] < ex[4]  # 3 < 5
ex2 = build('RRRLLL'); assert ex2 == (4, 5, 6, 7, 3, 2, 1) and ex2[1] > ex2[4]

# Traps
assert sum(1 for m in first4 if m.count('L') == 2) * 4 == 24      # A: exactly two
assert 64 // 2 == 32                                               # B: half
assert 64 - 4 * 4 == 48                                            # D: only subtract exactly one L
assert (32 - 1 - 5) * 2 == 52                                      # E: first five moves
assert sum(1 for m in product('LR', repeat=5) if m.count('L') >= 2) == 26
# trap B: the split really isn't even
assert len(good) != 64 - len(good) and 64 - len(good) == 20

# Variant: mountains of 1..6 with a2 < a4 -> 22
M6 = mountains(6)
assert len(M6) == 32
v = [p for p in M6 if p[1] < p[3]]
assert len(v) == 22
# moves for 1..5 (6 last): a2 = 2nd left, a4 = 3rd right -> at least two L in first four, move 5 free
built6 = {build(m, 6): m for m in product('LR', repeat=5)}
assert set(built6) == set(M6)
for p, m in built6.items():
    assert (p[1] < p[3]) == (m[:4].count('L') >= 2)
assert 11 * 2 == 22
# variant by peak: k=3: 6 of 10; k=4: all 10; k=5,6: 5+1
vk = {k: sum(1 for p in v if p.index(6) == k - 1) for k in range(1, 7)}
assert vk == {1: 0, 2: 0, 3: 6, 4: 10, 5: 5, 6: 1}
print("all checks pass: answer 44 (C); variant 22")
