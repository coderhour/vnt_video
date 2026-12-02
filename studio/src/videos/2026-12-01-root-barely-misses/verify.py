"""Verify amc_practice_amc8_arithmetic_template:c1-685 and every number the narration states."""
from fractions import Fraction as F
from math import isqrt, sqrt

def is_sq(n): return isqrt(n) ** 2 == n

def close(n, den):
    """|sqrt(n) - k| < 1/den for the nearest whole k, exact integer test."""
    k = isqrt(n)
    for kk in (k, k + 1):
        # |sqrt n - kk| < 1/den  <=>  (den*kk - 1)^2 < den^2 n < (den*kk + 1)^2
        lo, hi = (den * kk - 1), (den * kk + 1)
        if (lo < 0 or lo * lo < den * den * n) and den * den * n < hi * hi:
            return True
    return False

def smallest(den):
    return next(n for n in range(10**6) if not is_sq(n) and close(n, den))

# --- main question ---
choices = [2401, 2402, 2499, 2501, 2601]
correct_index = 3
ans = smallest(100)
assert ans == 2501 == choices[correct_index], ans
assert is_sq(2401) and 2401 == 49**2 and is_sq(2601) and 2601 == 51**2
assert not close(2402, 100) and not close(2499, 100) and close(2501, 100)

# --- Solution 1: window edges (k +- 1/100)^2 = k^2 +- k/50 + 1/10000 ---
k = F(50)
c = F(1, 10000)
for kk in range(0, 200):
    kk = F(kk)
    assert (kk + F(1, 100))**2 == kk*kk + 2*kk/100 + c
    assert 2*kk/100 == kk/50
    assert (kk - F(1, 100))**2 == kk*kk - kk/50 + c
# k < 50: k/50 + crumb < 1, window can't reach k^2 +- 1
for kk in range(0, 50):
    assert F(kk, 50) + c < 1 and F(kk, 50) < 1
assert 50**2 == 2500 and F(50, 50) == 1
assert (k + F(1, 100))**2 == 2501 + c          # top edge: 2501 + crumb -> 2501 inside
assert (k - F(1, 100))**2 == 2499 + c          # bottom edge: 2499 + crumb -> 2499 outside
assert 2499 < 2499 + c and 2501 < 2501 + c

# --- Solution 2: gap = 1 / (root + whole) ---
g2402 = sqrt(2402) - 49
assert abs(g2402 * (sqrt(2402) + 49) - 1) < 1e-12 and 2402 - 49**2 == 1
s = sqrt(2402) + 49
assert 98 < s < 98.02                           # "the sum is about ninety-eight"
assert F(1, 98) > F(1, 100) and g2402 > 0.01    # one over 98 > one hundredth: too far
assert 2 * 50 == 100
assert 50 + sqrt(2499) < 100 and 50 - sqrt(2499) > 0.01   # below: sum under 100, miss
assert 50 + sqrt(2501) > 100 and sqrt(2501) - 50 < 0.01   # above: sum tops 100, hit
assert 2500 - 2499 == 1 and 2501 - 2500 == 1

# --- traps ---
assert abs(g2402 - 1/98) < 3e-6 and 0.0102 < g2402 < 0.0103   # "about one over ninety-eight", a hair more than 0.01
miss = (50 - sqrt(2499)) - 0.01
assert 0.9e-6 < miss < 1.1e-6                                  # "misses the cutoff by only about one millionth"

# --- variant: cutoff one twentieth ---
v = smallest(20)
assert v == 101, v
assert 10**2 == 100 and 2 * 10 == 20
assert 10 + sqrt(99) < 20 and 10 - sqrt(99) > 0.05
assert 10 + sqrt(101) > 20 and sqrt(101) - 10 < 0.05
assert not any(close(n, 20) and not is_sq(n) for n in range(101))

# --- intro/figure: off-scale checks (no labelled value on screen pre-pause) ---
print("OK: answer", ans, "(index", correct_index, ") variant", v,
      "gap2402=%.6f gap2499=%.7f gap2501=%.7f" % (g2402, 50 - sqrt(2499), sqrt(2501) - 50))
