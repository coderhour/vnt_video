"""Checks for 2026-12-15-function-flip-rule (amc_practice_amc10_algebra_template:c2-051).

f on {1..N}, positive integers, and for m != n, m + n <= N:
    f(m+n) * (f(m) + f(n)) = f(m) * f(n).
Smallest f(1)?  N = 10 -> 2520 (choice C).  Variant N = 12 -> 27720.
"""
from fractions import Fraction as F
from math import lcm, factorial


def holds(f, N):
    """f: dict n -> value. Check the rule for every allowed pair."""
    for m in range(1, N + 1):
        for n in range(1, N + 1):
            if m != n and m + n <= N:
                if f[m + n] * (f[m] + f[n]) != f[m] * f[n]:
                    return False
    return True


def divisors(x):
    ds = []
    i = 1
    while i * i <= x:
        if x % i == 0:
            ds += [i, x // i]
        i += 1
    return sorted(set(ds))


def runs(a, N):
    """Every whole-number run with f(1) = a. f(2) = b is free (the rule never pairs 1 with 1),
    but f(3) = ab/(a+b) is whole only if (a+b) divides a*a, so b = d - a for a divisor d > a of a*a:
    this covers EVERY positive f(2), no bound. Then 1 + k (k != 1) forces f(k+1) = a f(k)/(a + f(k))."""
    out = []
    for d in divisors(a * a):
        b = d - a
        if b <= 0:
            continue
        f = {1: a, 2: b}
        ok = True
        for k in range(2, N):
            num, den = a * f[k], a + f[k]
            if num % den:
                ok = False
                break
            f[k + 1] = num // den
        if ok and holds(f, N):
            out.append(b)
    return out


def brute_smallest(N, a_max):
    for a in range(1, a_max + 1):
        bs = runs(a, N)
        if bs:
            return a, [(a, b) for b in bs]
    return None, []


# --- main question --------------------------------------------------------
best, sols = brute_smallest(10, 10000)
assert best == 2520, best
assert sols == [(2520, 1260)], sols          # the only solution with f(1) = 2520: f(2) = f(1)/2
f = {n: 2520 // n for n in range(1, 11)}
assert all(2520 % n == 0 for n in range(1, 11))
assert holds(f, 10)
assert f[2] == 1260 and f[3] == 840 and f[10] == 252
assert f[1] == 10 * f[10]                     # hook: f(1) is ten times f(10)

# general: every solution for N = 10 has f(2) = f(1)/2 and f(n) = f(1)/n (all f(1) <= 20000, any f(2))
for a in range(1, 20001):
    bs = runs(a, 10)
    if a % 2520 == 0:
        assert bs == [a // 2], (a, bs)
        assert holds({n: a // n for n in range(1, 11)}, 10)
    else:
        assert bs == [], (a, bs)

# --- solution 1 steps, with r(n) = 1/f(n) as symbols r1, r2 --------------
# r(n) = (x, y) meaning x*r1 + y*r2
r = {1: (1, 0), 2: (0, 1)}
r[3] = (1, 1)                 # 3 = 1 + 2
r[4] = (2, 1)                 # 4 = 1 + 3
r5a = (3, 1)                  # 5 = 1 + 4
r5b = (r[2][0] + r[3][0], r[2][1] + r[3][1])  # 5 = 2 + 3
assert r5b == (1, 2)
# 3 r1 + r2 = r1 + 2 r2  ->  2 r1 = r2
assert (r5a[0] - r5b[0], r5b[1] - r5a[1]) == (2, 1)
# with r2 = 2 r1, r(k+1) = r1 + r(k) gives r(n) = n r1
rr = {1: F(1), 2: F(2)}
for k in range(2, 10):
    rr[k + 1] = rr[1] + rr[k]
assert all(rr[n] == n for n in range(1, 11))
# flipped values add for f(n) = c/n: n/c + m/c = (m+n)/c
c = 2520
for m in range(1, 11):
    for n in range(1, 11):
        if m != n and m + n <= 10:
            assert F(1, c // m) + F(1, c // n) == F(1, c // (m + n))

# reciprocal step: dividing the rule by f(m) f(n) f(m+n)
for (a, b) in [(2520, 1260), (840, 630)]:
    s = F(a * b, a + b)
    assert s * (a + b) == a * b
    assert F(1, 1) / s == F(1, a) + F(1, b)

# lcm build: biggest prime powers up to 10 are 8, 9, 5, 7
assert lcm(*range(1, 11)) == 8 * 9 * 5 * 7 == 2520
assert 8 * 9 == 72 and 72 * 5 == 360 and 360 * 7 == 2520

# --- solution 2: teamwork ------------------------------------------------
assert F(6 * 3, 6 + 3) == 2                   # 6 h and 3 h together: 2 h
assert F(1, 6) + F(1, 3) == F(1, 2)           # speeds add

# --- traps ------------------------------------------------------------------
choices = [10, 1260, 2520, 5040, factorial(10)]
correct_index = 2
works = [all(x % n == 0 for n in range(1, 11)) for x in choices]
assert works == [False, False, True, True, True]
assert min(x for x, w in zip(choices, works) if w) == choices[correct_index]
# A: 10 only makes f(10) whole; f(3) = 10/3
assert 10 % 10 == 0 and F(10, 3).denominator == 3
# B: 4 in place of 8: 4*9*5*7 = 1260, f(8) = 157.5
assert 4 * 9 * 5 * 7 == 1260 and F(1260, 8) == F(315, 2)
# D: 5040 = 2 * 2520 works, not smallest
assert 5040 == 2 * 2520 and holds({n: 5040 // n for n in range(1, 11)}, 10)
# E: 10! = 3628800 works, not smallest
assert factorial(10) == 3628800 and holds({n: 3628800 // n for n in range(1, 11)}, 10)
# "1 + 1" is not allowed, but the result r2 = 2 r1 still turns out true (proved via 5 = 1 + 4 = 2 + 3)

# --- variant: same rule on 1..12 -----------------------------------------
vbest, vsols = brute_smallest(12, 30000)
assert vbest == 27720 and vsols == [(27720, 13860)], (vbest, vsols)
assert lcm(*range(1, 13)) == 8 * 9 * 5 * 7 * 11 == 27720
assert 2520 * 11 == 27720
assert lcm(*range(1, 12)) == 27720             # 12 = 4 * 3 adds nothing new
assert holds({n: 27720 // n for n in range(1, 13)}, 12)

print("all checks passed: answer 2520 (C), variant 27720")
