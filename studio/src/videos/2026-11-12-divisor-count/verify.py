"""Verify every number in the Number-of-divisors formula video and its short (run: python3 verify.py)."""
from itertools import product


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def d(n):
    return len(divisors(n))


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def formula(n):
    out = 1
    for e in factor(n).values():
        out *= e + 1
    return out


# --- The formula holds for every n up to 5000 (d(n) = product of (exponent + 1)) ---
for n in range(1, 5001):
    assert d(n) == formula(n), n

# --- Hook (own): which has more divisors, 100 or 96? 96 wins, 12 to 9 ---
assert factor(100) == {2: 2, 5: 2} and d(100) == 9 == (2 + 1) * (2 + 1)
assert factor(96) == {2: 5, 3: 1} and d(96) == 12 == (5 + 1) * (1 + 1)
assert 96 == 32 * 3 and 32 == 2 ** 5 and 96 < 100 and d(96) > d(100)

# --- What it says: 12 has six divisors; 12 = 2^2 * 3 -> 3 * 2 = 6 ---
assert divisors(12) == [1, 2, 3, 4, 6, 12]
assert 12 == 2 ** 2 * 3 ** 1 and (2 + 1) * (1 + 1) == 6

# --- Proof: the 3x3 grid for 100, rows = 2^0..2^2 (down), columns = 5^0..5^2 (across) ---
grid = [[2 ** i * 5 ** j for j in range(3)] for i in range(3)]
assert grid == [[1, 5, 25], [2, 10, 50], [4, 20, 100]]
cells = [c for row in grid for c in row]
assert sorted(cells) == divisors(100) and len(set(cells)) == 9      # every divisor exactly once
# a divisor of 100 uses only 2s and 5s, at most two of each
for x in divisors(100):
    f = factor(x)
    assert set(f) <= {2, 5} and all(e <= 2 for e in f.values())
assert 100 % 3 != 0 and 100 % 8 != 0                                 # a 3 or three 2s can't divide 100
# 96: twos 0..5 (6 choices), threes 0..1 (2 choices)
assert sorted(2 ** i * 3 ** j for i in range(6) for j in range(2)) == divisors(96) and 6 * 2 == 12

# --- Example 1 (bank amc_practice_amc8_number_theory_template:c1-159, d1, answer 25; choices hidden) ---
assert 6 ** 4 == 1296 == 2 ** 4 * 3 ** 4 and d(6 ** 4) == 25 == 5 * 5
assert 4 + 1 == 5 != d(6 ** 4)                                       # trap: treating 6 as a prime

# --- Example 2 (bank amc_practice_amc8_mixed_template:c1-360, d2, answer 6) ---
assert 360 == 8 * 45 and 8 == 2 ** 3 and 45 == 3 ** 2 * 5 and factor(360) == {2: 3, 3: 2, 5: 1}
odd = [x for x in divisors(360) if x % 2]
assert odd == [1, 3, 5, 9, 15, 45] == divisors(45) and len(odd) == 6 == 1 * 3 * 2
choices2 = [3, 4, 5, 6, 18]
assert choices2[3] == 6
assert d(9) == 3                                     # 3: leave out the 5 (factors of 3^2 only)
assert 3 + 1 == 4                                    # 4: the number of choices for the 2s (0..3)
assert (2 + 1) + (1 + 1) == 5                        # 5: add 3 + 2 instead of multiplying
assert d(360) == 24 == 4 * 3 * 2 and 24 - 6 == 18    # 18: the even factors
assert len([x for x in divisors(360) if x % 2 == 0]) == 18

# --- Example 3 (bank amc_practice_amc8_mock_test_template:c2-170, d4, answer 72) ---
sols = [(a, b) for a in range(0, 20) for b in range(0, 20)
        if (a + 1) * (b + 1) == 12 and (a + 2) * (b + 1) == 15]
assert sols == [(3, 2)]
assert 15 - 12 == 3 and 12 // 3 == 4                 # the new row has 3 cells -> 3 columns; 12 / 3 = 4 rows
n = 2 ** 3 * 3 ** 2
assert n == 8 * 9 == 72 and d(72) == 12 and d(144) == 15 and 2 * 72 == 144
assert factor(144) == {2: 4, 3: 2} and 5 * 3 == 15
# doubling adds exactly one row: divisors of 2n = divisors of n plus one row of 2^(a+1) * 3^j
assert sorted(set(divisors(144)) - set(divisors(72))) == sorted(2 ** 4 * 3 ** j for j in range(3))
# brute force over all n < 10^6 of the form 2^a 3^b
brute = [2 ** a * 3 ** b for a in range(0, 21) for b in range(0, 13)
         if 2 ** a * 3 ** b < 10 ** 6 and formula(2 ** a * 3 ** b) == 12 and formula(2 ** (a + 1) * 3 ** b) == 15]
assert brute == [72]
choices3 = [48, 72, 96, 108, 144]
assert choices3[1] == 72
assert d(144) == 15                                   # 144: that's 2n, not n
assert factor(96) == {2: 5, 3: 1} and d(96) == 12 and factor(192) == {2: 6, 3: 1} and d(192) == 14 == 7 * 2
assert factor(108) == {2: 2, 3: 3} and d(108) == 12 and d(216) == 16 == 4 * 4   # 108: powers swapped
assert factor(48) == {2: 4, 3: 1} and d(48) == 10 == 5 * 2

# --- Traps ---
assert 2 * 2 == 4 != d(100)                           # trap 1: forgetting the +1
assert (2 + 1) + (2 + 1) == 6 != d(100)               # trap 2: adding
assert 3 + 1 == 4 and factor(1000) == {2: 3, 5: 3} and d(1000) == 16 == 4 * 4     # trap 3: 10^3
assert 8 * 4 == 32 == 2 ** 5 and d(32) == 6 and (3 + 1) * (2 + 1) == 12 != 6       # trap 4: same prime twice

# --- Pro tip: divisors pair up; only perfect squares have an odd count ---
pairs = [(x, 100 // x) for x in divisors(100) if x <= 100 // x]
assert pairs == [(1, 100), (2, 50), (4, 25), (5, 20), (10, 10)]
for m in range(1, 5001):
    assert (d(m) % 2 == 1) == (int(m ** 0.5 + 0.5) ** 2 == m)

# --- Short: only long-video numbers (100 = 2^2 * 5^2 -> 3 x 3 = 9; 6^4 = 2^4 * 3^4 -> 5 x 5 = 25) ---
assert d(100) == 9 and d(6 ** 4) == 25

print("all checks pass")
