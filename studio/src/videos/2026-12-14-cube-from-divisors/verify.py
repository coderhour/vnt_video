"""Verify c1-284: P = product of all positive divisors of 24; smallest n with n*P a perfect cube."""
from math import prod

def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]

def is_cube(x):
    r = round(x ** (1 / 3))
    return any((r + k) ** 3 == x for k in (-2, -1, 0, 1, 2))

def factor(x):
    f, p = {}, 2
    while p * p <= x:
        while x % p == 0:
            f[p] = f.get(p, 0) + 1
            x //= p
        p += 1
    if x > 1:
        f[x] = f.get(x, 0) + 1
    return f

def smallest_n(P):
    n = 1
    while not is_cube(n * P):
        n += 1
    return n

choices = [3, 6, 9, 18, 24]
correct_index = 2

# --- main question ---
D = divisors(24)
assert D == [1, 2, 3, 4, 6, 8, 12, 24] and len(D) == 8
P = prod(D)
pairs = [(1, 24), (2, 12), (3, 8), (4, 6)]
assert all(a * b == 24 for a, b in pairs) and sorted(sum(pairs, ())) == D
assert P == 24 ** 4 == 331776
assert factor(24) == {2: 3, 3: 1}
assert factor(P) == {2: 12, 3: 4}
ans = smallest_n(P)
assert ans == 9 == choices[correct_index]
# spoken check: 9P = 2^12 * 3^6 = (2^4 * 3^2)^3 = 144^3
assert 9 * P == 2 ** 12 * 3 ** 6 == (2 ** 4 * 3 ** 2) ** 3 == 144 ** 3
# solution 2: 24^4 = 24^3 * 24; need n*24 a cube; 24 = 8*3; 9*24 = 216 = 6^3
assert 24 ** 4 == 24 ** 3 * 24 and is_cube(24 ** 3)
assert 24 == 2 ** 3 * 3 and 9 * 24 == 216 == 6 ** 3
assert smallest_n(24) == 9

# --- every choice: only 9 works; smaller n never works ---
for c in choices:
    assert is_cube(c * P) == (c == 9), c
assert not any(is_cube(k * P) for k in range(1, 9))

# --- traps AS SPOKEN ---
# A (3): one more three -> 3^5, not a cube
assert factor(3 * P) == {2: 12, 3: 5}
# A also: "eight pairs instead of four" -> P' = 24^8 = 2^24 3^8 -> needs one three -> 3
assert factor(24 ** 8) == {2: 24, 3: 8} and smallest_n(24 ** 8) == 3
# D (18): two threes plus an extra two -> 2^13 3^6 ; thirteen twos not a cube
assert factor(18 * P) == {2: 13, 3: 6} and not is_cube(18 * P)
# B (6): one of each prime -> 2^13 3^5, neither exponent a multiple of 3
assert factor(6 * P) == {2: 13, 3: 5}
# E (24): one more 24 -> 24^5, five not a multiple of three
assert 24 * P == 24 ** 5 and not is_cube(24 ** 5) and factor(24 ** 5) == {2: 15, 3: 5}

# --- variant: divisors of 48 ---
D48 = divisors(48)
assert len(D48) == 10
pairs48 = [(1, 48), (2, 24), (3, 16), (4, 12), (6, 8)]
assert all(a * b == 48 for a, b in pairs48) and sorted(sum(pairs48, ())) == D48
P48 = prod(D48)
assert P48 == 48 ** 5 == 48 ** 3 * 48 ** 2
assert factor(48 ** 2) == {2: 8, 3: 2} and 48 ** 2 == 2304
v = smallest_n(P48)
assert v == 6 == 2 * 3
assert 6 * 48 ** 2 == 13824 == 24 ** 3
assert factor(6 * P48) == {2: 21, 3: 6} and 6 * P48 == (2 ** 7 * 3 ** 2) ** 3
assert smallest_n(48 ** 2) == 6

# asked scene: 8 = 2*2*2
assert 2 * 2 * 2 == 8

print("all checks pass: answer", ans, "(choice C, index 2); variant", v)
