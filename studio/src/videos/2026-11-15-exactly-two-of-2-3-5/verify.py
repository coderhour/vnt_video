"""Checks for 2026-11-15-exactly-two-of-2-3-5 (amc_practice_amc8_mixed_template:c1-442).
How many whole numbers 1..1000 are multiples of exactly two of 2, 3, 5?  Answer 233 = choice B (index 1)."""

N = 1000
CHOICES = [200, 233, 266, 299, 332]
CORRECT_INDEX = 1


def hits(n, ds):
    return sum(n % d == 0 for d in ds)


def exactly(k, ds, top):
    return [n for n in range(1, top + 1) if hits(n, ds) == k]


# Brute force
ans = len(exactly(2, (2, 3, 5), N))
assert ans == 233 and CHOICES.index(ans) == CORRECT_INDEX, ans

# Hook: which list is longer? multiples of 6 (166) vs exactly-two (233)
m = lambda d, top=N: top // d
assert m(6) == 166 and 6 * 166 == 996 and ans > m(6)

# Solution 1: one pair at a time, all-three (multiples of 30) taken out of each pair
assert (m(6), m(10), m(15), m(30)) == (166, 100, 66, 33)
assert 30 * 33 == 990 and 15 * 66 == 990
groups = {6: m(6) - m(30), 10: m(10) - m(30), 15: m(15) - m(30)}
assert groups == {6: 133, 10: 67, 15: 33}
assert sum(groups.values()) == 233
# each pair group = brute force, and the groups don't overlap
g = {d: {n for n in range(1, N + 1) if n % d == 0 and n % 30} for d in (6, 10, 15)}
assert {d: len(s) for d, s in g.items()} == groups
assert not (g[6] & g[10] or g[6] & g[15] or g[10] & g[15])
assert g[6] | g[10] | g[15] == set(exactly(2, (2, 3, 5), N))
# "every third even number is a multiple of three": multiples of 2 and 3 are the multiples of 6
assert [n for n in range(1, 61) if n % 2 == 0 and n % 3 == 0] == list(range(6, 61, 6))

# Asked: 6 counts, 30 doesn't (all three), 8 doesn't (only one)
assert hits(6, (2, 3, 5)) == 2 and hits(30, (2, 3, 5)) == 3 and hits(8, (2, 3, 5)) == 1

# Solution 2: blocks of thirty
block = exactly(2, (2, 3, 5), 30)
assert block == [6, 10, 12, 15, 18, 20, 24], block
assert [n for n in block if n % 6 == 0] == [6, 12, 18, 24]
assert [n for n in block if n % 10 == 0] == [10, 20] and [n for n in block if n % 15 == 0] == [15]
assert divmod(N, 30) == (33, 10) and 33 * 7 == 231
tail = [n for n in range(991, N + 1) if hits(n, (2, 3, 5)) == 2]
assert tail == [996, 1000] and [n for n in range(1, 11) if hits(n, (2, 3, 5)) == 2] == [6, 10]
assert 231 + len(tail) == 233
# periodicity really holds
assert all(hits(n, (2, 3, 5)) == hits(n + 30, (2, 3, 5)) for n in range(1, 1001))

# Traps: 332 - k*33 for k = 0..4 times the 33 is taken out
pair_sum = m(6) + m(10) + m(15)
assert pair_sum == 332
assert [pair_sum - k * 33 for k in range(5)] == [332, 299, 266, 233, 200]
assert sorted(pair_sum - k * 33 for k in range(5)) == CHOICES
# 332 counts every multiple of 30 three times; 266 = "at least two"
assert pair_sum == sum((n % 6 == 0) + (n % 10 == 0) + (n % 15 == 0) for n in range(1, N + 1))
assert len([n for n in range(1, N + 1) if hits(n, (2, 3, 5)) >= 2]) == 266
assert pair_sum - 3 * 33 == 233 and 3 * 33 == 99
assert 233 - 33 == 200

# Variant: 1..600, exactly two of 3, 4, 5  -> 90
v = len(exactly(2, (3, 4, 5), 600))
assert (600 // 12, 600 // 15, 600 // 20, 600 // 60) == (50, 40, 30, 10)
assert [n for n in range(1, 61) if n % 3 == 0 and n % 4 == 0] == [12, 24, 36, 48, 60]
assert (50 - 10, 40 - 10, 30 - 10) == (40, 30, 20)
assert v == 40 + 30 + 20 == 90, v

print("all checks pass: answer 233 (B), blocks 7 x 33 + 2, traps 332/299/266/200, variant 90")
