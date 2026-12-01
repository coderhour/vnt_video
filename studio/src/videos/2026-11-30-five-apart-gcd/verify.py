"""Verify 2026-11-30-five-apart-gcd (amc_practice_amc10_number_theory_template:c2-071)."""
from math import gcd

def seq(a1, a2, n):
    a = [None, a1, a2]
    while len(a) <= n:
        a.append(a[-1] + a[-2])
    return a

# ---- Main question: a1=1, a2=7, count n in 1..50 with gcd(a_n, a_{n+5}) > 1
a = seq(1, 7, 80)
assert a[1:11] == [1, 7, 8, 15, 23, 38, 61, 99, 160, 259]
good = [n for n in range(1, 51) if gcd(a[n], a[n + 5]) > 1]
assert good == [4, 9, 14, 19, 24, 29, 34, 39, 44, 49]
answer = len(good)
assert answer == 10
choices = [0, 5, 10, 12, 25]
assert choices.index(answer) == 2  # bank correct_index = 2 (C)

# Small-case table shown in Solution 1
table = [(n, a[n], a[n + 5], gcd(a[n], a[n + 5])) for n in range(1, 6)]
assert table == [(1, 1, 38, 1), (2, 7, 61, 1), (3, 8, 99, 1), (4, 15, 160, 5), (5, 23, 259, 1)]
assert 259 == 7 * 37 and 99 == 9 * 11 and 61 == 61

# Unfolding the rule: a_{n+2}=a_{n+1}+a_n, a_{n+3}=2a_{n+1}+a_n, a_{n+4}=3a_{n+1}+2a_n, a_{n+5}=5a_{n+1}+3a_n
for n in range(1, 70):
    assert a[n + 2] == a[n + 1] + a[n]
    assert a[n + 3] == 2 * a[n + 1] + a[n]
    assert a[n + 4] == 3 * a[n + 1] + 2 * a[n]
    assert a[n + 5] == 5 * a[n + 1] + 3 * a[n]

# Neighbours share no factor (Euclid walks back to gcd(1,7)=1)
for n in range(1, 79):
    assert gcd(a[n], a[n + 1]) == 1
# Hence gcd(a_n, a_{n+5}) == gcd(a_n, 5)
for n in range(1, 70):
    assert gcd(a[n], a[n + 5]) == gcd(a[n], 5)
    assert gcd(a[n], a[n + 5]) in (1, 5)

# Remainders mod 5 (Solution 1 list), cycle of 20
r = [a[n] % 5 for n in range(1, 25)]
assert r == [1, 2, 3, 0, 3, 3, 1, 4, 0, 4, 4, 3, 2, 0, 2, 2, 4, 1, 0, 1, 1, 2, 3, 0]
assert (a[21] % 5, a[22] % 5) == (1, 2)  # back to the start -> repeats every 20
assert [n for n in range(1, 21) if r[n - 1] == 0] == [4, 9, 14, 19]
assert 4 + 4 + 2 == answer  # two full cycles (1-40) + {44, 49}

# Solution 2: a_{n+5} = 5a_{n+1} + 3a_n -> same remainder as 3a_n mod 5;
# 5 | a_n  <=>  5 | a_{n+5}; first multiple of 5 is a_4 = 15
for n in range(1, 70):
    assert (a[n + 5] - 3 * a[n]) % 5 == 0
    assert (a[n] % 5 == 0) == (a[n + 5] % 5 == 0)
assert [n for n in range(1, 6) if a[n] % 5 == 0] == [4]
assert len(range(4, 51, 5)) == 10

# Traps
# 12: four-step rule a_{n+4}=3a_{n+1}+2a_n -> gcd(a_n,3) -> multiples of 3 among a_1..a_50
assert sum(1 for n in range(1, 51) if a[n] % 3 == 0) == 12
# 5: zeros every ten steps instead of five
assert len(range(4, 51, 10)) == 5
# 25: half of 50
assert 50 // 2 == 25
# 0: assuming far-apart terms share nothing -> but gcd(15,160)=5
assert gcd(15, 160) == 5

# ---- Variant: a1=1, a2=3, count n in 1..30 with gcd(a_n, a_{n+4}) > 1
b = seq(1, 3, 60)
assert b[1:10] == [1, 3, 4, 7, 11, 18, 29, 47, 76]
for n in range(1, 50):
    assert b[n + 4] == 3 * b[n + 1] + 2 * b[n]
    assert gcd(b[n], b[n + 1]) == 1
    assert gcd(b[n], b[n + 4]) == gcd(b[n], 3)
    assert (b[n] % 3 == 0) == (b[n + 4] % 3 == 0)
vgood = [n for n in range(1, 31) if gcd(b[n], b[n + 4]) > 1]
assert vgood == [2, 6, 10, 14, 18, 22, 26, 30]
assert len(vgood) == 8
assert gcd(3, 18) == 3 and gcd(18, 123) == 3 and b[10] == 123
print("all checks pass: answer 10, variant 8")
