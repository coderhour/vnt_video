"""Verify: ordered pairs (m, n) of positive integers with 1/m + 1/n = 3/2024.
Bank: amc_practice_amc10_number_theory_template:c4-095, correct_index 2 -> 32."""
from fractions import Fraction as F
from itertools import product

K = 2024
TARGET = F(3, K)


# faster exact enumeration via n = k m / (num m - k)
def solve(k, num=3):
    sols = []
    for m in range(k // num + 1, k * k + k + 1):
        den = num * m - k
        if den > 0 and (k * m) % den == 0:
            sols.append((m, k * m // den))
    return sols

sols = solve(K)
for m, n in sols:
    assert F(1, m) + F(1, n) == TARGET
assert len(sols) == 32, len(sols)
assert (675, 1366200) in sols and (1366200, 675) in sols
assert all(m != n for m, n in sols)            # no m = n, so unordered = 16
assert len({tuple(sorted(p)) for p in sols}) == 16

# --- bound: m <= 674 is impossible since 1/674 > 3/2024
assert F(1, 674) > TARGET and F(1, 675) < TARGET
assert F(K, 3) == F(2024, 3) and 674 < F(2024, 3) < 675

# --- rectangle form (3m-2024)(3n-2024) = 2024^2
for m, n in sols:
    assert (3 * m - K) * (3 * n - K) == K * K
assert K == 2**3 * 11 * 23 and K * K == 2**6 * 11**2 * 23**2 == 4096576
assert K % 3 == 2 and 2 % 3 == 2 and 11 % 3 == 2 and 23 % 3 == 2
# 3m - 2024 = 3(m - 675) + 1, always remainder 1
assert all((3 * m - K) % 3 == 1 for m in range(675, 2000))

divs = [2**a * 11**b * 23**c for a, b, c in product(range(7), range(3), range(3))]
assert len(divs) == 63 == 7 * 3 * 3
good = [d for d in divs if d % 3 == 1]
assert len(good) == 32
# rule: remainder 1 exactly when a+b+c is even
for a, b, c in product(range(7), range(3), range(3)):
    d = 2**a * 11**b * 23**c
    assert (d % 3 == 1) == ((a + b + c) % 2 == 0)
# partner automatically good
assert all((K * K // d) % 3 == 1 for d in good)
# each good divisor gives exactly one pair
assert sorted(((d + K) // 3, (K * K // d + K) // 3) for d in good) == sorted(sols)

# --- Solution 1 count: (b, c) with b+c even = 5, odd = 4; a even 4 choices, a odd 3
bc_even = [(b, c) for b in range(3) for c in range(3) if (b + c) % 2 == 0]
assert bc_even == [(0, 0), (0, 2), (1, 1), (2, 0), (2, 2)]
assert 4 * 5 + 3 * 4 == 32

# --- Solution 2 (flip the power of 2): a in 0..5 pairs up 0-1, 2-3, 4-5 -> 6*9 = 54, half = 27
assert 6 * 9 == 54 and 54 // 2 == 27 and 27 + 5 == 32
assert sum(1 for a, b, c in product(range(6), range(3), range(3)) if (a + b + c) % 2 == 0) == 27
assert sum(1 for b, c in product(range(3), range(3)) if (6 + b + c) % 2 == 0) == 5
assert (63 + 1) // 2 == 32   # just over half

# --- traps
assert len({tuple(sorted(p)) for p in sols}) == 16                       # A: unordered
assert len([p for p in sols if p != (1366200, 675)]) == 31               # B: drop the huge one
assert len(divs) == 63                                                     # D: all divisors
assert 2 * 32 == 64                                                        # E: doubling again
# example pairs shown on screen
assert (3 * 675 - K, 3 * 1366200 - K) == (1, K * K)
assert 1366200 == 2024 * 675
d = 4; m, n = (d + K) // 3, (K * K // d + K) // 3
assert (m, n) == (676, 342056) and F(1, m) + F(1, n) == TARGET
d = 2  # remainder 2 -> m not whole
assert (d + K) % 3 != 0

# --- variant: 1/m + 1/n = 3/20 -> (3m-20)(3n-20) = 400 = 2^4 * 5^2, answer 8
vs = solve(20)
assert len(vs) == 8, vs
assert 20 % 3 == 2 and 5 % 3 == 2
vd = [2**a * 5**b for a in range(5) for b in range(3)]
assert len(vd) == 15 and sum(1 for x in vd if x % 3 == 1) == 8 == (15 + 1) // 2
assert 3 * 2 + 2 * 1 == 8   # a even {0,2,4} x b even {0,2}  +  a odd {1,3} x b odd {1}
assert (7, 140) in vs and F(1, 7) + F(1, 140) == F(3, 20)
assert F(1, 6) > F(3, 20) and F(1, 7) < F(3, 20)
print("variant pairs:", sorted(vs))
print("all checks pass: 32 ordered pairs; variant 8")
