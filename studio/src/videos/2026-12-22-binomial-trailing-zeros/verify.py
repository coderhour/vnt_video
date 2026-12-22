"""Checks for 2026-12-22-binomial-trailing-zeros (amc_practice_amc10_number_theory_template:c2-026).
How many zeros does C(4048, 2024) end with?  Choices 2, 3, 4, 5, 7 -> 3 (index 1)."""
from math import comb


def zeros(n):
    s = str(n)
    return len(s) - len(s.rstrip('0'))


def vp(n, p):  # exponent of p in n (brute force)
    k = 0
    while n % p == 0:
        n //= p; k += 1
    return k


def ladder(n, p):  # Legendre rows floor(n/p^k)
    rows, m = [], p
    while m <= n:
        rows.append(n // m); m *= p
    return rows


def digits(n, b):
    d = []
    while n:
        d.append(n % b); n //= b
    return d[::-1]


def carries(a, b, base):  # carries when adding a + b in base
    c = cnt = 0
    while a or b or c:
        s = a % base + b % base + c
        c = 1 if s >= base else 0
        cnt += c
        a //= base; b //= base
    return cnt


N = comb(4048, 2024)
choices = [2, 3, 4, 5, 7]
assert zeros(N) == 3 and choices.index(3) == 1  # bank correct_index = 1

# Solution 1: Legendre ladders
assert ladder(4048, 5) == [809, 161, 32, 6, 1] and sum(ladder(4048, 5)) == 1009
assert ladder(2024, 5) == [404, 80, 16, 3]  # 3125 rung gives 0
assert 2024 // 3125 == 0 and sum(ladder(2024, 5)) == 503 and 2 * 503 == 1006
assert 1009 - 1006 == 3 == vp(N, 5)
assert ladder(4048, 2) == [2024, 1012, 506, 253, 126, 63, 31, 15, 7, 3, 1]
assert ladder(2024, 2) == [1012, 506, 253, 126, 63, 31, 15, 7, 3, 1]
assert ladder(4048, 2)[1:] == ladder(2024, 2)  # top ladder = 2024 + bottom ladder
assert sum(ladder(2024, 2)) == 2017 and 2024 + 2017 == 4041 == sum(ladder(4048, 2))
assert 2 * 2017 == 4034 and 4041 - 4034 == 7 == vp(N, 2)
assert min(3, 7) == 3

# row-by-row differences are 0 or 1 (five table): 809-808, 161-160, 32-32, 6-6, 1-0
diffs = [t - 2 * b for t, b in zip(ladder(4048, 5), ladder(2024, 5) + [0])]
assert diffs == [1, 1, 0, 0, 1]
assert [2 * 404, 2 * 80, 2 * 16, 2 * 3, 2 * 0] == [808, 160, 32, 6, 0]
# general fact: floor(2a/m) - 2 floor(a/m) is 0 or 1, = 1 iff 2*(a mod m) >= m
for a in range(1, 3000):
    for m in (2, 4, 5, 25, 125):
        d = (2 * a) // m - 2 * (a // m)
        assert d in (0, 1) and d == (1 if 2 * (a % m) >= m else 0)

# Solution 2: carries (Kummer)
assert digits(2024, 5) == [3, 1, 0, 4, 4]
assert 3 * 625 + 1 * 125 + 0 * 25 + 4 * 5 + 4 == 2024
assert digits(4048, 5) == [1, 1, 2, 1, 4, 3]  # 31044 + 31044 = 112143 (base 5)
# column by column (right to left): 4+4=8=1·5+3 carry; 4+4+1=9=1·5+4 carry; 0+0+1=1; 1+1=2; 3+3=6=1·5+1 carry
assert 4 + 4 == 5 + 3 and 4 + 4 + 1 == 5 + 4 and 0 + 0 + 1 == 1 and 1 + 1 == 2 and 3 + 3 == 5 + 1
assert carries(2024, 2024, 5) == 3
# carry out of column k <-> row 5^k gives 1: columns 1, 2, 5 <-> rows 5, 25, 3125
col_carry = []
c = 0
for d in digits(2024, 5)[::-1]:
    c = 1 if 2 * d + c >= 5 else 0
    col_carry.append(c)
assert col_carry == [1, 1, 0, 0, 1] == diffs
assert digits(2024, 2) == [1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 0] and bin(2024).count('1') == 7
assert carries(2024, 2024, 2) == 7
# Kummer holds in general for central binomials
for n in range(1, 400):
    assert vp(comb(2 * n, n), 5) == carries(n, n, 5) and vp(comb(2 * n, n), 2) == carries(n, n, 2) == bin(n).count('1')

# Traps
# 2: stopping the five ladder at 625 (dropping the tiny 1)
assert (809 + 161 + 32 + 6) - 2 * (404 + 80 + 16 + 3) == 1008 - 1006 == 2
# 2 also: missing the carry out of the front base-5 digit
assert carries(2024, 2024, 5) - 1 == 2
# 7: the twos, not the smaller count
assert vp(N, 2) == 7 and 7 - 3 == 4  # four twos left unused
# 5: one per rung of the five ladder (5, 25, 125, 625, 3125)
assert len(ladder(4048, 5)) == 5 and [5 ** k for k in range(1, 6)] == [5, 25, 125, 625, 3125]
# 4 and 5 need at least four fives; there are exactly three
assert vp(N, 5) == 3 < 4

# Variant: zeros at the end of C(128, 64)  -> 1 (the twos run out first)
V = comb(128, 64)
assert ladder(128, 2) == [64, 32, 16, 8, 4, 2, 1] and sum(ladder(128, 2)) == 127
assert ladder(64, 2) == [32, 16, 8, 4, 2, 1] and sum(ladder(64, 2)) == 63
assert 127 - 2 * 63 == 1 == vp(V, 2)
assert ladder(128, 5) == [25, 5, 1] and sum(ladder(128, 5)) == 31
assert ladder(64, 5) == [12, 2] and sum(ladder(64, 5)) == 14
assert 31 - 2 * 14 == 3 == vp(V, 5)
assert zeros(V) == min(1, 3) == 1
assert digits(64, 5) == [2, 2, 4] and carries(64, 64, 5) == 3
assert bin(64).count('1') == 1 == carries(64, 64, 2)

print("all checks pass: answer 3 (choice B); variant C(128,64) ends in 1 zero")
