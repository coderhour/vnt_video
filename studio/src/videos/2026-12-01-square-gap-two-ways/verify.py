"""Verify every number in 2026-12-01-square-gap-two-ways.

Question (amc_practice_amc10_mock_test_template:c2-073): how many n in 1..100 can be written as
x^2 - y^2 with x, y positive integers in exactly two ways? Choices 22, 24, 26, 28, 30; answer 26 (C, index 2).
"""
from collections import Counter, defaultdict


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def is_prime(p):
    return p > 1 and all(p % k for k in range(2, int(p ** 0.5) + 1))


# ---- brute force over (x, y) ----
ways = Counter()
reps = defaultdict(list)
for x in range(1, 60):          # x^2 - (x-1)^2 = 2x - 1 <= 100 needs x <= 50
    for y in range(1, x):
        n = x * x - y * y
        if n <= 100:
            ways[n] += 1
            reps[n].append((x, y))
two = sorted(n for n in range(1, 101) if ways[n] == 2)
assert len(two) == 26, len(two)
CHOICES = [22, 24, 26, 28, 30]
assert CHOICES.index(len(two)) == 2  # bank correct_index 2 (C)
assert two == [15, 21, 24, 27, 32, 33, 35, 39, 40, 51, 55, 56, 57, 60, 64, 65, 69, 77, 81, 84, 85, 87, 88, 91,
               93, 95]

# ---- hook: 15 vs 16 ----
assert sorted(reps[15]) == [(4, 1), (8, 7)]
assert reps[16] == [(5, 3)]
assert 8 * 8 - 7 * 7 == 15 and 64 - 49 == 15 and 16 - 1 == 15 and 25 - 9 == 16

# ---- identity: x^2 - y^2 = gap * sum, sum - gap = 2y ----
for x in range(1, 60):
    for y in range(1, x):
        g, s = x - y, x + y
        assert x * x - y * y == g * s and s - g == 2 * y and s > g and (s - g) % 2 == 0

# ---- Solution 1: gap rows on a hundred chart ----
rows = {}
for g in range(1, 20):
    row = [g * s for s in range(g + 2, 200, 2) if g * s <= 100]
    if row:
        rows[g] = row
assert sorted(rows) == list(range(1, 10))            # gaps 1..9; gap 10 starts at 10*12 = 120
assert 10 * 12 == 120
assert rows[1] == list(range(3, 100, 2))             # every odd number 3..99
assert rows[2] == list(range(8, 101, 4))             # every multiple of 4 from 8 to 100
assert rows[3][0] == 15 and rows[3][-1] == 99 == 3 * 33 and rows[3] == [3 * s for s in range(5, 34, 2)]
assert rows[9] == [99] == [9 * 11]
row_lens = {g: len(r) for g, r in rows.items()}
assert row_lens == {1: 49, 2: 24, 3: 15, 4: 10, 5: 7, 6: 5, 7: 3, 8: 2, 9: 1}, row_lens
print("gap rows:", rows)
dots = Counter(n for r in rows.values() for n in r)
assert dots == ways                                   # rows = exactly the ways
assert dots[16] == 1 and dots[15] == 2 and dots[45] == 3 and dots[96] == 4
assert max(dots.values()) == 4 and [n for n in dots if dots[n] == 4] == [96]
per_decade = [sum(1 for n in two if 10 * k < n <= 10 * k + 10) for k in range(10)]
assert per_decade == [0, 1, 3, 5, 0, 5, 3, 1, 5, 3], per_decade   # chart-row counts (none is a choice value)
assert not set(per_decade) & set(CHOICES)
assert sum(per_decade) == 26

