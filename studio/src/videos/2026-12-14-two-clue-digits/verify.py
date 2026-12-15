"""verify.py for amc_practice_amc8_mixed_template:c1-302 (four-digit ABCD, A+B=C+D, divisible by 11)."""
from itertools import product

CHOICES = [45, 81, 90, 99, 100]
CORRECT_INDEX = 2

def digits(n):
    return [int(c) for c in str(n)]

# brute force the question
good = [n for n in range(1000, 10000)
        if (lambda a, b, c, d: a + b == c + d)(*digits(n)) and n % 11 == 0]
ans = len(good)
assert ans == 90 == CHOICES[CORRECT_INDEX], ans

# every solution is A B B A, and every A B B A is a solution
assert all(digits(n)[0] == digits(n)[3] and digits(n)[1] == digits(n)[2] for n in good)
abba = [1001 * a + 110 * b for a in range(1, 10) for b in range(10)]
assert sorted(abba) == sorted(good)

# eleven test: (A+C) - (B+D) is a multiple of 11 iff divisible by 11 (all 4-digit numbers)
for n in range(1000, 10000):
    a, b, c, d = digits(n)
    assert ((a + c) - (b + d)) % 11 == 0 if n % 11 == 0 else ((a + c) - (b + d)) % 11 != 0
    assert (a - b + c - d) % 11 == (0 if n % 11 == 0 else (a - b + c - d) % 11)

# sol1: each pair sum at most 9+9=18; difference in -18..18 -> multiples of 11 are -11, 0, 11; 22 too big
assert 9 + 9 == 18
assert [k for k in range(-18, 19) if k % 11 == 0] == [-11, 0, 11] and 22 > 18
# clue one -> digit total even; difference 11 -> total odd (never both)
for a, b, c, d in product(range(1, 10), range(10), range(10), range(10)):
    if a + b == c + d:
        assert (a + b + c + d) % 2 == 0
        assert abs((a + c) - (b + d)) != 11
    if abs((a + c) - (b + d)) == 11:
        assert (a + b + c + d) % 2 == 1
# both fair splits -> B = C and D = A
for a, b, c, d in product(range(1, 10), range(10), range(10), range(10)):
    if a + b == c + d and a + c == b + d:
        assert b == c and a == d
# place value: ABBA = 1001 A + 110 B; 1001 = 11*91, 110 = 11*10
for a, b in product(range(1, 10), range(10)):
    assert int(f"{a}{b}{b}{a}") == 1001 * a + 110 * b
assert 1001 == 11 * 91 and 110 == 11 * 10
assert 9 * 10 == 90

# sol2: A+B=C+D -> A-D = C-B, and A-B+C-D = 2(C-B), between -18 and 18
for a, b, c, d in product(range(1, 10), range(10), range(10), range(10)):
    if a + b == c + d:
        assert a - d == c - b
        assert a - b + c - d == 2 * (c - b)
        assert -18 <= 2 * (c - b) <= 18
assert 11 % 2 == 1  # eleven and minus eleven are odd

# traps (as spoken)
assert 10 * 10 == 100                       # first digit zero allowed too (bank note)
assert int("0550") == 550 and len(str(550)) < 4
assert len(range(1, 100)) == 99             # first halves 1..99 (bank gives no note)
assert len(range(10, 100)) == 90            # real first halves 10..99
assert 9 * 9 == 81                          # zero kept out of the middle
assert 1 + 0 == 0 + 1 and 1001 % 11 == 0 and 1001 // 11 == 91 and 1001 in good
assert 90 // 2 == 45                        # halving ninety
assert all(str(n) == str(n)[::-1] for n in good)  # each is its own reverse

# variant: same clues + odd
var = [n for n in good if n % 2 == 1]
assert len(var) == 50, len(var)
assert sorted({digits(n)[0] for n in var}) == [1, 3, 5, 7, 9]
assert 5 * 10 == 50

print("all checks pass: answer", ans, "(index", CORRECT_INDEX, ") variant", len(var))
