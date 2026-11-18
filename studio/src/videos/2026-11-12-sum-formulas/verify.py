"""Verify every number and claim in the AMC 10 Sum formulas video and its short (run: python3 verify.py)."""
from fractions import Fraction as F


def T(n):            # triangle number 1 + 2 + ... + n
    return n * (n + 1) // 2


def odd(k):          # kth odd number
    return 2 * k - 1


def sq_sum(n):
    return n * (n + 1) * (2 * n + 1) // 6


# --- The four formulas, brute force for n = 1..300 ---
for n in range(1, 301):
    assert sum(range(1, n + 1)) == T(n) == F(n * (n + 1), 2)
    assert sum(odd(k) for k in range(1, n + 1)) == n * n
    assert sum(k * k for k in range(1, n + 1)) == sq_sum(n) and n * (n + 1) * (2 * n + 1) % 6 == 0
    assert sum(k ** 3 for k in range(1, n + 1)) == T(n) ** 2

# --- Hook (intro): 1^3 + ... + 10^3, answered at the end of proof-cubes: T(10) = 55, 55^2 = 3025 ---
assert sum(k ** 3 for k in range(1, 11)) == 3025 and T(10) == 55 and 55 ** 2 == 3025

# --- says / formula: recap figure is the 4 x 5 rectangle of two staircases to 4 (sum 10) ---
assert 2 * T(4) == 4 * 5 and T(4) == 10
# quick checks with n = 3
assert 1 + 3 + 5 == 9 == 3 ** 2
assert 1 + 4 + 9 == 14 and 3 * 4 * 7 == 84 and 84 // 6 == 14
assert 1 + 8 + 27 == 36 and T(3) == 6 and 6 ** 2 == 36

# --- proof-odd: L-shapes (gnomons). Layer k = cells (i, j), 0-based, with max(i, j) = k - 1 ---
for k in range(1, 11):
    cells = [(i, j) for i in range(k) for j in range(k) if max(i, j) == k - 1]
    assert len(cells) == odd(k) == (k - 1) + (k - 1) + 1        # a row, a column, one corner
assert 1 + 3 == 4 and 4 + 5 == 9 and 9 + 7 == 16
assert 3 + 3 + 1 == 7                                           # around the 3 x 3 square

# --- proof-squares: number triangle, n = 4; rows r = 1..n, spots c = 1..r ---
n = 4
spots = [(r, c) for r in range(1, n + 1) for c in range(1, r + 1)]
orig = {s: s[0] for s in spots}                   # row r holds r copies of r (the 4s along the bottom)
A = {(r, c): n - (c - 1) for (r, c) in spots}     # 4s along the left side  (orig turned 120 deg clockwise)
B = {(r, c): n - (r - c) for (r, c) in spots}     # 4s along the right side (orig turned 120 deg counter-clockwise)
assert sum(orig.values()) == 1 + 4 + 9 + 16 == 30 and 2 * 2 == 4 and 3 * 3 == 9


# A and B really are rotations of orig: use the three side distances (i, j, k) = (c-1, r-c, n-r)
def dist(s):
    r, c = s
    return (c - 1, r - c, n - r)


by_dist = {dist(s): s for s in spots}
for s in spots:
    i, j, k = dist(s)
    # orig value = n - k ; rotating the triangle permutes the three side distances cyclically
    assert orig[s] == n - k and A[s] == n - i and B[s] == n - j
    assert orig[by_dist[(j, k, i)]] == n - i == A[s]          # A(s) = orig at the rotated spot
    assert orig[by_dist[(k, i, j)]] == n - j == B[s]
# every spot sums to 2n + 1 = 9; the top spot is 1 + 4 + 4
assert (orig[(1, 1)], A[(1, 1)], B[(1, 1)]) == (1, 4, 4)
assert all(orig[s] + A[s] + B[s] == 2 * n + 1 == 9 for s in spots)
# "step to any neighbour: one number goes up by one, one down by one, one stays"
nbr = [(0, 1), (1, 0), (1, 1), (0, -1), (-1, 0), (-1, -1)]
for s in spots:
    for dr, dc in nbr:
        t = (s[0] + dr, s[1] + dc)
        if t in orig:
            ch = sorted([orig[t] - orig[s], A[t] - A[s], B[t] - B[s]])
            assert ch == [-1, 0, 1]
assert len(spots) == T(4) == 10 and 10 * 9 == 90 and 90 // 3 == 30
# general n
for m in range(1, 40):
    assert 3 * sq_sum(m) == (2 * m + 1) * T(m)

# --- proof-cubes: square of side T(4) = 10 peeled into L-layers k = 1..4, boundaries 1, 3, 6, 10 ---
assert [T(k) for k in range(5)] == [0, 1, 3, 6, 10]
for k in range(1, 30):
    right_arm = k * T(k)          # x in [T(k-1), T(k)], y in [0, T(k)]
    top_arm = T(k - 1) * k        # x in [0, T(k-1)], y in [T(k-1), T(k)]
    assert right_arm + top_arm == T(k) ** 2 - T(k - 1) ** 2 == k ** 3
    assert T(k) + T(k - 1) == k * k                      # two staircases snap into a k x k square
assert 4 * 10 == 40 and 4 * 6 == 24 and 40 + 24 == 64 == 4 ** 3
assert 10 == 1 + 2 + 3 + 4 and 6 == 1 + 2 + 3 and 10 + 6 == 16 == 4 * 4 and 4 * 16 == 64
assert [k * T(k) + T(k - 1) * k for k in (3, 2, 1)] == [27, 8, 1]
assert 3 * 6 + 3 * 3 == 27 and 2 * 3 + 2 * 1 == 8
assert 1 + 8 + 27 + 64 == 100 == 10 ** 2
# staircase picture: columns 0..3, heights 1..4 (blue) + hanging 3, 2, 1 (slate) = 4 each
assert [(c + 1) + (3 - c) for c in range(4)] == [4, 4, 4, 4]

