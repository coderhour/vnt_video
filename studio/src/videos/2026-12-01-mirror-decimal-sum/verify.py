"""Verify c1-149: sum of all 0.(ab) repeating, a != b digits. Run: python3 verify.py"""
from fractions import Fraction as F
from itertools import permutations, product

D = range(10)
CHOICES = [F(81, 2), F(45), F(99, 2), F(50), F(90)]   # 40.5, 45, 49.5, 50, 90
CORRECT_INDEX = 1

def rep2(a, b):  # 0.ababab... exactly
    return F(10 * a + b, 99)

# brute force with exact fractions, and with long decimal truncation as a cross-check
pairs = [(a, b) for a, b in product(D, D) if a != b]
S = sum(rep2(a, b) for a, b in pairs)
assert S == 45 and S == CHOICES[CORRECT_INDEX]
approx = sum(float("0." + f"{a}{b}" * 8) for a, b in pairs)
assert abs(approx - 45) < 1e-9

# fraction rule: 0.(ab) = ab/99 ; check 0.(12) = 12/99 and 100N - N
assert rep2(1, 2) == F(12, 99)
N = rep2(4, 7); assert 100 * N - N == 47

# Solution 1 (place value): 90 numbers; each digit 9 times in tens and in ones place
assert len(pairs) == 90 == 10 * 9
for d in D:
    assert sum(1 for a, b in pairs if a == d) == 9 and sum(1 for a, b in pairs if b == d) == 9
assert sum(D) == 45
tens = sum(10 * a for a, b in pairs); ones = sum(b for a, b in pairs)
assert tens == 9 * 45 * 10 == 4050 and ones == 9 * 45 == 405
assert tens + ones == 9 * 45 * 11 == 4455 and 99 == 9 * 11
assert F(4455, 99) == 45

# Solution 2 (mirror): (a,b) -> (9-a,9-b); stays distinct, no fixed point, pair sums to 0.(99) = 1
for a, b in pairs:
    m = (9 - a, 9 - b)
    assert m in pairs and m != (a, b) and rep2(a, b) + rep2(*m) == 1
assert rep2(4, 7) + rep2(5, 2) == 1
assert F(1, 3) * 3 == 1 and rep2(9, 9) == 1          # 0.(33)=1/3, 0.(99)=1
assert rep2(3, 3) == F(1, 3)
assert len(pairs) // 2 == 45

# Traps (as spoken)
doubles = [rep2(a, a) for a in D]                     # 0.(00) .. 0.(99)
assert sum(doubles) == 5 and S + sum(doubles) == 50   # 50: doubles included
assert sum(rep2(a, b) for a, b in product(D, D)) == 50
assert sum(10 * a + b for a, b in product(D, D)) == 4950 and F(4950, 99) == 50
assert len(pairs) == 90 and all(rep2(a, b) < 1 for a, b in pairs)   # 90: the count, each < 1
assert F(4455, 90) == F(99, 2)                        # 49.5: ninety underneath instead of ninety-nine
assert sum(F(a, 10) for a, b in pairs) == F(9 * 45, 10) == F(81, 2)  # 40.5: tenths digits only
for c in CHOICES:
    assert (c == S) == (c is CHOICES[CORRECT_INDEX])

# Variant: 0.(abc) repeating, a, b, c all different
def rep3(a, b, c): return F(100 * a + 10 * b + c, 999)
trip = list(permutations(D, 3))
assert len(trip) == 720 == 10 * 9 * 8
V = sum(rep3(*t) for t in trip)
assert V == 360 == 720 // 2
for t in trip:
    m = tuple(9 - x for x in t)
    assert m in trip and m != t and rep3(*t) + rep3(*m) == 1
assert rep3(9, 9, 9) == 1
# place-value cross-check: each digit 72 times per place
assert all(sum(1 for t in trip if t[0] == d) == 72 for d in D)
assert F(72 * 45 * 111, 999) == 360

# Figure check: example decimals shown pre-pause (0.(47), 0.(12), 0.(21), 0.(33)) say nothing about the sum
print("sum =", S, "| variant =", V, "| all checks passed")
# narration additions: digit-total route (9 * T * 11 / 99 = T), trap 49.5 as spoken
T = sum(D)
assert F(9 * T * 11, 99) == T == 45
assert F(9 * 45 * 11, 90) == F(99, 2)
print("narration numbers ok")
