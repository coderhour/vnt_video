"""Verification for amc_practice_amc10_mock_test_template:c2-101.
r(n) = remainder of n^3 divided by 2n+1; find r(1)+...+r(100). Choices 4950, 5050, 5075, 5100, 5125 (correct C = 5075).
Run: python3 verify.py (asserts everything spoken or shown)."""
from fractions import Fraction as F

def r(n):
    return n ** 3 % (2 * n + 1)

N = 100
total = sum(r(n) for n in range(1, N + 1))
assert total == 5075
choices = [4950, 5050, 5075, 5100, 5125]
assert choices.index(total) == 2  # bank correct_index

# --- Solution 1: hand divisions, table in rows of four, row sums ---
assert (r(1), r(2), r(3), r(4)) == (1, 3, 6, 1)
assert (1 % 3, 8 % 5, 27 % 7, 64 % 9) == (1, 3, 6, 1)
rows = [[r(n) for n in range(4 * m + 1, 4 * m + 5)] for m in range(25)]
assert rows[:4] == [[1, 3, 6, 1], [4, 8, 13, 2], [7, 13, 20, 3], [10, 18, 27, 4]]
for c, step in zip(range(4), (3, 5, 7, 1)):  # column steps
    assert all(rows[m + 1][c] - rows[m][c] == step for m in range(24))
assert 3 + 5 + 7 + 1 == 16
row_sums = [sum(x) for x in rows]
assert row_sums[:4] == [11, 27, 43, 59]
assert all(row_sums[m] == 16 * m + 11 for m in range(25))
assert rows[24] == [73, 123, 174, 25]  # n = 97..100
assert row_sums[24] == 11 + 24 * 16 == 395
assert 11 + 395 == 406 and 406 // 2 == 203 and 25 * 203 == 5075

# --- Solution 2: times eight ---
for n in range(1, 2000):
    d = 2 * n + 1
    assert (8 * n ** 3 + 1) % d == 0          # 8n^3 is one short of a multiple
    assert (8 * r(n) + 1) % d == 0            # so 8r + 1 is a multiple
    k = (8 * r(n) + 1) // d
    assert k in (1, 3, 5, 7) and k == d % 8   # copies = (2n+1) mod 8
assert 8 * 27 == 216 and 217 == 7 * 31
assert 343 == 22 * 15 + 13 and 8 * 13 + 1 == 7 * 15
# each odd residue times itself leaves 1 on division by 8; 3 times others does not
assert [(3 * k) % 8 for k in (1, 3, 5, 7)] == [3, 1, 7, 5]
assert all((k * k) % 8 == 1 for k in (1, 3, 5, 7))
# row m formulas: n = 4m+1, 4m+2, 4m+3, 4m+4
for m in range(0, 500):
    assert 2 * (4 * m + 1) + 1 == 8 * m + 3 and 3 * (8 * m + 3) == 24 * m + 9
    assert (r(4*m+1), r(4*m+2), r(4*m+3), r(4*m+4)) == (3*m+1, 5*m+3, 7*m+6, m+1)
    assert (3*m+1) + (5*m+3) + (7*m+6) + (m+1) == 16 * m + 11
assert sum(range(25)) == 300 and 16 * 300 == 4800 and 25 * 11 == 275 and 4800 + 275 == 5075
# column sums (on screen only, optional)
cols = [sum(row[c] for row in rows) for c in range(4)]
assert cols == [925, 1575, 2250, 325] and sum(cols) == 5075

# --- Traps ---
assert all(s % 2 == 1 for s in row_sums)          # every row sum odd -> total odd
assert [c % 2 for c in choices] == [0, 0, 1, 0, 1]
assert sum(r(n) for n in range(1, 100)) == 5050 and r(100) == 25   # B: stop at 99
assert sum(range(1, 101)) == 5050                                   # B look-alike
assert 5100 - 5075 == 25                                            # D: 25 too many
# E: sign slip 8r = 1 (mod 2n+1) -> remainder 2n+1-r
for n in range(1, N + 1):
    d = 2 * n + 1
    rr = d - r(n)
    assert (8 * rr - 1) % d == 0 and 0 < rr < d
assert sum(2 * n + 1 for n in range(1, N + 1)) == 10200
assert 10200 - 5075 == 5125

# --- Variant: remainder of n^2 divided by 2n+1, sum for n = 1..20 ---
def v(n):
    return n * n % (2 * n + 1)
vt = sum(v(n) for n in range(1, 21))
assert vt == 230
for n in range(1, 2000):
    d = 2 * n + 1
    assert (4 * n * n - 1) % d == 0 and (4 * v(n) - 1) % d == 0
for m in range(0, 500):
    assert (v(2*m+1), v(2*m+2)) == (m + 1, 3 * m + 4)
    assert (m + 1) + (3 * m + 4) == 4 * m + 5
assert [v(n) for n in range(1, 5)] == [1, 4, 2, 7]
assert sum(range(10)) == 45 and 4 * 45 + 50 == 230
print("all checks pass: answer 5075 (C); variant 230")
