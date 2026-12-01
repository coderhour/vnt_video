"""Verify amc_practice_amc10_mock_test_template:c4-106 (answer 6, choice B) and the variant (answer 5)."""
from fractions import Fraction as F

def step(a):
    return (a * a + 1) / (2 * a)

def terms(a1, n):
    a = [None, F(a1)]
    for _ in range(n - 1):
        a.append(step(a[-1]))
    return a

EPS = F(1, 10**10)
a = terms(2, 8)

# Brute force with exact fractions: smallest n with a_n < 1 + 10^-10
ans = next(n for n in range(1, 9) if a[n] < 1 + EPS)
assert ans == 6
choices = [5, 6, 7, 22, 35]
assert choices.index(ans) == 1  # bank correct_index

# The rule is the average of a and 1/a (Heron's method for root 1)
for n in range(1, 7):
    assert a[n + 1] == (a[n] + 1 / a[n]) / 2

# Solution 1: the pattern a_n = (3^(2^(n-1)) + 1) / (3^(2^(n-1)) - 1)
for n in range(1, 8):
    N = 3 ** (2 ** (n - 1))
    assert a[n] == F(N + 1, N - 1)
    assert a[n] - 1 == F(2, N - 1)
assert a[2] == F(5, 4) and a[3] == F(41, 40) and a[4] == F(3281, 3280)
assert F(5, 4) == F(10, 8) and F(41, 40) == F(82, 80) and F(3281, 3280) == F(6562, 6560)
# need 2/(N-1) < 10^-10  <=>  N - 1 > 2 * 10^10
assert 3 ** 16 == 43046721 and 3 ** 16 - 1 <= 2 * 10**10   # n = 5 fails
assert 3 ** 32 - 1 > 2 * 10**10                           # n = 6 works
assert 3 ** 32 == 1853020188851841                          # about 1.85 x 10^15

# The (a-1)/(a+1) ratio squares each step
for n in range(1, 7):
    q = (a[n] - 1) / (a[n] + 1)
    q2 = (a[n + 1] - 1) / (a[n + 1] + 1)
    assert q2 == q * q
assert (a[1] - 1) / (a[1] + 1) == F(1, 3)

# Solution 2: the gap rule  d_{n+1} = d_n^2 / (2 a_n) = d_n^2 / (2 (1 + d_n))
d = {n: a[n] - 1 for n in range(1, 8)}
for n in range(1, 7):
    assert d[n + 1] == d[n] ** 2 / (2 * a[n])
    assert d[n + 1] < d[n] ** 2 / 2          # a_n > 1
assert d[1] == 1 and d[2] == F(1, 4) and d[3] == F(1, 40) and d[4] == F(1, 3280)
assert d[5] == F(1, 3280 * 6562) and 3280 * 6562 == 21523360
assert d[5] > EPS                         # n = 5 still too far
# bound: d6 < d5^2 / 2 < (1/20,000,000)^2 / 2 = 1/(8 * 10^14) < 10^-10
assert d[5] < F(1, 20_000_000)
assert F(1, 20_000_000) ** 2 / 2 == F(1, 8 * 10**14)
assert d[6] < F(1, 8 * 10**14) < EPS

# Traps
# 5: exponent 2^n instead of 2^(n-1): 2/(3^(2^n)-1) < eps first at n = 5
assert next(n for n in range(1, 10) if F(2, 3 ** (2 ** n) - 1) < EPS) == 5
# 7: distance exactly squared from a_2 - 1 = 1/4 (no "over 2a")
g = {2: F(1, 4)}
for n in range(2, 9):
    g[n + 1] = g[n] ** 2
assert [g[k] for k in (3, 4, 5, 6)] == [F(1, 16), F(1, 256), F(1, 65536), F(1, 2**32)]
assert next(n for n in range(2, 10) if g[n] < EPS) == 7
assert F(1, 2**32) > EPS   # 1 over about 4.3 billion is still too big
# 22: q divided by 3 each step: q_n = 3^-n, gap about 2 q_n
assert next(n for n in range(1, 60) if F(2, 3**n - 1) < EPS) == 22
assert 3**21 == 10460353203 and 3**22 == 31381059609
# 35: gap halved each step from 1
assert next(n for n in range(1, 60) if F(1, 2 ** (n - 1)) < EPS) == 35
assert 2**33 == 8589934592 and 2**34 == 17179869184

# Variant: a_1 = 3, same rule, smallest n with a_n < 1.001
v = terms(3, 8)
assert v[2] == F(5, 3) and v[3] == F(17, 15) and v[4] == F(257, 255) and v[5] == F(65537, 65535)
for n in range(1, 8):
    N = 2 ** (2 ** (n - 1))
    assert v[n] == F(N + 1, N - 1)
assert (v[1] - 1) / (v[1] + 1) == F(1, 2)
vans = next(n for n in range(1, 9) if v[n] < 1 + F(1, 1000))
assert vans == 5
assert v[4] - 1 == F(2, 255) and F(2, 255) > F(1, 1000)
assert v[5] - 1 == F(2, 65535) and F(2, 65535) < F(1, 1000)

print("all checks pass: answer 6 (choice B), variant answer 5")

# Why squaring: substituting (N+1)/(N-1) into the rule gives (N^2+1)/(N^2-1)
for N in [2, 3, 5, 7, 9, 81, 1000]:
    x = F(N + 1, N - 1)
    assert step(x) == F(N * N + 1, N * N - 1)
    assert x - 1 == F(2, N - 1)
assert 3**32 > 10**15                     # "more than a thousand trillion"
assert 3**16 - 1 < 2 * 10**10 < 3**32 - 1
assert F(1, 2**32) > EPS and 2**32 == 4294967296   # "about four billion"
print("substitution checks pass")
