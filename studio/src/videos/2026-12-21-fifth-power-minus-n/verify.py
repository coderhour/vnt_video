"""Checks for 2026-12-21-fifth-power-minus-n (amc_practice_amc10_number_theory_template:c2-065).
Smallest n > 1 with n^5 - n divisible by 51870 = 2*3*5*7*13*19. Answer 57 (choice B)."""
from math import prod

M = 51870
PRIMES = [2, 3, 5, 7, 13, 19]
assert prod(PRIMES) == M
CHOICES = {"A": 20, "B": 57, "C": 77, "D": 190, "E": 209}
CORRECT_INDEX = 1

def works(n, m=M):
    return (n ** 5 - n) % m == 0

# brute force: the answer
ans = next(n for n in range(2, 10 ** 6) if works(n))
assert ans == 57 and list(CHOICES.values())[CORRECT_INDEX] == 57
assert works(1) and 1 ** 5 - 1 == 0          # why the question says n > 1
assert [n for n in range(2, 300) if works(n)] == [57, 77, 190, 209, 246, 265, 286]

# factoring: n^5 - n = (n-1) n (n+1) (n^2+1)
for n in range(-50, 200):
    assert n ** 5 - n == (n - 1) * n * (n + 1) * (n * n + 1)

# 2 and 3 are free: three consecutive whole numbers
for n in range(1, 500):
    assert ((n - 1) * n * (n + 1)) % 6 == 0
# 5 is free: n ending in 2,3,7,8 -> n^2 ends in 4 or 9 -> n^2+1 ends in 5 or 0
for d in range(10):
    sq = d * d % 10
    if d in (2, 3, 7, 8):
        assert sq in (4, 9) and (sq + 1) % 5 == 0
    else:
        assert d % 5 in (0, 1, 4)   # then n-1, n or n+1 is a multiple of 5
for n in range(1, 2000):
    assert works(n, 2 * 3 * 5)

# only the remainder matters: (pq + r)^2 = p(pq^2 + 2qr) + r^2
for p in (7, 13, 19):
    for q in range(0, 20):
        for r in range(p):
            assert (p * q + r) ** 2 == p * (p * q * q + 2 * q * r) + r * r

# the r^2 + 1 table, r = 0..12
TABLE = [r * r + 1 for r in range(13)]
assert TABLE == [1, 2, 5, 10, 17, 26, 37, 50, 65, 82, 101, 122, 145]
assert [t for t in TABLE[:7] if t % 7 == 0] == []               # 7 never divides n^2+1
assert [r for r in range(13) if TABLE[r] % 13 == 0] == [5, 8]  # 26 = 2*13, 65 = 5*13
assert TABLE[5] == 2 * 13 and TABLE[8] == 5 * 13
assert [t for t in TABLE[:10] if t % 19 == 0] == []              # r = 0..9
assert [19, 38, 57, 76] == [19 * k for k in range(1, 5)]
# mirror: r and p - r give the same remainder of the square
for p in (7, 13, 19):
    for r in range(p):
        assert (r * r) % p == ((p - r) ** 2) % p
assert all((r * r + 1) % 19 for r in range(19))
assert all((r * r + 1) % 7 for r in range(7))

# allowed remainders, straight from the definition
def allowed(p):
    return sorted(r for r in range(p) if (r ** 5 - r) % p == 0)
assert allowed(2) == [0, 1] and allowed(3) == [0, 1, 2] and allowed(5) == [0, 1, 2, 3, 4]
assert allowed(7) == [0, 1, 6]
assert allowed(13) == [0, 1, 5, 8, 12]
assert allowed(19) == [0, 1, 18]

