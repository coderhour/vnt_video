"""verify.py for 2026-12-14-doubling-days-googol (amc_practice_amc8_arithmetic_template:c1-643).
Smallest n with 2^1 * 2^2 * ... * 2^n > 10^100. Exact integer arithmetic only."""
from math import log2, prod

CHOICES = [24, 25, 26, 27, 34]
CORRECT_INDEX = 2
T = lambda n: n * (n + 1) // 2


def smallest(power10):
    n = 1
    while prod(2**k for k in range(1, n + 1)) <= 10**power10:
        n += 1
    return n


# brute force on the actual product, plus the exponent-sum form
ans = smallest(100)
assert ans == CHOICES[CORRECT_INDEX] == 26, ans
for n in range(1, 40):
    assert prod(2**k for k in range(1, n + 1)) == 2**T(n)
# forward + backward: each column sums to n+1, n columns -> twice the sum
for n in range(1, 40):
    assert 2 * sum(range(1, n + 1)) == n * (n + 1)

# triangle numbers spoken
assert (T(24), T(25), T(26), T(27), T(34)) == (300, 325, 351, 378, 595)

# Solution 1 estimate: 2^10 = 1024 ~ 1000; 100 zeros / 3 per ten doublings = 33 1/3 groups -> ~333 doublings
assert 2**10 == 1024
assert abs(100 / 3 * 10 - 333.33) < 0.01
L = log2(10**100)                       # 332.19...: "a bit less" than 333
assert 332 < L < 333
assert T(25) < L < T(26)

# Solution 2 (airtight): n = 26 works
assert 2**351 > 2**350 == 1024**35 and 1024**35 > 1000**35 == 10**105 > 10**100
# n = 25 fails: 2^13 = 8192 < 10000, 325 = 13 * 25, 8192^25 < 10000^25 = 10^100
assert 2**13 == 8192 < 10000 and 13 * 25 == 325
assert 2**325 == 8192**25 < 10000**25 == 10**100

# Traps
assert 2**325 < 10**100                  # 25: close but under (bank note)
assert 2**3 == 8 and 8**100 == 2**300 and T(24) == 300   # 24: "treat eight as ten" -> target 2^300, 24 hits 300 exactly
assert 2**300 < 10**100                  # ... but 2^300 is too small: 24 falls short
assert 2**T(27) > 10**100 and 27 > ans   # 27 passes but not first
assert 2**T(34) > 10**100 and 34 > ans   # 34 way past, not first
assert 2**595 > 10**179                  # (not spoken; size sanity)

# Variant: beat 10^50
v = smallest(50)
assert v == 18, v
assert (T(17), T(18)) == (153, 171)
assert abs(50 / 3 * 10 - 166.67) < 0.01   # "about one hundred sixty-six doublings"
assert 166 < log2(10**50) < 167
assert 2**171 > 2**170 == 1024**17 > 1000**17 == 10**51 > 10**50
assert 13 * 12 == 156 and 2**153 < 2**156 == 8192**12 < 10000**12 == 10**48 < 10**50
# variant's "eight as ten" mirror (not spoken, for the brief): target 2^150 -> 17 would look enough
assert T(16) < 150 < T(17)

# Off-scale: nothing before the pause is a ruler; the brief forbids an exponent ladder or 332 marker pre-pause.
print("all checks pass: answer", ans, "(choice C), variant", v)
