"""Checks for 2026-12-01-no-doubles-chains (amc_practice_amc10_mock_test_template:c4-058).
Question: subsets of {1..20} (empty set counts) with no two numbers where one is twice the other."""
from math import prod


def brute(n):
    """Count subsets of {1..n} with no x, 2x both in, by bitmask brute force."""
    bad = [(1 << (x - 1)) | (1 << (2 * x - 1)) for x in range(1, n // 2 + 1)]
    return sum(1 for m in range(1 << n) if all(m & b != b for b in bad))


def chains(n):
    """Doubling chains: odd m, m, 2m, 4m, ... <= n."""
    out = []
    for m in range(1, n + 1, 2):
        c = []
        x = m
        while x <= n:
            c.append(x)
            x *= 2
        out.append(c)
    return out


def path_count(k):
    """No-two-neighbours subsets of a row of k: brute force."""
    return sum(1 for m in range(1 << k) if m & (m >> 1) == 0)


# --- main question -------------------------------------------------------
ANSWER = 93600
choices = [27648, 46800, 72000, 93600, 187200]
assert brute(20) == ANSWER
assert choices.index(ANSWER) == 3  # bank correct_index 3 (choice D)

ch = chains(20)
assert ch == [[1, 2, 4, 8, 16], [3, 6, 12], [5, 10, 20], [7, 14], [9, 18],
              [11], [13], [15], [17], [19]]
assert len(ch) == 10  # "ten tiny puzzles"
assert max(len(c) for c in ch) == 5  # "the biggest has only five numbers"
assert 2 ** 20 == 1048576 > 1_000_000  # "over a million subsets"

# Only neighbours in a chain clash: x and 2x always sit in the same chain, next to each other.
for c in ch:
    for i, a in enumerate(c):
        for j, b in enumerate(c):
            if b == 2 * a:
                assert j == i + 1

# Row counts (Solution 1 lists them, Solution 2 builds them): 2, 3, 5, 8, 13
row = {k: path_count(k) for k in range(1, 6)}
assert row == {1: 2, 2: 3, 3: 5, 4: 8, 5: 13}
for k in range(3, 6):
    assert row[k] == row[k - 1] + row[k - 2]  # last number out + last number in

# Solution 1: the explicit lists
three = [s for s in [(), (3,), (6,), (12,), (3, 6), (3, 12), (6, 12), (3, 6, 12)]
         if not any(2 * a in s for a in s)]
assert three == [(), (3,), (6,), (12,), (3, 12)]
from itertools import combinations
long_chain = [1, 2, 4, 8, 16]
by_size = {}
for r in range(6):
    ok = [s for s in combinations(long_chain, r) if not any(2 * a in s for a in s)]
    by_size[r] = ok
assert [len(by_size[r]) for r in range(6)] == [1, 5, 6, 1, 0, 0]
assert by_size[2] == [(1, 4), (1, 8), (1, 16), (2, 8), (2, 16), (4, 16)]
assert by_size[3] == [(1, 4, 16)]
assert 1 + 5 + 6 + 1 == 13

assert prod(row[len(c)] for c in ch) == ANSWER
assert 13 * 5 * 5 * 3 * 3 * 2 ** 5 == ANSWER
assert 13 * 25 == 325 and 325 * 9 == 2925 and 2925 * 32 == ANSWER
# Recap/sol2 grouping on screen: 13 x 25 x 9 x 32
assert 5 * 5 == 25 and 3 * 3 == 9 and 2 ** 5 == 32

# --- traps ---------------------------------------------------------------
# A 27648: at most ONE number from each chain (chain of k -> k+1 choices)
assert prod(len(c) + 1 for c in ch) == 27648 == 6 * 4 * 4 * 3 * 3 * 2 ** 5
# B 46800: one free single left out (2^4 instead of 2^5) halves the answer
assert 13 * 5 * 5 * 3 * 3 * 2 ** 4 == 46800 == ANSWER // 2
# C 72000: long chain counted as 10, e.g. only the "skip one" pairs (1,4),(2,8),(4,16)
skip_one = [(1, 4), (2, 8), (4, 16)]
assert all(p in by_size[2] for p in skip_one)
assert 1 + 5 + 3 + 1 == 10
assert 10 * 5 * 5 * 3 * 3 * 2 ** 5 == 72000
# E 187200: twice the answer = one free number too many (2^6)
assert 13 * 5 * 5 * 3 * 3 * 2 ** 6 == 187200 == 2 * ANSWER
# No wrong choice equals the answer
assert all(c != ANSWER for i, c in enumerate(choices) if i != 3)

# --- variant: 1 to 15 -----------------------------------------------------
VAR = 5760
cv = chains(15)
assert cv == [[1, 2, 4, 8], [3, 6, 12], [5, 10], [7, 14], [9], [11], [13], [15]]
assert prod(row[len(c)] for c in cv) == VAR == 8 * 5 * 3 * 3 * 2 ** 4
assert 8 * 5 == 40 and 40 * 9 == 360 and 360 * 16 == VAR
assert brute(15) == VAR

print("all checks pass: answer", ANSWER, "variant", VAR)
