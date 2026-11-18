"""Verify every number in the Prime factorization, GCD and LCM formula video and its short (run: python3 verify.py)."""
from collections import Counter
from math import gcd, prod, isqrt
from itertools import product


def lcm(a, b):
    return a * b // gcd(a, b)


def factor(n):
    """Prime factorization as a multiset (Counter prime -> exponent)."""
    c, p = Counter(), 2
    while p * p <= n:
        while n % p == 0:
            c[p] += 1
            n //= p
        p += 1
    if n > 1:
        c[n] += 1
    return c


def value(c):
    return prod(p ** e for p, e in c.items())


def venn(a, b):
    """(left-only, middle, right-only) prime cards, as Counters."""
    fa, fb = factor(a), factor(b)
    mid = fa & fb            # min of each exponent
    return fa - mid, mid, fb - mid


# --- General facts, brute force ---
for a in range(1, 301):
    for b in range(1, 301):
        g, L = gcd(a, b), lcm(a, b)
        left, mid, right = venn(a, b)
        assert value(mid) == g                      # middle of the Venn = GCD (min exponents)
        assert value(left + mid + right) == L       # whole Venn = LCM (max exponents)
        assert value(factor(a) | factor(b)) == L
        assert g * L == a * b                       # the formula
        # card regrouping: cards of a + cards of b == (whole diagram) + (spare middle)
        assert factor(a) + factor(b) == (left + mid + right) + mid
        assert L % g == 0
        # LCM == product exactly when no shared prime
        assert (L == a * b) == (g == 1)
        # every common divisor is built from the middle cards (divides g); every common multiple is a multiple of L
        for d in range(1, min(a, b) + 1):
            if a % d == 0 and b % d == 0:
                assert g % d == 0
# common multiples up to a*b are exactly the multiples of L
for a in range(1, 40):
    for b in range(1, 40):
        cm = [m for m in range(1, a * b + 1) if m % a == 0 and m % b == 0]
        assert cm == list(range(lcm(a, b), a * b + 1, lcm(a, b)))
# exponent rule with a prime missing from one number (power 0 case)
for e in product(range(4), repeat=8):
    a = 2 ** e[0] * 3 ** e[1] * 5 ** e[2] * 7 ** e[3]
    b = 2 ** e[4] * 3 ** e[5] * 5 ** e[6] * 7 ** e[7]
    assert gcd(a, b) == 2 ** min(e[0], e[4]) * 3 ** min(e[1], e[5]) * 5 ** min(e[2], e[6]) * 7 ** min(e[3], e[7])
    assert lcm(a, b) == 2 ** max(e[0], e[4]) * 3 ** max(e[1], e[5]) * 5 ** max(e[2], e[6]) * 7 ** max(e[3], e[7])

# --- Hook + What it says (own): lights every 12 s and 18 s ---
A = list(range(0, 73, 12)); B = list(range(0, 73, 18))
assert A == [0, 12, 24, 36, 48, 60, 72] and B == [0, 18, 36, 54, 72]
assert sorted(set(A) & set(B)) == [0, 36, 72]       # timeline 0..72 shows matches at 0, 36, 72 only
assert min(t for t in range(1, 1000) if t % 12 == 0 and t % 18 == 0) == 36 == lcm(12, 18)
assert 12 * 18 == 216 and 216 % 12 == 0 and 216 % 18 == 0 and 216 == 6 * 36   # 216 is a common multiple, not the least
assert gcd(12, 18) == 6 and max(d for d in range(1, 13) if 12 % d == 0 and 18 % d == 0) == 6
# factor trees as narrated: 12 = 2*6, 6 = 2*3; 18 = 2*9, 9 = 3*3
assert 2 * 6 == 12 and 2 * 3 == 6 and 2 * 9 == 18 and 3 * 3 == 9
assert factor(12) == Counter({2: 2, 3: 1}) and factor(18) == Counter({2: 1, 3: 2})
left, mid, right = venn(12, 18)
assert left == Counter({2: 1}) and mid == Counter({2: 1, 3: 1}) and right == Counter({3: 1})
assert 2 * 3 == 6 and 2 * 2 * 3 * 3 == 36
# formula check
assert 6 * 36 == 216 == 12 * 18
# proof piles: product row [2,2,3] x [2,3,3] -> pile 1 [2,2,3,3] (=36), pile 2 [2,3] (=6)
assert sorted([2, 2, 3] + [2, 3, 3]) == sorted([2, 2, 3, 3] + [2, 3])
assert prod([2, 2, 3, 3]) == 36 and prod([2, 3]) == 6
# proof: multiple of 12 needs 2,2,3; multiple of 18 needs 2,3,3 -> needs two 2s and two 3s
assert Counter([2, 2, 3]) | Counter([2, 3, 3]) == Counter([2, 2, 3, 3])

assert sorted(d for d in range(1, 13) if 12 % d == 0 and 18 % d == 0) == [1, 2, 3, 6]   # = 1, 2, 3, 2*3 from middle cards {2, 3}

