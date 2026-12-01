"""Verify c1-657: integer k with exactly 2 integers x satisfying x^2 - kx + k + 3 < 0."""
import math
from fractions import Fraction


def sols(k, a=1, c=lambda k: k + 3, rng=200):
    return [x for x in range(-rng, rng) if x * x - k * x + c(k) < 0]


# Brute force (range is wide enough: for |k| <= 60 the roots are within +-70)
good = [k for k in range(-60, 61) if len(sols(k)) == 2]
assert good == [-3, 7], good
assert sum(good) == 4
choices = [-3, 0, 4, 7, 11]
assert choices.index(sum(good)) == 2  # correct_index 2

# Solution 1: scan from where the curve first dips below zero
# discriminant k^2 - 4k - 12 = (k - 6)(k + 2) > 0  <=>  k > 6 or k < -2
for k in range(-60, 61):
    assert (k * k - 4 * k - 12 > 0) == (k > 6 or k < -2)
    if -2 <= k <= 6:
        assert sols(k) == []
assert sols(7) == [3, 4]                    # (x-2)(x-5)
assert all(x * x - 7 * x + 10 == (x - 2) * (x - 5) for x in range(-9, 9))
assert sols(-3) == [-2, -1]                 # x(x+3)
assert all(x * x + 3 * x == x * (x + 3) for x in range(-9, 9))
# k = 8: roots 4 +- sqrt5 ~ 1.76, 6.24 -> 2..6
assert sols(8) == [2, 3, 4, 5, 6]
assert abs(4 - math.sqrt(5) - 1.764) < 1e-3 and abs(4 + math.sqrt(5) - 6.236) < 1e-3
# k = -4: roots -2 +- sqrt5 ~ -4.24, 0.24 -> -4..0
assert sols(-4) == [-4, -3, -2, -1, 0]
# moving further away only adds integers (count is monotone)
cnt = [len(sols(k)) for k in range(7, 61)]
assert all(b >= a for a, b in zip(cnt, cnt[1:]))
cnt = [len(sols(k)) for k in range(-3, -61, -1)]
assert all(b >= a for a, b in zip(cnt, cnt[1:]))

# Solution 2: gap width d = sqrt(k^2 - 4k - 12) = sqrt((k-2)^2 - 16)
for k in range(-60, 61):
    assert k * k - 4 * k - 12 == (k - 2) ** 2 - 16
# rule: open interval of length d <= 1 holds at most 1 integer; d > 3 holds at least 3
for lo10 in range(-300, 300):
    lo = Fraction(lo10, 10)
    for d10 in range(1, 60):
        d = Fraction(d10, 10)
        n = sum(1 for x in range(-50, 50) if lo < x < lo + d)
        if d <= 1:
            assert n <= 1
        if d > 3:
            assert n >= 3
# so need 1 < d^2 <= 9  ->  17 < (k-2)^2 <= 25  ->  (k-2)^2 = 25
cands = [k for k in range(-60, 61) if 1 < (k - 2) ** 2 - 16 <= 9]
assert cands == [-3, 7], cands
assert [s * s for s in range(0, 10) if 17 < s * s <= 25] == [25]
# k = 7: d^2 = 9, d = 3 (roots 2 and 5); k = -3: d^2 = 9 (roots -3 and 0)
assert (7 - 2) ** 2 - 16 == 9 and (-3 - 2) ** 2 - 16 == 9
# mirror: x -> 2 - x turns k into 4 - k, so valid k pair up around 2
for k in range(-30, 31):
    assert sorted(2 - x for x in sols(k)) == sols(4 - k)

# Wrong choices
assert -3 + 7 == 4
# 0: what you'd get pairing k with -k (mirror around 0 instead of 2): -7 is not valid
assert len(sols(-7)) != 2 and len(sols(3)) == 0
# 11 would need another valid k: k >= 8 gives >= 5, k <= -4 gives >= 5
assert all(len(sols(k)) >= 5 for k in list(range(8, 61)) + list(range(-60, -3)))

# Variant: x^2 - kx + 2k < 0 has exactly 2 integer solutions. Sum of all possible k?
var = lambda k: 2 * k
vgood = [k for k in range(-80, 81) if len(sols(k, c=var)) == 2]
assert vgood == [-1, 9], vgood
assert sum(vgood) == 8
for k in range(-80, 81):
    assert k * k - 8 * k == (k - 4) ** 2 - 16
assert [k for k in range(-80, 81) if 1 < (k - 4) ** 2 - 16 <= 9] == [-1, 9]
assert sols(9, c=var) == [4, 5]          # (x-3)(x-6)
assert all(x * x - 9 * x + 18 == (x - 3) * (x - 6) for x in range(-9, 9))
assert sols(-1, c=var) == [-1, 0]        # (x+2)(x-1)
assert all(x * x + x - 2 == (x + 2) * (x - 1) for x in range(-9, 9))
print("all checks pass; answer 4 (choice C); variant answer 8")
