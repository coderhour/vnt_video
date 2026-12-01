"""Verify 2026-11-30-no-neighbor-groups (amc_practice_amc10_counting_template:c5-075).

Q: split 1..8 into 4 nonempty unordered groups, no group holds two consecutive numbers.
Answer 301 (choice C, correct_index 2).
"""
from itertools import product


def partitions(n):
    """All set partitions of 1..n as lists of sets (restricted growth strings)."""
    def rec(i, blocks):
        if i > n:
            yield [set(b) for b in blocks]
            return
        for b in blocks:
            b.append(i)
            yield from rec(i + 1, blocks)
            b.pop()
        blocks.append([i])
        yield from rec(i + 1, blocks)
        blocks.pop()
    yield from rec(1, [])


def ok(p):
    return all(not (x in b and x + 1 in b) for b in p for x in b)


def count(n, k, rule):
    return sum(1 for p in partitions(n) if len(p) == k and (ok(p) or not rule))


# --- main answer, brute force
ans = count(8, 4, True)
assert ans == 301, ans
choices = [63, 90, 301, 350, 1701]
assert choices.index(ans) == 2  # correct_index

# --- small example: 1..4 into 3 groups, no neighbors -> exactly these 3
small = sorted(sorted(map(sorted, p)) for p in partitions(4) if len(p) == 3 and ok(p))
assert small == sorted([sorted([[1, 3], [2], [4]]), sorted([[1, 4], [2], [3]]), sorted([[1], [2, 4], [3]])]), small

# --- Solution 1: placement table f(n,k) = (k-1) f(n-1,k) + f(n-1,k-1), f(1,1)=1
f = {(1, 1): 1}
for n in range(2, 9):
    for k in range(1, 5):
        f[(n, k)] = (k - 1) * f.get((n - 1, k), 0) + f.get((n - 1, k - 1), 0)
table = [[f.get((n, k), 0) for k in range(1, 5)] for n in range(1, 9)]
assert table == [
    [1, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 1, 3, 1],
    [0, 1, 7, 6],
    [0, 1, 15, 25],
    [0, 1, 31, 90],
    [0, 1, 63, 301],
], table
for n in range(1, 9):
    for k in range(1, 5):
        assert f.get((n, k), 0) == count(n, k, True), (n, k)
assert 5 * 0 + 3 * 2 + 1 == 7 == f[(5, 3)]          # "three times two plus one"
assert 25 * 3 + 15 == 90 == f[(7, 4)]
assert 90 * 3 + 31 == 270 + 31 == 301 == f[(8, 4)]

# --- Solution 2: no-neighbor (n, k) equals ordinary (n-1, k-1)
for n in range(2, 10):
    for k in range(2, n + 1):
        assert count(n, k, True) == count(n - 1, k - 1, False), (n, k)
# inclusion-exclusion for 1..7 into 3 ordinary groups
assert 3 ** 7 == 2187 and 3 * 2 ** 7 == 384
assert 2187 - 384 + 3 == 1806 and 1806 // 6 == 301 and 1806 % 6 == 0
onto = sum(1 for t in product(range(3), repeat=7) if len(set(t)) == 3)
assert onto == 1806
# the 3 "all in one box" labelings are removed twice by 3*2^7
assert sum(1 for t in product(range(3), repeat=7) if len(set(t)) == 1) == 3
assert count(7, 3, False) == 301

# --- traps
assert count(8, 4, False) == 1701   # E: forget the neighbor rule
assert count(7, 4, False) == 350    # D: shrink the numbers but keep 4 groups
assert count(7, 4, True) == 90      # B: stop one number early (table row 7)
assert count(8, 3, True) == 63      # A: only three groups (table row 8, column 3)
assert count(7, 2, False) == 63     # ... same as 1..7 into 2 ordinary groups

# --- variant: 1..7 into 3 groups, no neighbors -> 31
v = count(7, 3, True)
assert v == 31 == f[(7, 3)]
assert count(6, 2, False) == 31
assert 2 ** 6 == 64 and 64 - 2 == 62 and 62 // 2 == 31

print("all checks pass: answer 301, variant 31")