# ---- Solution 2: factor pairs, three families ----
def pairs(n, strict=True, parity=True):
    return [(d, n // d) for d in divisors(n)
            if (d < n // d if strict else d <= n // d) and (not parity or (d - n // d) % 2 == 0)]

for n in range(1, 101):
    assert len(pairs(n)) == ways[n]                    # one way per same-parity pair d < e
# family 1: n = 2 mod 4 -> no ways
assert all(ways[n] == 0 for n in range(2, 101, 4))
# family 2: odd n -> every pair works
odd_two = [n for n in range(1, 101, 2) if len(pairs(n, parity=False)) == 2]
assert odd_two == [n for n in two if n % 2 == 1] and len(odd_two) == 18
pq = sorted(p * q for p in range(3, 100) for q in range(p + 1, 100) if is_prime(p) and is_prime(q) and p * q <= 100)
assert len(pq) == 16
groups = {p: [q for q in range(p + 1, 100) if is_prime(q) and p * q <= 100] for p in (3, 5, 7)}
assert groups == {3: [5, 7, 11, 13, 17, 19, 23, 29, 31], 5: [7, 11, 13, 17, 19], 7: [11, 13]}
assert [len(v) for v in groups.values()] == [9, 5, 2]
assert sorted(set(odd_two) - set(pq)) == [27, 81]
assert pairs(27) == [(1, 27), (3, 9)] and pairs(81) == [(1, 81), (3, 27)] and 9 * 9 == 81
assert pairs(15) == [(1, 15), (3, 5)]
# family 3: n = 4m, pairs (2a, 2b), ab = m, a < b
for m in range(1, 26):
    assert len(pairs(4 * m)) == len([(a, m // a) for a in divisors(m) if a < m // a])
ms = [m for m in range(1, 26) if len([a for a in divisors(m) if a < m // a]) == 2]
assert ms == [6, 8, 10, 14, 15, 16, 21, 22]
four_two = [4 * m for m in ms]
assert four_two == [24, 32, 40, 56, 60, 64, 84, 88] == [n for n in two if n % 4 == 0]
assert [a for a in divisors(4) if a <= 4 // a] == [1, 2]   # 16 = 4*4: 1x4 plus the tie 2x2 -> one way
assert 18 + 8 == 26

# ---- traps ----
def count(strict_odd=True, strict_four=True):
    c = 0
    for n in range(1, 101):
        if n % 2 == 1:
            k = len(pairs(n, strict=strict_odd))
        elif n % 4 == 0:
            k = len(pairs(n, strict=strict_four))
        else:
            k = 0
        c += k == 2
    return c

# E 30: ties count (y = 0)
assert count(False, False) == 30
tie_list = [n for n in range(1, 101) if len(pairs(n, strict=False)) == 2]
assert sorted(set(tie_list) - set(two)) == [9, 16, 25, 36, 49, 100]
assert sorted(set(two) - set(tie_list)) == [64, 81]
assert len(pairs(64, strict=False)) == 3 and len(pairs(81, strict=False)) == 3
assert 26 + 6 - 2 == 30
# D 28: ties counted in the odd family only
assert count(False, True) == 28 and 26 + 3 - 1 == 28
# B 24: dropping the perfect squares 64 and 81
assert [n for n in two if int(n ** 0.5) ** 2 == n] == [64, 81] and 26 - 2 == 24
# A 22: only two-different-primes shapes (n = pq odd, m = pq)
only_pq = [n for n in two if (n % 2 and n in pq) or (n % 4 == 0 and (n // 4) in
                                                   [p * q for p in range(2, 26) for q in range(p + 1, 26)
                                                    if is_prime(p) and is_prime(q)])]
assert len(only_pq) == 22 and sorted(set(two) - set(only_pq)) == [27, 32, 64, 81]

# ---- variant: exactly THREE ways, 1..100 ----
three = sorted(n for n in range(1, 101) if ways[n] == 3)
assert three == [45, 48, 63, 72, 75, 80, 99] and len(three) == 7
assert [n for n in three if n % 2] == [45, 63, 75, 99]
assert pairs(45) == [(1, 45), (3, 15), (5, 9)] and pairs(63) == [(1, 63), (3, 21), (7, 9)]
assert pairs(75) == [(1, 75), (3, 25), (5, 15)] and pairs(99) == [(1, 99), (3, 33), (9, 11)]
m3 = [m for m in range(1, 26) if len([a for a in divisors(m) if a < m // a]) == 3]
assert m3 == [12, 18, 20] and [4 * m for m in m3] == [48, 72, 80]
VCHOICES = [5, 6, 7, 8, 9]
assert VCHOICES.index(7) == 2

print("answer:", len(two), "variant:", len(three))
print("all checks pass")
