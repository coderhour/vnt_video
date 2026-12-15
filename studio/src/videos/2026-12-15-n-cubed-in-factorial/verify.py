"""Checks for 2026-12-15-n-cubed-in-factorial (amc_practice_amc10_number_theory_template:c2-068).

Question: for how many n, 1 <= n <= 100, is n! NOT divisible by n^3?  Answer 42 (choice D).
"""
from math import factorial


def is_prime(n):
    return n >= 2 and all(n % d for d in range(2, int(n ** 0.5) + 1))


def v(p, m):
    """Exponent of prime p in m! (Legendre: m//p + m//p^2 + ...)."""
    s, q = 0, p
    while q <= m:
        s += m // q
        q *= p
    return s


N = range(1, 101)
fails = [n for n in N if factorial(n) % n ** 3]
assert len(fails) == 42

choices = [25, 40, 41, 42, 51]
assert choices.index(len(fails)) == 3  # bank correct_index = 3 (D)

primes = [n for n in N if is_prime(n)]
doubles = [n for n in N if n % 2 == 0 and is_prime(n // 2)]
assert len(primes) == 25 and len(doubles) == 15
assert doubles[0] == 4 and doubles[-1] == 94
assert not set(primes) & set(doubles)
assert sorted(fails) == sorted(primes + doubles + [8, 9])
assert 25 + 15 + 2 == 42
# n = 1 works: 1! = 1 is divisible by 1
assert 1 not in fails

# --- Intro example: n = 6, 720 cubes, crates of 216 -> 3 crates + 72 left over
assert factorial(6) == 720 and 6 ** 3 == 216 and 720 == 3 * 216 + 72

# --- Solution 1, part 1: why primes and doubles of primes fail
for p in primes:
    # below p, nothing has a factor p -> (p-1)! has no p, but n^2 = p^2 needed
    assert all(k % p for k in range(1, p))
for n in doubles:
    p = n // 2
    # below 2p, only p itself is a multiple of p -> one factor p, need p^2 (n^2 = 4p^2) from (n-1)!
    assert [k for k in range(1, n) if k % p == 0] == [p]
    assert v(p, n - 1) == 1
# examples on screen
assert all(k % 7 for k in range(1, 7))
assert [k for k in range(1, 14) if k % 7 == 0] == [7]

# --- Solution 1, part 2: the three-teams trick
def good_split(n):
    """n = a*b with a, b >= 3, a != b, neither twice the other."""
    for a in range(3, n):
        if n % a == 0:
            b = n // a
            if b >= 3 and a != b and b != 2 * a and a != 2 * b:
                return a, b
    return None

for n in N:
    s = good_split(n)
    if s:
        a, b = s
        team = [n, a, b, 2 * a, 2 * b]
        assert len(set(team)) == 5 and max(team) == n and min(team) >= 1
        assert (a * b) % n == 0 and (2 * a * 2 * b) % n == 0
        assert factorial(n) % n ** 3 == 0
# 12 example: teams {12}, {3,4}, {6,8}; 6*8 = 48 = 4*12
assert 3 * 4 == 12 and 6 * 8 == 48 == 4 * 12
# trap E example: 15 = 3*5, teams {15}, {3,5}, {6,10}
assert good_split(15) == (3, 5) and 6 * 10 == 60 == 4 * 15 and 15 not in fails

# the numbers left over: not prime, not double of a prime, no good split (n >= 2)
special = [n for n in range(2, 101) if not is_prime(n) and n not in doubles and not good_split(n)]
assert special == [8, 9, 16, 18, 25, 32, 49, 50, 98]
assert len(special) == 9
# they are: powers of two 8, 16, 32; prime squares 9, 25, 49; twice a prime square 18, 50, 98 (8 = 2*2^2 too)
assert set(special) == {8, 16, 32} | {p * p for p in (3, 5, 7)} | {2 * p * p for p in (3, 5, 7)}

# --- factor counts shown on screen for the nine special cases
assert v(2, 8) == 7 and 3 * 3 == 9          # 8^3 = 2^9 needs 9 twos -> fails
assert [k for k in range(1, 9) if k % 2 == 0] == [2, 4, 6, 8]  # contribute 1, 2, 1, 3
assert 1 + 2 + 1 + 3 == 7
assert v(3, 9) == 4 and 3 * 2 == 6          # 9^3 = 3^6 needs 6 threes -> fails; 3,6,9 give 1,1,2
assert 1 + 1 + 2 == 4
assert v(2, 16) == 15 == 8 + 4 + 2 + 1 and 3 * 4 == 12   # works
assert v(2, 32) == 31 and 3 * 5 == 15                    # works
assert v(5, 25) == 6 and 3 * 2 == 6                      # works, exactly
assert v(7, 49) == 8 and 8 > 6                           # works
assert v(3, 18) == 8 and v(5, 50) == 12 and v(7, 98) == 16  # each needs 6 -> works
assert v(2, 18) >= 3 and v(2, 50) >= 3 and v(2, 98) >= 3   # 2^3 is easy
for n in special:
    assert (n in fails) == (n in (8, 9))

# --- Solution 2: biggest prime p, count multiples of p in 1..n (= n // p)
def biggest_prime(n):
    return max(p for p in range(2, n + 1) if n % p == 0 and is_prime(p))

for n in range(2, 101):
    p = biggest_prime(n)
    k = n // p
    if k < 3:
        assert n in (p, 2 * p) and n in fails
    else:
        assert (n in fails) == (n in (8, 9))
# example: 91 = 7*13, multiples of 13 up to 91: 13, 26, ..., 91 -> seven of them
assert biggest_prime(91) == 13 and 91 // 13 == 7 and 91 not in fails

# --- Traps
assert len(primes) == 25                       # A: primes only
assert len(primes) + len(doubles) == 40        # B: misses 8 and 9
assert 40 + 1 == 41                            # C: catches 9, misses 8 (or the reverse)
three_p = [3 * p for p in primes if 3 * p <= 100]
assert len(three_p) == 11 and 25 + 15 + 11 == 51   # E: thinking 3p fails too (as in the bank's note)
assert three_p[:2] == [6, 9]  # 6 is already a double, 9 a special case
assert all(n not in fails for n in three_p[2:])  # 15, 21, ..., 93 all work
# E shown as 25 + 15 + 2 + 9: the 3p not already counted are the 9 numbers 15, 21, ..., 93
wrong_e = set(primes) | set(doubles) | {8, 9} | set(three_p)
assert len(three_p[2:]) == 9 and len(wrong_e) == 25 + 15 + 2 + 9 == 51

# --- 27, 64, 81 (prime powers like 8, 16, 32) still have a three-teams split a*b
def good_split(a, b):
    return a >= 3 and b >= 3 and a != b and a != 2 * b and b != 2 * a
for n, a, b in [(27, 3, 9), (64, 4, 16), (81, 3, 27)]:
    assert a * b == n and good_split(a, b) and n not in fails

# --- Variant: 1 <= n <= 50, n! NOT divisible by n^2  -> 16
vfails = [n for n in range(1, 51) if factorial(n) % n ** 2]
vprimes = [n for n in range(1, 51) if is_prime(n)]
assert len(vprimes) == 15
assert vfails == sorted(vprimes + [4])
assert len(vfails) == 16
# doubles of primes now work: 14 -> teams {14}, {2, 7}
assert 2 * 7 == 14 and 14 not in vfails
# 4 fails: 1*2*3 = 6, not a multiple of 4
assert 6 % 4 != 0 and 4 in vfails
# 9 works: 3 * 6 = 18 is a multiple of 9
assert 18 % 9 == 0 and 9 not in vfails

print("all checks pass: answer 42 (D); variant 16")
