"""Verify every number in narration.json for amc_practice_amc10_number_theory_template:c4-149."""
choices = [3200, 3250, 3283, 3300, 3350]
correct_index = 3
N, P = 100, 101

# brute force answer
S = sum(k * k // P for k in range(1, N + 1))
assert S == 3300 and choices[correct_index] == S

# asked: 50^2/101 between 24 and 25
assert 24 < 2500 / 101 < 25 and 50 * 50 == 2500 and 2500 // 101 == 24

# sol1: 30^2 = 900 = 8*101 + 92, term = (900-92)/101 = 8
assert 30 * 30 == 900 and divmod(900, 101) == (8, 92) and (900 - 92) // 101 == 8
# each term = (k^2 - r)/101
assert all(k * k // P == (k * k - k * k % P) / P for k in range(1, N + 1))
# sum of squares
SQ = sum(k * k for k in range(1, N + 1))
assert SQ == 100 * 101 * 201 // 6 == 338350 and SQ == 101 * 3350
# mirror: (101-k)^2 same remainder; 1<->100, 2<->99
assert all((P - k) ** 2 % P == k * k % P for k in range(1, N + 1))
assert all(((P - k) ** 2 - k * k) % P == 0 for k in range(1, N + 1))
# partners: 10^2 = 100 = 101 - 1
assert 10 * 10 == 100 == P - 1
assert 1 % P + 100 % P == 101
assert 20 * 20 == 400 and 400 % P == 97 and 4 + 97 == 101 and divmod(400, 101) == (3, 97)
assert 9 + 900 % P == 101 and 900 % P == 92
# (10k)^2 = 100 k^2 = 101 k^2 - k^2
assert all(100 * k * k == 101 * k * k - k * k for k in range(1, 51))
assert all((k * k % P + (10 * k) ** 2 % P) == 101 for k in range(1, 51))
# 7 -> 70 -> mirror 31
assert 7 * 10 == 70 and 101 - 70 == 31 and (49 % P) + (31 * 31 % P) == 101 and 31 * 31 % P == 70 * 70 % P
# sol1-partners L6/L7: 7 -> 70 -> 31; 12 -> 120 -> 19 (take away 101); every k in 1..50 reaches a partner in 1..50
assert 7 * 10 == 70 and 101 - 70 == 31 and 12 * 10 == 120 and 120 - 101 == 19
assert 12 * 12 == 144 and 144 % 101 == 43 and 19 * 19 == 361 and 361 % 101 == 58 and 43 + 58 == 101
assert 30 * 10 == 300 and 300 - 202 == 98 and 101 - 98 == 3 and 16 * 10 == 160 and 160 - 101 == 59 and 101 - 59 == 42
assert all(((10 * k) % 101 if (10 * k) % 101 <= 50 else 101 - (10 * k) % 101) in range(1, 51) for k in range(1, 51))
# fold partner map is a fixed-point-free involution on 1..50 -> 25 pairs
def partner(k):
    m = 10 * k % P
    return m if m <= 50 else P - m
assert all(partner(partner(k)) == k and partner(k) != k for k in range(1, 51))
pairs = {frozenset((k, partner(k))) for k in range(1, 51)}
assert len(pairs) == 25 and all(sum(x * x % P for x in p) == 101 for p in pairs)
R50 = sum(k * k % P for k in range(1, 51))
assert R50 == 25 * 101 == 2525
R = sum(k * k % P for k in range(1, N + 1))
assert R == 2 * 2525 == 5050
assert SQ - R == 333300 and 333300 // 101 == 3300 and 333300 % 101 == 0

# sol2: fractions add to exactly 3350; parts pair to 1; 50 pairs; 3350 - 50 = 3300
from fractions import Fraction as F
assert sum(F(k * k, P) for k in range(1, N + 1)) == 3350
parts = sum(F(k * k % P, P) for k in range(1, N + 1))
assert parts == 50 and 3350 - 50 == 3300

# traps
assert SQ // 101 == 3350 == choices[4]                       # E: no rounding down
assert (SQ - 2 * R) // 101 == 3250 == choices[1]              # B: remainders twice (bank)
assert 3350 - 100 == 3250                                      # B: one off every term
assert 3350 - 100 - 50 == 3200 == choices[0]                   # A: one off each term and the fifty too
assert SQ - 101 * 3283 == 6767 and choices[2] == 3283          # C needs remainders 6767
assert round(6767 / 100) == 68 and R / 100 == 50.5            # about 68 each vs 50 and a half

# variant: floor(k^2/17), k = 1..16
V = sum(k * k // 17 for k in range(1, 17))
assert V == 80
assert 4 * 4 == 16 == 17 - 1
RV = sum(k * k % 17 for k in range(1, 17))
assert RV == 8 * 17 == 136
SQV = sum(k * k for k in range(1, 17))
assert SQV == 1496 == 88 * 17 and 88 - 8 == 80 and (SQV - RV) // 17 == 80
print("all checks pass: answer", S, "variant", V)
