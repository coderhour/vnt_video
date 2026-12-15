"""verify.py for 2026-12-14-grow-to-sixty-factors (amc_practice_amc8_mixed_template:c1-397).
Smallest positive k with d(2^3 * 3^4 * k) = 60. Choices 20, 25, 30, 40, 60; correct_index 0.
Checks every number the narration states."""
from math import prod


def factorize(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


def d(n):
    return prod(e + 1 for e in factorize(n).values())


def d_brute(n):
    return sum(1 for i in range(1, n + 1) if n % i == 0)


BASE = 2**3 * 3**4  # 648
choices = [20, 25, 30, 40, 60]
correct_index = 0

# brute-force sanity of the divisor formula on small numbers and on the base
for n in range(1, 3000):
    assert d(n) == d_brute(n)
assert d_brute(BASE) == 20 and d(BASE) == 20

# --- the answer: brute force over k
ks = [k for k in range(1, 2000) if d(BASE * k) == 60]
assert ks[0] == 20, ks[:5]
assert choices[correct_index] == ks[0]
assert all(d(BASE * k) != 60 for k in range(1, 20))
print("k that work under 300:", [k for k in ks if k < 300])

# --- hook: "three of these five choices really work"
works = [c for c in choices if d(BASE * c) == 60]
assert works == [20, 25, 30]

# --- sol1-count: 4 options for twos, 5 for threes, 4*5 = 20, need 60 = 3x
assert 3 + 1 == 4 and 4 + 1 == 5 and 4 * 5 == 20 and 60 // 20 == 3

# --- sol1-cases: full case list = every way to write 60 = A*B*(new-prime part), A>=4, B>=5
cases = {}
for a in range(3, 30):
    for b in range(4, 30):
        A, B = a + 1, b + 1
        for newpart, newk in [(1, 1), (2, 5), (3, 25)]:  # none, one 5, five squared
            if A * B * newpart == 60:
                k = 2 ** (a - 3) * 3 ** (b - 4) * newk
                cases[(A, B, newpart)] = k
print(cases)
# new primes bring at most 60/20 = 3 times
assert 60 // 20 == 3
# options for new-prime part with product <= 3: 1, 2 (p), 3 (p^2); two new primes / p^3 bring 4 -> rest 15 < 20
assert 2 * 2 == 4 and 60 // 4 == 15 and 15 < 20
# no new prime: 12x5 -> 256, 10x6 -> 192, others (6x10, 5x12, 4x15) bigger
assert cases[(12, 5, 1)] == 256 == 2**8
assert cases[(10, 6, 1)] == 192 == 2**6 * 3
assert cases[(6, 10, 1)] > 192 and cases[(5, 12, 1)] > 192 and cases[(4, 15, 1)] > 192
assert set(k for (A, B, n), k in cases.items() if n == 1) == {256, 192, 972, 2 * 3**7, 3**10}
# one five: rest must make 30: 6x5 -> k = 4*5 = 20; 5x6 -> k = 2*3*5 = 30
assert 60 // 2 == 30
assert cases[(6, 5, 2)] == 4 * 5 == 20
assert cases[(5, 6, 2)] == 2 * 3 * 5 == 30
assert set(k for (A, B, n), k in cases.items() if n == 2) == {20, 30}
# five squared: rest stays 20 = 4x5 -> k = 25
assert cases[(4, 5, 3)] == 25
assert set(k for (A, B, n), k in cases.items() if n == 3) == {25}
assert min(cases.values()) == 20
# "Five candidates" spoken in sol1-cases: 256, 192, 20, 30, 25 (the shown splits)
spoken = {cases[(12, 5, 1)], cases[(10, 6, 1)], cases[(6, 5, 2)], cases[(5, 6, 2)], cases[(4, 5, 3)]}
assert spoken == {256, 192, 20, 30, 25} and len(spoken) == 5 and min(spoken) == 20
# using 7 instead of 5 as the new prime only makes k bigger: 28, 42, 49 > 20, 30, 25
assert d(BASE * 28) == 60 and d(BASE * 42) == 60 and d(BASE * 49) == 60
# check line: 2^5 * 3^4 * 5 -> 6*5*2 = 60
assert BASE * 20 == 2**5 * 3**4 * 5 and 6 * 5 * 2 == 60 and d(2**5 * 3**4 * 5) == 60

# --- sol2: price list. x3 by 25; x2 by 5, then x1.5 by 4 (4 options -> 6)
assert d(BASE * 25) == 3 * d(BASE)
assert d(BASE * 5) == 2 * d(BASE)
assert d(BASE * 4) * 2 == 3 * d(BASE) * 1  # 6*5 = 30 = 1.5 * 20
assert (3 + 2 + 1) == 6 and 6 / 4 == 1.5 and 2 * 1.5 == 3
assert 5 * 4 == 20 and 20 < 25

# --- traps
# B 25 works (only a new prime), C 30 works (one more two, one more three, a five): 5*6*2 = 60
assert d(BASE * 25) == 60
assert d(BASE * 30) == 60 and BASE * 30 == 2**4 * 3**5 * 5 and 5 * 6 * 2 == 60
# D 40 = 60 - 20; 40 = 8*5 -> 2^6 3^4 5 -> 7*5*2 = 70
assert 60 - 20 == 40 and 40 == 8 * 5 and BASE * 40 == 2**6 * 3**4 * 5
assert 7 * 5 * 2 == 70 == d(BASE * 40)
# E 60 = copy the 60; 60 = 4*3*5 -> 2^5 3^5 5 -> 6*6*2 = 72
assert 60 == 4 * 3 * 5 and BASE * 60 == 2**5 * 3**5 * 5
assert 6 * 6 * 2 == 72 == d(BASE * 60)

# --- variant: smallest k with d(2^3 * 3 * k) = 24
VB = 2**3 * 3
assert d(VB) == 4 * 2 == 8 and 24 // 8 == 3
vks = [k for k in range(1, 2000) if d(VB * k) == 24]
assert vks[0] == 15, vks[:5]
assert all(d(VB * k) != 24 for k in range(1, 15))
# narration numbers
assert d(VB * 25) == 24          # five squared triples it
assert d(VB * 5) == 16 == 2 * 8  # a five doubles it
assert d(VB * 20) == 24 and 6 / 4 == 1.5   # times four: twos 4 -> 6 options, k = 20
assert d(VB * 3) == 4 * 3 and 3 / 2 == 1.5  # one more three: threes 2 -> 3 options
assert d(VB * 15) == 24 and VB * 15 == 2**3 * 3**2 * 5 and 4 * 3 * 2 == 24
assert 15 < 20 < 25
# the variant answer is not one of the main question's numbers shown before its pause
print("variant k that work under 60:", [k for k in vks if k < 60])


# --- intro hook (as spoken): times eight gives FEWER factors than times seven
assert d(BASE * 8) == 35 and BASE * 8 == 2**6 * 3**4
assert d(BASE * 7) == 40
assert d(BASE * 7) > d(BASE * 8)
# --- sol2: choices listed smallest first; 20 = 4*5, twos 4 -> 6 options, five brings 2 options
assert choices == sorted(choices)
assert 20 == 4 * 5 and d(2**5) == 6 and d(5) == 2 and 6 * 5 * 2 == 60
# --- variant spoken: "with the five, that's k equals twenty" (4 * 5)
assert 4 * 5 == 20 and d(VB * 4 * 5) == 24
# variant: no-new-prime and two-new-prime routes are all bigger than 15
assert all(k > 15 for k in [81, 36, 48, 256]) and all(d(VB * k) == 24 for k in [81, 36, 48, 256])

print("OK: answer 20 (choice A), variant 15")
