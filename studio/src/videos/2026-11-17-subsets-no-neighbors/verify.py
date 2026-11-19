"""Verify 2026-11-17-subsets-no-neighbors (amc_practice_amc8_mock_test_template:c2-797)."""
from itertools import combinations
from math import comb

CHOICES = [89, 128, 144, 233, 1024]
CORRECT_INDEX = 2


def ok_row(s):
    return all(b - a != 1 for a, b in zip(s, s[1:]))


def subsets(nums):
    for k in range(len(nums) + 1):
        yield from combinations(nums, k)


def row_count(n):
    return sum(1 for s in subsets(range(1, n + 1)) if ok_row(s))


def circle_count(n):
    def ok(s):
        if not ok_row(s):
            return False
        return not (n > 1 and 1 in s and n in s)
    return sum(1 for s in subsets(range(1, n + 1)) if ok(s))


# Answer by brute force
ans = row_count(10)
assert ans == 144 and CHOICES[CORRECT_INDEX] == ans, ans

# Solution 1: small cases listed, split for n = 4, the table
assert row_count(1) == 2 and row_count(2) == 3 and row_count(3) == 5
assert [s for s in subsets(range(1, 4)) if ok_row(s)] == [(), (1,), (2,), (3,), (1, 3)]
with4 = [s for s in subsets(range(1, 5)) if ok_row(s) and 4 in s]
without4 = [s for s in subsets(range(1, 5)) if ok_row(s) and 4 not in s]
assert len(without4) == 5 and len(with4) == 3 and row_count(4) == 8
assert all(3 not in s for s in with4)
table = [row_count(n) for n in range(1, 11)]
assert table == [2, 3, 5, 8, 13, 21, 34, 55, 89, 144], table
for n in range(3, 13):
    assert row_count(n) == row_count(n - 1) + row_count(n - 2)
# pinecone fun fact numbers 8 and 13 are in the table
assert 8 in table and 13 in table

# Solution 2: by size, dominoes on a strip of 11 squares
by_size = {}
for s in subsets(range(1, 11)):
    if ok_row(s):
        by_size[len(s)] = by_size.get(len(s), 0) + 1
assert by_size == {0: 1, 1: 10, 2: 36, 3: 56, 4: 35, 5: 6}, by_size
for k, v in by_size.items():
    pieces = 11 - k                   # k dominoes + (11 - 2k) squares
    assert k * 2 + (11 - 2 * k) == 11
    assert comb(pieces, k) == v
assert 2 * 6 > 11                     # six numbers need twelve squares
# example 2, 5, 9 -> 3 dominoes + 5 squares = 8 pieces
ex = (2, 5, 9)
assert ok_row(ex) and 11 - 2 * len(ex) == 5 and len(ex) + 5 == 8
assert 8 * 7 * 6 == 336 and 336 // 6 == 56
assert 9 * 8 // 2 == 36 and 7 * 6 * 5 // 6 == 35
assert sum(by_size.values()) == 144 == 1 + 10 + 36 + 56 + 35 + 6


# Bijection check: tilings of 11 with squares/dominoes <-> good subsets
def tilings(n):
    if n == 0:
        return [[]]
    out = [[1] + t for t in tilings(n - 1)]
    if n >= 2:
        out += [[2] + t for t in tilings(n - 2)]
    return out


def tiling_to_set(t):
    pos, picked = 1, []
    for p in t:
        if p == 2:
            picked.append(pos)
        pos += p
    return tuple(picked)


sets_from_tilings = {tiling_to_set(t) for t in tilings(11)}
assert len(tilings(11)) == 144 == len(sets_from_tilings)
assert all(ok_row(s) and all(1 <= x <= 10 for x in s) for s in sets_from_tilings)

# Traps
assert 89 == row_count(9)                                              # A: one step early
assert 89 == sum(1 for s in subsets(range(1, 11)) if ok_row(s) and 10 not in s)  # A: forgot sets with 10
assert 128 == 2 ** 7 and 128 not in [row_count(n) for n in range(1, 15)]  # B: not in the table
assert 233 == 89 + 144 == row_count(11)                                # D: one step too far
assert 1024 == 2 ** 10 == sum(1 for _ in subsets(range(1, 11)))        # E: no rule

# Variant: 1..10 around a circle (10 and 1 are neighbors)
v = circle_count(10)
one_out = row_count(9)   # 2..10, nine in a row
one_in = row_count(7)    # 3..9, seven in a row
assert one_out == 89 and one_in == 34 and v == one_out + one_in == 123, v
assert v not in CHOICES

print("answer", ans, "choice", "ABCDE"[CORRECT_INDEX])
print("table", table)
print("by size", by_size)
print("variant (circle of 10):", v)
print("all checks pass")
