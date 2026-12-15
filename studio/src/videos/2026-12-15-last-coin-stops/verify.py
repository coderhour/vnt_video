"""Verify amc_practice_amc10_counting_template:c5-125 (three friends flip until first head; E[minutes until all stopped])."""
from fractions import Fraction as F
from itertools import product
import random

H = F(1, 2)
choices = [F(8, 3), F(22, 7), F(11, 3), F(94, 21), F(14, 3)]
correct_index = 1

# --- Solution 1: states = number of friends still flipping (exact, by enumerating each minute's coin results)
def E(n, memo={0: F(0)}):
    if n in memo:
        return memo[n]
    # E_n = 1 + sum_{h} P(h heads) E_{n-h}; solve for E_n (h=0 term contains E_n)
    p_stay = F(0)
    rest = F(1)
    for flips in product([0, 1], repeat=n):  # 1 = head
        h = sum(flips)
        p = H ** n
        if h == 0:
            p_stay += p
        else:
            rest += p * E(n - h)
    memo[n] = rest / (1 - p_stay)
    return memo[n]

assert E(1) == 2
assert E(2) == F(8, 3)
assert E(3) == F(22, 7)
assert choices[correct_index] == E(3)

# Narrated numbers, scene s1-two: tails-tails 1/4, one head 2/4, head-head 1/4; 3/4 E2 = 2
assert F(3, 4) * E(2) == 2
# s1-three: 1/8, 3/8, 3/8, 1/8 ; known parts 1 + 3/8*8/3 + 3/8*2 = 1 + 1 + 3/4 = 11/4 ; 7/8 E3 = 11/4
assert F(3, 8) * F(8, 3) == 1 and F(3, 8) * 2 == F(3, 4)
known = 1 + F(3, 8) * E(2) + F(3, 8) * E(1)
assert known == F(11, 4)
assert F(7, 8) * E(3) == F(11, 4)
assert F(11, 4) * F(8, 7) == F(22, 7)

# --- Solution 2: tail sum  E = sum_{k>=0} P(T > k) = sum (1 - (1-x)^3), x = (1/2)^k
def geo(r):  # 1 + r + r^2 + ...
    return 1 / (1 - r)
assert geo(H) == 2 and geo(H**2) == F(4, 3) and geo(H**3) == F(8, 7)
assert 3 * geo(H) - 3 * geo(H**2) + geo(H**3) == F(22, 7)
assert 3 * 2 - 3 * F(4, 3) == 2 and 6 - 4 + F(8, 7) == F(22, 7)
# expansion identity 1-(1-x)^3 = 3x - 3x^2 + x^3 (check on many x)
for x in [F(1, k) for k in range(1, 20)]:
    assert 1 - (1 - x) ** 3 == 3 * x - 3 * x**2 + x**3
# truncated tail sum converges to 22/7
s = sum(1 - (1 - H**k) ** 3 for k in range(200))
assert abs(s - F(22, 7)) < F(1, 10**40)
# example terms: minute 1 always counted (1), minute 2 counted with 1 - 1/8 = 7/8
assert 1 - (1 - H**0) ** 3 == 1 and 1 - (1 - H**1) ** 3 == F(7, 8)

# Monte Carlo sanity
random.seed(1)
N = 400000
tot = 0
for _ in range(N):
    m = 0
    for _f in range(3):
        t = 1
        while random.random() >= 0.5:
            t += 1
        m = max(m, t)
    tot += m
assert abs(tot / N - 22 / 7) < 0.01, tot / N

# --- Traps (as spoken)
assert choices[0] == E(2)                                   # A: two friends
assert choices[2] == 2 * (1 + F(1, 2) + F(1, 3))            # C: collect-them-all pattern
# D: wait for first stop among 3 (1/(1-1/8)=8/7), then among 2 (1/(1-1/4)=4/3), then last (2), as if one at a time
assert 1 / (1 - H**3) == F(8, 7) and 1 / (1 - H**2) == F(4, 3)
assert choices[3] == F(8, 7) + F(4, 3) + 2
# E: third friend waits for the other two: 8/3 + 2
assert choices[4] == F(8, 3) + 2
# sanity line: a bit over three, more than 2, less than 6
assert 3 < F(22, 7) < 4 and 2 < F(22, 7) < 6

# --- Variant: four friends, same rule. Answer 368/105
v = 4 * geo(H) - 6 * geo(H**2) + 4 * geo(H**3) - geo(H**4)
assert geo(H**4) == F(16, 15)
assert 4 * 2 == 8 and 6 * F(4, 3) == 8 and 4 * F(8, 7) == F(32, 7)
assert F(32, 7) - F(16, 15) == F(368, 105)
assert v == F(368, 105) == E(4)
for x in [F(1, k) for k in range(1, 20)]:
    assert 1 - (1 - x) ** 4 == 4 * x - 6 * x**2 + 4 * x**3 - x**4
assert F(368, 105) > F(22, 7)  # a little longer than three friends
assert F(368, 105) not in choices
print("OK: answer 22/7 (B), variant 368/105, E1..E4 =", [E(n) for n in range(1, 5)])
