"""Checks for 2026-11-30-subset-sums-by-three (amc_practice_amc10_mock_test_template:c2-011)."""
from itertools import combinations
from math import comb

def piles(n):
    """Count subsets of {1..n} by sum mod 3 (brute force)."""
    c = [0, 0, 0]
    for mask in range(1 << n):
        s = sum(i + 1 for i in range(n) if mask >> i & 1)
        c[s % 3] += 1
    return c

# --- Main question
p = piles(12)
assert sum(p) == 4096 == 2 ** 12
assert p == [1376, 1360, 1360], p
choices = [86, 1365, 1375, 1376, 1456]
assert choices.index(p[0]) == 3  # correct_index 3 -> D

# Solution 1: remainder classes, free multiples of 3, x ≡ y (mod 3)
R0, R1, R2 = [3, 6, 9, 12], [1, 4, 7, 10], [2, 5, 8, 11]
assert all(k % 3 == 0 for k in R0) and all(k % 3 == 1 for k in R1) and all(k % 3 == 2 for k in R2)
free = 2 ** 4
assert free == 16
table = {(x, y): comb(4, x) * comb(4, y) for x in range(5) for y in range(5) if (x + 2 * y) % 3 == 0}
assert all((x - y) % 3 == 0 for x, y in table)
assert set(table) == {(0, 0), (1, 1), (2, 2), (3, 3), (4, 4), (0, 3), (3, 0), (1, 4), (4, 1)}
equal = sum(table[(k, k)] for k in range(5))
assert [table[(k, k)] for k in range(5)] == [1, 16, 36, 16, 1] and equal == 70
gaps = table[(0, 3)] + table[(3, 0)] + table[(1, 4)] + table[(4, 1)]
assert [table[(0, 3)], table[(3, 0)], table[(1, 4)], table[(4, 1)]] == [4, 4, 4, 4] and gaps == 16
assert equal + gaps == 86
assert 16 * 86 == 1376
assert comb(4, 2) == 6 and comb(4, 3) == 4

# Solution 2: block by block
block = [0, 0, 0]
for r in range(4):
    for sub in combinations([1, 2, 3], r):
        block[sum(sub) % 3] += 1
assert block == [4, 2, 2]
assert sorted(sum(s) for r in range(4) for s in combinations([1, 2, 3], r)) == [0, 1, 2, 3, 3, 4, 5, 6]
# every block {3k+1,3k+2,3k+3} has the same remainder pattern
for k in range(4):
    b = [0, 0, 0]
    blk = [3 * k + 1, 3 * k + 2, 3 * k + 3]
    for r in range(4):
        for sub in combinations(blk, r):
            b[sum(sub) % 3] += 1
    assert b == [4, 2, 2]

def combine(a, b):
    return [sum(a[i] * b[j] for i in range(3) for j in range(3) if (i + j) % 3 == t) for t in range(3)]

state = [1, 0, 0]
history = [state]
for _ in range(4):
    state = combine(state, block)
    history.append(state)
assert history == [[1, 0, 0], [4, 2, 2], [24, 20, 20], [176, 168, 168], [1376, 1360, 1360]]
leads = [h[0] - h[1] for h in history]
assert leads == [1, 2, 4, 8, 16]
assert all(h[1] == h[2] for h in history)
# "two of each" spreads evenly; the 2 extra zeros copy the piles twice -> lead doubles
for h in history[:-1]:
    even = [2 * sum(h)] * 3
    extra = [2 * v for v in h]
    assert combine(h, block) == [even[i] + extra[i] for i in range(3)]
assert 4096 - 16 == 4080 and 4080 // 3 == 1360 and 4080 % 3 == 0
assert 1360 + 16 == 1376

# --- Traps
assert 4096 // 3 == 1365                 # B: one third rounded down
assert 1376 - 1 == 1375                  # C: drop the empty set
assert (4096 - 1456) / 2 == 1320 and 1456 - 1320 == 136   # E: lead would be 136
assert 86 != 1376                        # A: forgot the free multiples of 3

# --- Variant: subsets of {1..9}
v = piles(9)
assert v == [176, 168, 168], v
vt = {(x, y): comb(3, x) * comb(3, y) for x in range(4) for y in range(4) if (x - y) % 3 == 0}
assert [vt[(k, k)] for k in range(4)] == [1, 9, 9, 1] and vt[(0, 3)] + vt[(3, 0)] == 2
assert sum(vt.values()) == 22 and 2 ** 3 * 22 == 176
assert (512 + 2 * 8) // 3 == 176 and (512 - 8) // 3 == 168
print("all checks passed")