# Solution 1 walk along the 19 list
walk = [n for n in range(2, 58) if n % 19 in (0, 1, 18)]
assert walk == [18, 19, 20, 37, 38, 39, 56, 57]
assert [n % 7 for n in walk] == [4, 5, 6, 2, 3, 4, 0, 1]
passes7 = [n for n in walk if n % 7 in (0, 1, 6)]
assert passes7 == [20, 56, 57]
assert [n % 13 for n in passes7] == [7, 4, 5]
assert 20 == 13 + 7 and 56 == 4 * 13 + 4 and 57 == 4 * 13 + 5 and 57 == 3 * 19 and 56 == 8 * 7
assert 18 == 2 * 7 + 4 and 19 == 2 * 7 + 5 and 20 == 2 * 7 + 6 and 37 == 5 * 7 + 2 and 38 == 5 * 7 + 3 and 39 == 5 * 7 + 4

# Solution 2: test the choices, four pieces each
assert (19, 20, 21, 20 * 20 + 1) == (19, 20, 21, 401)
assert 401 == 13 * 30 + 11 and all(401 % p for p in range(2, 21))  # 401 is prime
assert not works(20) and all(works(20, p) for p in (2, 3, 5, 7, 19))
assert (56, 57, 58, 57 * 57 + 1) == (56, 57, 58, 3250)
assert 56 == 7 * 8 and 57 == 3 * 19 and 58 == 2 * 29 and 3250 == 13 * 250 and 250 == 2 * 5 ** 3

# traps: three wrong choices really work, they're just not the smallest
for c in (77, 190, 209):
    assert works(c) and c > 57
pm1 = lambda p: {0, 1, p - 1}
def first(conds):
    return next(n for n in range(2, 10 ** 5) if all(n % p in L for p, L in conds.items()))
assert first({7: pm1(7), 19: pm1(19)}) == 20                        # A: forgot 13
assert first({7: pm1(7), 13: pm1(13), 19: pm1(19)}) == 77           # C: missed 5 and 8 for 13
assert first({5: pm1(5), 7: pm1(7), 13: set(allowed(13)), 19: pm1(19)}) == 190  # D: extra demand on 5
assert first({5: pm1(5), 7: pm1(7), 13: pm1(13), 19: pm1(19)}) == 209           # E: both slips
assert 77 == 7 * 11 and 77 % 13 == 12 and 77 % 19 == 1 and (76, 78) == (4 * 19, 6 * 13)
assert 190 % 5 == 0 and 190 % 7 == 1 and 190 % 13 == 8 and 190 % 19 == 0 and 57 % 5 == 2
assert 209 == 11 * 19 and 209 % 7 == 6 and 209 % 13 == 1 and 209 % 5 == 4

# Variant: smallest n > 1 with n^5 - n divisible by 7410 = 2*3*5*13*19. Answer 18.
V = 2 * 3 * 5 * 13 * 19
assert V == 7410
vans = next(n for n in range(2, 10 ** 6) if works(n, V))
assert vans == 18
assert 18 % 19 == 18 and 18 % 13 == 5
assert (17, 18, 19, 18 * 18 + 1) == (17, 18, 19, 325) and 325 == 25 * 13
assert first({13: pm1(13), 19: pm1(19)}) == 38   # the variant's trap (forgetting 5 and 8)
assert 38 % 13 == 12
assert [n for n in range(2, 18) if n % 19 in (0, 1, 18)] == []  # 18 is the first number on the 19 list

# extra numbers shown on screen
for p in (13, 19):
    for r in range(p):
        assert (p - r) ** 2 == p * (p - 2 * r) + r * r
assert [d * d % 10 for d in range(10)] == [0, 1, 4, 9, 6, 5, 6, 9, 4, 1]
assert 77 * 77 + 1 == 5930 == 10 * 593 and 76 == 4 * 19 and 78 == 6 * 13
assert 401 % 2 and 20 % 5 == 0 and 21 % 7 == 0 and 21 % 3 == 0
assert 7410 % 7 != 0 and 17 * 18 * 19 * 325 % 7410 == 0

print("all checks pass: answer 57 (B), variant 18")
