"""Checks for 2026-12-22-even-factor-count-reciprocals (amc_practice_amc10_algebra_template:c4-101)."""
from fractions import Fraction as F

def geo(first, ratio):
    return first / (1 - ratio)

# --- brute force (floats; exponents to 60, tail < 1e-15) ---
N = 60
even = odd = 0.0
for a in range(N):
    for b in range(N):
        for c in range(N):
            r = 0.5**a * (1/3)**b * 0.2**c
            if (a + b + c) % 2 == 0:
                even += r
            else:
                odd += r
assert abs(even - 25/12) < 1e-12, even
assert abs(odd - 5/3) < 1e-12, odd

# example members from the prompt all have even counts; 12 = 2*2*3 is out
def count(n):
    k = 0
    for p in (2, 3, 5):
        while n % p == 0:
            n //= p; k += 1
    assert n == 1
    return k
for n in (1, 4, 6, 10, 9, 15, 25, 16):
    assert count(n) % 2 == 0
assert count(12) == 3
assert 1/4 * 1 * 1/25 == 1/100 and count(100) == 4

# --- Solution 1: split each prime into even / odd powers ---
T2, T3, T5 = geo(F(1), F(1, 2)), geo(F(1), F(1, 3)), geo(F(1), F(1, 5))
assert (T2, T3, T5) == (2, F(3, 2), F(5, 4))
e2, o2 = geo(F(1), F(1, 4)), geo(F(1, 2), F(1, 4))
e3, o3 = geo(F(1), F(1, 9)), geo(F(1, 3), F(1, 9))
e5, o5 = geo(F(1), F(1, 25)), geo(F(1, 5), F(1, 25))
assert (e2, o2) == (F(4, 3), F(2, 3)) and o2 == e2 / 2
assert (e3, o3) == (F(9, 8), F(3, 8))
assert (e5, o5) == (F(25, 24), F(5, 24))
cases = [e2*e3*e5, e2*o3*o5, o2*e3*o5, o2*o3*e5]
assert cases == [F(25, 16), F(5, 48), F(5, 32), F(25, 96)]
assert [c * 576 for c in cases] == [900, 60, 90, 150]
E = sum(cases)
assert E == F(1200, 576) == F(25, 12)

# --- Solution 2: plus/minus trick ---
T = T2 * T3 * T5
assert T == F(15, 4)
s2, s3, s5 = geo(F(1), F(-1, 2)), geo(F(1), F(-1, 3)), geo(F(1), F(-1, 5))
assert (s2, s3, s5) == (F(2, 3), F(3, 4), F(5, 6))
D = s2 * s3 * s5
assert D == F(5, 12)
assert T + D == F(50, 12) and (T + D) / 2 == F(25, 12)
O = T - E
assert O == F(5, 3) and E - O == D and E > O

# --- choices ---
choices = [F(5, 12), F(5, 3), F(15, 8), F(25, 12), F(15, 4)]
assert choices.index(E) == 3          # correct_index 3 (D)
assert choices[0] == D                 # A: signed product only
assert choices[1] == O                 # B: the odd pile
assert choices[2] == T / 2             # C: half the full sum
assert choices[4] == T                 # E: everything

# --- Variant: primes 2 and 3 only, ODD count ---
Tv = T2 * T3
Dv = s2 * s3
assert Tv == 3 and Dv == F(1, 2)
assert Tv - Dv == F(5, 2)
Ov = (Tv - Dv) / 2
assert Ov == F(5, 4)
assert o2*e3 + e2*o3 == Ov             # parity-table check
ov = sum(0.5**a * (1/3)**b for a in range(80) for b in range(80) if (a + b) % 2)
assert abs(ov - 1.25) < 1e-12
print("all checks pass: answer 25/12 (D); variant 5/4")
