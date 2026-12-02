"""Verify 2026-12-01-sum-into-product-pairs (amc_practice_amc10_number_theory_template:c4-126).
How many ordered (a, b), 1 <= a, b <= 50, have (a + b) | ab?  Bank: correct_index 0 -> 71."""
from math import gcd

def brute(N):
    return [(a, b) for a in range(1, N + 1) for b in range(1, N + 1) if (a * b) % (a + b) == 0]

def by_gcd_families(N):
    # a = k x (x+y), b = k y (x+y), gcd(x, y) = 1; count k with k * max(x,y) * (x+y) <= N
    total, ladders = 0, {}
    for x in range(1, N + 1):
        for y in range(1, N + 1):
            if gcd(x, y) != 1:
                continue
            n = N // (max(x, y) * (x + y))
            if n:
                total += n
                if x <= y:
                    ladders[(x * (x + y), y * (x + y))] = n
    return total, ladders

def by_m(N):
    # ab = m(a+b)  <=>  (a-m)(b-m) = m^2 with a, b > m
    equal, unequal = 0, {}
    for m in range(1, N + 1):
        if 2 * m <= N:
            equal += 1
        ps = [(m + d, m + m * m // d) for d in range(1, m) if (m * m) % d == 0 and m + m * m // d <= N]
        if ps:
            unequal[m] = ps
    return equal, unequal

N = 50
P = brute(N)
assert len(P) == 71
choices = [71, 73, 96, 117, 142]
assert choices.index(len(P)) == 0  # matches correct_index 0

# structure facts used in the script
eq = [p for p in P if p[0] == p[1]]
assert len(eq) == 25 and all(a % 2 == 0 for a, _ in eq)          # equal pairs: a even, 2,2 .. 50,50
assert all((a * a) % (2 * a) != 0 for a in range(1, 51, 2))          # odd doubles fail (5,5: 10 does not divide 25)
uneq = [p for p in P if p[0] < p[1]]
assert len(uneq) == 23 and 2 * 23 + 25 == 71

# Solution 1: GCD families
tot, ladders = by_gcd_families(N)
assert tot == 71
assert ladders == {(2, 2): 25, (3, 6): 8, (4, 12): 4, (5, 20): 2, (6, 30): 1, (7, 42): 1,
                   (10, 15): 3, (14, 35): 1, (21, 28): 1, (24, 40): 1, (36, 45): 1}
assert sum(v for k, v in ladders.items() if k != (2, 2)) == 23   # 8+4+2+1+1+3+1+1+1+1
# rungs: 6*8=48<=50<54, 12*4=48, 20*2=40, 15*3=45
assert 6 * 8 <= 50 < 6 * 9 and 12 * 4 <= 50 < 12 * 5 and 20 * 2 <= 50 < 20 * 3 and 15 * 3 <= 50 < 15 * 4
# key step: gcd(x+y, x*y) == 1 when gcd(x, y) == 1
assert all(gcd(x + y, x * y) == 1 for x in range(1, 200) for y in range(1, 200) if gcd(x, y) == 1)
# every pair really is k*(x(x+y), y(x+y))
for a, b in P:
    g = gcd(a, b); x, y = a // g, b // g
    assert g % (x + y) == 0
# excluded base pairs go over 50, e.g. x=2, y=7 -> 18, 63
assert (2 * 9, 7 * 9) == (18, 63)
for x in range(1, 50):
    for y in range(x + 1, 50):
        if gcd(x, y) == 1 and y * (x + y) <= 50:
            assert (x * (x + y), y * (x + y)) in ladders
# hook: 21 + 28 = 49, 21 * 28 = 588 = 49 * 12
assert 21 + 28 == 49 and 21 * 28 == 588 == 49 * 12 and gcd(21, 28) == 7
# intro example x=3, y=4, k=1
assert (1 * 3 * 7, 1 * 4 * 7) == (21, 28)

# Solution 2: (a-m)(b-m) = m^2
equal, unequal = by_m(N)
assert equal == 25
assert {m: len(v) for m, v in unequal.items()} == {2: 1, 3: 1, 4: 2, 5: 1, 6: 4, 8: 2, 9: 1, 10: 2, 12: 4,
                                                    14: 1, 15: 1, 16: 1, 18: 1, 20: 1}
assert sum(len(v) for v in unequal.values()) == 23
assert unequal[6] == [(7, 42), (8, 24), (9, 18), (10, 15)]
assert 36 == 1 * 36 == 2 * 18 == 3 * 12 == 4 * 9
for a, b in P:   # a, b > m
    m = a * b // (a + b)
    assert a > m and b > m and (a - m) * (b - m) == m * m

# traps
assert 71 + 25 == 96          # C: equal pairs counted twice
assert 2 * 71 == 142          # E: doubled after both orders already counted
assert 71 + 46 == 117 == 25 + 4 * 23   # D: unequal pairs flipped again
assert 73 != len(P)           # B: just too many

# variant: a, b <= 30 -> 39
V = brute(30)
assert len(V) == 39
vt, vl = by_gcd_families(30)
assert vt == 39
assert vl == {(2, 2): 15, (3, 6): 5, (4, 12): 2, (5, 20): 1, (6, 30): 1, (10, 15): 2, (21, 28): 1}
assert 5 + 2 + 1 + 1 + 2 + 1 == 12 and 2 * 12 + 15 == 39
print("all checks pass: answer 71 (choice A), variant 39")