# --- Powers (own): 40 and 36 (GCD 4, so no 12 repeats with Ex 1) ---
assert 8 * 5 == 40 and 4 * 9 == 36
assert factor(40) == Counter({2: 3, 5: 1}) and factor(36) == Counter({2: 2, 3: 2})
left, mid, right = venn(40, 36)
assert left == Counter({2: 1, 5: 1}) and mid == Counter({2: 2}) and right == Counter({3: 2})   # middle: just two 2s
assert 2 ** 2 == 4 == gcd(40, 36)
assert 2 ** 3 * 3 ** 2 * 5 == 360 == lcm(40, 36)
assert 4 * 360 == 1440 == 40 * 36          # exponent table only; the check is not spoken
# exponent table: prime | 40 | 36 | GCD (min) | LCM (max)
table = {2: (3, 2), 3: (0, 2), 5: (1, 0)}
assert all(factor(40)[p] == e40 and factor(36)[p] == e36 for p, (e40, e36) in table.items())
assert prod(p ** min(e) for p, e in table.items()) == 4 and prod(p ** max(e) for p, e in table.items()) == 360
# trap 2: bigger power of the shared prime for the GCD gives 2^3 = 8, which doesn't divide 36
assert 2 ** 3 == 8 and 36 % 8 != 0 and 40 % 8 == 0

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-162, d2, answer 70; choices hidden in the video) ---
assert 4 * 21 == 84 and 8 * 15 == 120
assert factor(84) == Counter({2: 2, 3: 1, 7: 1}) and factor(120) == Counter({2: 3, 3: 1, 5: 1})
assert 2 ** 2 * 3 == 12 == gcd(84, 120)
assert 84 // 12 == 7 and 120 // 12 == 10 and 7 * 10 == 70
# brute force: largest whole-number square side that tiles 84 x 120
side = max(s for s in range(1, 85) if 84 % s == 0 and 120 % s == 0)
assert side == 12 and (84 // side) * (120 // side) == 70
# bank choices 12, 17, 70, 140, 280 (not shown; only the "stop at 12" trap is spoken)
assert (84 * 120) // (6 * 6) == 280 and 7 + 10 == 17

# --- Example 2 (bank amc_practice_amc8_number_theory_template:c1-408, d3, answer 15) ---
sols = [b for b in range(1, 10000) if gcd(10, b) + lcm(10, b) == 35]
assert sols == [15]
assert [d for d in range(1, 11) if 10 % d == 0] == [1, 2, 5, 10]       # g divides ten
assert [35 - g for g in [1, 2, 5, 10]] == [34, 33, 30, 25]
assert [35 - g for g in [1, 2, 5, 10] if (35 - g) % 10 == 0] == [30]   # LCM must be a multiple of ten
assert 5 * 30 == 150 and 150 // 10 == 15
assert gcd(10, 15) == 5 and lcm(10, 15) == 30 and 5 + 30 == 35
assert factor(10) == Counter({2: 1, 5: 1}) and factor(15) == Counter({3: 1, 5: 1})   # they share a five
choices2 = [5, 15, 25, 30, 35]
assert choices2[1] == 15
# wrong choices: 5 = the GCD, 30 = the LCM, 35 = the sum; 25 -> gcd 5, lcm 50, sum 55
assert gcd(10, 25) == 5 and lcm(10, 25) == 50 and 5 + 50 == 55
for c in [5, 25, 30, 35]:
    assert gcd(10, c) + lcm(10, c) != 35

# --- Example 3 (bank amc_practice_amc8_number_theory_template:c1-424, d5, answer 810) ---
pairs = [(a, b) for a in range(1, 99) for b in range(a, 99) if a + b == 99 and lcm(a, b) == 10 * gcd(a, b)]
assert pairs == [(9, 90)]
assert 9 * 90 == 810
# Venn method: a = g x, b = g y, x and y share no prime, lcm = g x y = 10 g -> x y = 10
splits = [(x, 10 // x) for x in range(1, 11) if 10 % x == 0 and x <= 10 // x and gcd(x, 10 // x) == 1]
assert splits == [(1, 10), (2, 5)]
assert 2 + 5 == 7 and 99 % 7 != 0 and 1 + 10 == 11 and 11 * 9 == 99
g = 99 // 11
assert g == 9 and (g * 1, g * 10) == (9, 90) and 9 + 90 == 99
assert gcd(9, 90) == 9 and lcm(9, 90) == 90 == 10 * 9
assert gcd(9, 90) * lcm(9, 90) == 810
choices3 = [490, 810, 891, 900, 990]
assert choices3[1] == 810
# second way: product = g * 10 g = 10 g^2 -> ends in 0 and product/10 is a perfect square
for gg in range(1, 50):
    assert gg * (10 * gg) == 10 * gg * gg
assert 891 % 10 == 1
assert 900 // 10 == 90 and isqrt(90) ** 2 != 90
assert 990 // 10 == 99 and isqrt(99) ** 2 != 99
assert 490 // 10 == 49 == 7 ** 2 and 99 % 7 != 0          # g would be 7, but 7 doesn't divide the sum 99
assert 810 // 10 == 81 == 9 ** 2 and 99 % 9 == 0
# every pair with lcm = 10 gcd has product 10 g^2; and the sum is a multiple of g
for a in range(1, 300):
    for b in range(1, 300):
        if lcm(a, b) == 10 * gcd(a, b):
            assert a * b == 10 * gcd(a, b) ** 2 and (a + b) % gcd(a, b) == 0
# 490's story: g = 7 with 2 and 5 gives 14 and 35, sum 49
assert (14, 35) == (7 * 2, 7 * 5) and 14 * 35 == 490 and 14 + 35 == 49 and lcm(14, 35) == 70 == 10 * 7

# --- Trap 3: three numbers 2, 3, 4 ---
g3 = gcd(gcd(2, 3), 4); l3 = lcm(lcm(2, 3), 4)
assert g3 == 1 and l3 == 12 and 2 * 3 * 4 == 24 and g3 * l3 != 24

# --- Short: only long-video numbers (12, 18, 6, 36, 216, 84, 120, 12, 7, 10, 70) ---
assert gcd(12, 18) * lcm(12, 18) == 216 == 12 * 18 and gcd(84, 120) == 12 and 7 * 10 == 70

print("all checks pass")
