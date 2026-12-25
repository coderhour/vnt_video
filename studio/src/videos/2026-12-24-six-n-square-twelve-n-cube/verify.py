"""Check: smallest N with 6N a square and 12N a cube (amc8 number theory c1-280). Every number the narration says."""
from math import isqrt


def sq(m):
    return isqrt(m) ** 2 == m


def cu(m):
    r = round(m ** (1 / 3))
    return any((r + d) ** 3 == m for d in (-1, 0, 1))


def smallest(p, q):
    return next(n for n in range(1, 10 ** 6) if sq(p * n) and cu(q * n))


CHOICES = [54, 162, 243, 486, 972]
N = smallest(6, 12)
assert N == 486 == CHOICES[3]  # correct_index 3
assert 6 * N == 2916 == 54 ** 2 and 12 * N == 5832 == 18 ** 3
assert 20 ** 2 == 400 and 3 ** 2 == 9 and 2 ** 3 == 8 and 10 ** 3 == 1000 == 2 ** 3 * 5 ** 3
# Solution 1: 6N square <=> N = 6 * square; 12N = 8 * 9 * square; cube <=> 9 * square is a cube
assert [n for n in range(1, 2000) if sq(6 * n)] == [6 * k * k for k in range(1, 19)]
assert 12 * 6 == 8 * 9 and all(cu(8 * m) == cu(m) for m in range(1, 20000))
nine = [9 * k * k for k in range(1, 10)]
assert nine == [9, 36, 81, 144, 225, 324, 441, 576, 729] and [cu(m) for m in nine] == [False] * 8 + [True]
assert 9 * 81 == 9 * 9 * 9 == 729 and sq(81) and 6 * 81 == 486
assert [k ** 3 for k in range(1, 10)] == [1, 8, 27, 64, 125, 216, 343, 512, 729]  # the on-screen cube strip
assert 1000 == (2 * 2 * 2) * (5 * 5 * 5)  # primes:3, three twos and three fives
# Solution 2: N = 2^x 3^y; 6N = 2^(x+1) 3^(y+1); 12N = 2^(x+2) 3^(y+1)
assert 6 == 2 * 3 and 12 == 2 * 2 * 3
assert [x for x in range(6) if (x + 1) % 2 == 0] == [1, 3, 5] and [x for x in range(8) if (x + 2) % 3 == 0] == [1, 4, 7]
y = next(y for y in range(20) if (y + 1) % 2 == 0 and (y + 1) % 3 == 0)
assert y + 1 == 6 and y == 5 and 3 ** 5 == 243 and 2 * 243 == 486
# Traps
assert 54 == 2 * 3 ** 3 and sq(6 * 54) and 6 * 54 == 324 == 18 ** 2 and 12 * 54 == 648 and not cu(648)
assert 162 == 2 * 3 ** 4 and 6 * 162 == 972 and not sq(972) and 12 * 162 == 1944 and not cu(1944)
assert 243 == 3 ** 5 and 6 * 243 == 1458 and not sq(1458) and 12 * 243 == 2916 and not cu(2916)
assert 972 == 2 * 486 and 6 * 972 == 5832 == 18 ** 3 and 12 * 972 == 11664 == 108 ** 2 and not sq(5832) and not cu(11664)
# Variant: 2N square, 3N cube
v = smallest(2, 3)
assert v == 72 == 2 ** 3 * 3 ** 2 == 8 * 9 and 2 * v == 144 == 12 * 12 and 3 * v == 216 == 6 * 6 * 6
assert next(x for x in range(9) if (x + 1) % 2 == 0 and x % 3 == 0) == 3
assert next(y for y in range(9) if y % 2 == 0 and (y + 1) % 3 == 0) == 2
print("ok: 486 (D); variant 72")