# --- Example 1 (bank amc_practice_amc10_algebra_template:c4-028, d1, answer index 2 = 7500; choices hidden) ---
ex1 = sum(range(101, 200, 2))
assert ex1 == 7500
assert odd(100) == 199 and odd(50) == 99
assert 100 ** 2 == 10000 and 50 ** 2 == 2500 and 10000 - 2500 == 7500
assert len(range(101, 200, 2)) == 50 and F(101 + 199, 2) == 150 and 50 * 150 == 7500   # check by count x mean

# --- Example 2 (bank amc_practice_amc10_algebra_template:c4-044, d1; same question as c4-034), answer 1330 ---
ex2 = sum(k * k for k in range(1, 20, 2))
assert ex2 == 1330
choices2 = [385, 969, 1330, 1771, 2870]
assert choices2[2] == ex2                           # bank correct_index 2
assert sq_sum(20) == 2870 and 20 * 21 == 420 and 420 // 6 == 70 and 70 * 41 == 2870
assert all((2 * k) ** 2 == 4 * k * k for k in range(1, 11))
assert sum((2 * k) ** 2 for k in range(1, 11)) == 4 * sq_sum(10)
assert 10 * 11 * 21 == 2310 and 2310 // 6 == 385 == sq_sum(10) and 4 * 385 == 1540
assert 2870 - 1540 == 1330
assert len(range(1, 20, 2)) == 10
# wrong choices ("if you ..., you'd get ...")
assert sq_sum(20) == 2870                           # forget to take out the evens
assert sq_sum(10) == 385                            # 1^2 .. 10^2 (ten terms, but not the odd ones)
assert ex2 - 19 ** 2 == 969 == sum(k * k for k in range(1, 18, 2))      # stop at 17^2
assert ex2 + 21 ** 2 == 1771 == sum(k * k for k in range(1, 22, 2))     # go on to 21^2

# --- Example 3 (own, after Nicomachus): odd numbers in rows 1 | 3 5 | 7 9 11 | ...; sum of row 10 ---
rows, nxt = [], 1
for r in range(1, 12):
    rows.append([nxt + 2 * i for i in range(r)])
    nxt = rows[-1][-1] + 2
assert rows[0] == [1] and rows[1] == [3, 5] and rows[2] == [7, 9, 11] and rows[3] == [13, 15, 17, 19]
row10 = rows[9]
assert sum(row10) == 1000 == 10 ** 3
assert T(10) == 55 and 55 ** 2 == 3025 and sum(sum(x) for x in rows[:10]) == 3025
assert T(9) == 45 and 9 * 10 // 2 == 45 and 45 ** 2 == 2025 and sum(sum(x) for x in rows[:9]) == 2025
assert 3025 - 2025 == 1000
assert odd(45) == 89 and row10[0] == 91 and row10[-1] == 109 and len(row10) == 10
assert F(91 + 109, 2) == 100 and 10 * 100 == 1000
assert 3 + 5 == 8 == 2 ** 3 and 7 + 9 + 11 == 27 == 3 ** 3
for r in range(1, 11):                              # row r = T(r)^2 - T(r-1)^2 = r^3 (the L-layer)
    assert sum(rows[r - 1]) == T(r) ** 2 - T(r - 1) ** 2 == r ** 3
# rows 1..10 -> 1^3 + ... + 10^3 = 55^2: the cube formula again
assert sum(r ** 3 for r in range(1, 11)) == 3025
choices3 = [100, 1000, 1331, 2025, 3025]
assert choices3[1] == 1000
assert 10 ** 2 == 100                               # ten odd numbers -> 10^2 (only true for the FIRST ten odds)
assert sum(rows[10]) == 1331 == 11 ** 3 and T(11) ** 2 - T(10) ** 2 == 4356 - 3025 == 1331   # one row too far
# 2025: rows 1..9 ; 3025: rows 1..10

# --- Traps ---
# 1: n counts the odds: 1 + 3 + ... + 19 is 10^2 = 100, not 19^2 = 361
assert sum(range(1, 20, 2)) == 100 and odd(10) == 19 and 19 ** 2 == 361
# 2: start at one: 5^2 + ... + 10^2 = 385 - 30 = 355, not the six-term plug-in 91
assert sum(k * k for k in range(5, 11)) == 355 and 1 + 4 + 9 + 16 == 30 and 385 - 30 == 355
assert len(range(5, 11)) == 6 and 6 * 7 * 13 // 6 == 91 == sq_sum(6) and 6 * 7 * 13 == 546
# 3: adding the squares is not squaring the sum: (1+2+3+4)^2 = 100 = cubes sum; squares sum = 30
assert (1 + 2 + 3 + 4) ** 2 == 100 == sum(k ** 3 for k in range(1, 5)) and sq_sum(4) == 30

# --- Short: odds = n^2 with L-shapes up to 5 x 5; use = Example 1 ---
assert [k * k for k in range(1, 6)] == [1, 4, 9, 16, 25] and [odd(k) for k in range(1, 6)] == [1, 3, 5, 7, 9]
assert 1 + 3 + 5 + 7 + 9 == 25 and 4 + 4 + 1 == 9 == odd(5)
# brief: hop top -> (2,1): orig +1, A 0, B -1
assert (orig[(2, 1)] - orig[(1, 1)], A[(2, 1)] - A[(1, 1)], B[(2, 1)] - B[(1, 1)]) == (1, 0, -1)

print("all checks pass")
