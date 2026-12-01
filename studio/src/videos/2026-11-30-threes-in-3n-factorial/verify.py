"""Checks for 2026-11-30-threes-in-3n-factorial
(amc_practice_amc10_number_theory_template:c2-061). Run: python3 verify.py"""
from math import factorial, comb


def v(p, x):
    """exponent of prime p in integer x"""
    e = 0
    while x % p == 0:
        x //= p
        e += 1
    return e


def legendre(p, n):
    """threes (p's) in n! as a sum of rounded-down terms"""
    e, q = 0, p
    while q <= n:
        e += n // q
        q *= p
    return e


def digits(n, b):
    out = []
    while n:
        out.append(n % b)
        n //= b
    return out  # ones digit first


def remainders_chain(n, b=3):
    """divide by b again and again, list (quotient, remainder)"""
    out = []
    while n:
        out.append((n // b, n % b))
        n //= b
    return out


# ---- the question: brute force with exact big integers ----
E = {n: v(3, factorial(3 * n) // factorial(n) ** 3) for n in range(1, 101)}
good = [n for n in range(1, 101) if E[n] == 2]
print("n with exactly 3^2:", good, len(good))
assert len(good) == 13
choices = [4, 9, 12, 13, 14]
correct_index = 3
assert choices[correct_index] == len(good)

# exactly vs "at least" (the trap of reading 'divides' only)
at_least = [n for n in range(1, 101) if E[n] >= 2]
print("at least 9 divides:", len(at_least))

# ---- Solution 1: count the threes ----
for n in range(1, 101):
    F = legendre(3, n)
    # (3n)! : multiples 3*1..3*n give n threes, leftover 1*2*..*n = n! gives F more
    assert legendre(3, 3 * n) == n + F
    assert E[n] == n - 2 * F
    # telescoping: E = sum of remainders when dividing by 3 again and again
    assert E[n] == sum(r for _, r in remainders_chain(n))
    assert E[n] == sum(digits(n, 3))

# hook numbers: n = 10
assert legendre(3, 30) == 14 and 3 * legendre(3, 10) == 12 and E[10] == 2
print("hook: threes in 30! =", legendre(3, 30), ", in (10!)^3 =", 3 * legendre(3, 10))
# example n = 100: quotients 33, 11, 3, 1, 0 ; remainders 1, 0, 2, 0, 1
assert remainders_chain(100) == [(33, 1), (11, 0), (3, 2), (1, 0), (0, 1)]
assert legendre(3, 300) == 148 and legendre(3, 100) == 48 and E[100] == 4
# example n = 10: 10 -> 3 r1, 3 -> 1 r0, 1 -> 0 r1
assert remainders_chain(10) == [(3, 1), (1, 0), (0, 1)]

# counting: one remainder 2, or two remainders 1
powers = [1, 3, 9, 27, 81]
same_twice = [2 * p for p in powers if 2 * p <= 100]
two_diff = sorted(a + b for i, a in enumerate(powers) for b in powers[i + 1:] if a + b <= 100)
assert same_twice == [2, 6, 18, 54] and 2 * 243 > 100 and 162 > 100
assert two_diff == [4, 10, 12, 28, 30, 36, 82, 84, 90]
assert comb(5, 2) == 10 and 81 + 27 == 108
assert sorted(same_twice + two_diff) == good

# ---- Solution 2: coins 1, 3, 9, 27, 81, at most two of each ----
# a coin worth 3^k puts (3^k - 1)/2 threes into n!
for k, p in enumerate(powers):
    assert legendre(3, p) == (p - 1) // 2
for n in range(1, 101):
    s = sum(digits(n, 3))
    assert legendre(3, n) == (n - s) // 2 and (n - s) % 2 == 0
    assert E[n] == s
# 100 = 81 + 9 + 9 + 1 -> four coins
assert digits(100, 3) == [1, 0, 2, 0, 1]

# ---- traps ----
assert len(same_twice) == 4            # A: only 2 x power of 3
assert len(two_diff) == 9              # B: only two different powers
assert len(good) - 1 == 12             # C: what you'd get if you missed n = 2
assert len(good) + 1 == 14             # E: what you'd get if you kept 108 = 81 + 27
assert 108 > 100

# ---- variant: (2n)! / (n!)^2, exactly 4 = 2^2, n from 1 to 100 ----
Ev = {n: v(2, factorial(2 * n) // factorial(n) ** 2) for n in range(1, 101)}
var = [n for n in range(1, 101) if Ev[n] == 2]
print("variant n:", var, len(var))
assert len(var) == 21
for n in range(1, 101):
    F2 = legendre(2, n)
    assert legendre(2, 2 * n) == n + F2
    assert Ev[n] == n - F2 == bin(n).count("1")
pw2 = [1, 2, 4, 8, 16, 32, 64]
assert comb(7, 2) == 21 and 64 + 32 == 96 and 128 > 100
assert sorted(a + b for i, a in enumerate(pw2) for b in pw2[i + 1:]) == var

print("all checks passed")
