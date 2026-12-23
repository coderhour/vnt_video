# verify.py for 2026-12-21-divisor-sum-twice
# Question amc_practice_amc8_number_theory_template:c1-236
# S(n) = sum of positive divisors. For how many n in 1..25 is S(S(n)) = 2n? Choices 1..5, correct_index 2 (= 3).

def S(n):
    return sum(d for d in range(1, n + 1) if n % d == 0)

def is_prime(m):
    return m > 1 and all(m % d for d in range(2, int(m ** 0.5) + 1))

N = range(1, 26)
choices = [1, 2, 3, 4, 5]
correct_index = 2

winners = [n for n in N if S(S(n)) == 2 * n]
assert winners == [2, 4, 16], winners
assert len(winners) == choices[correct_index] == 3

# Every number spoken in the narration -------------------------------------
# hook / asked: 2 -> 3 -> 4 = 2*2
assert S(2) == 3 and S(3) == 4 == 2 * 2
# sol1: one
assert S(1) == 1 and S(S(1)) == 1 != 2
# primes: S(p) = p + 1
for p in N:
    if is_prime(p):
        assert S(p) == p + 1
# 3 -> 4 -> 7, 5 -> 6 -> 12, 7 -> 8 -> 15 ; doubles 6, 10, 14
assert (S(3), S(S(3))) == (4, 7) and (S(5), S(S(5))) == (6, 12) and (S(7), S(S(7))) == (8, 15)
assert (2 * 3, 2 * 5, 2 * 7) == (6, 10, 14)
# 13 -> 14 -> 24, not 26
assert S(13) == 14 and S(14) == 24 and 2 * 13 == 26
# 11, 17, 19, 23 land on 28, 39, 42, 60 (each more than double)
assert [S(S(p)) for p in (11, 17, 19, 23)] == [28, 39, 42, 60]
assert all(S(S(p)) > 2 * p for p in (11, 17, 19, 23))
# powers of two
assert S(4) == 7 and is_prime(7) and S(7) == 8 == 2 * 4
assert S(8) == 15 and not is_prime(15) and 1 + 3 + 5 + 15 == 24 == S(15) and 2 * 8 == 16
assert S(16) == 31 and is_prime(31) and S(31) == 32 == 2 * 16
# nine and twenty-five
assert S(9) == 13 and is_prime(13) and S(13) == 14 and 2 * 9 == 18
assert S(25) == 31 and S(31) == 32 and 2 * 25 == 50
# six: S(6) = 12 = double six, S(12) = 28
assert S(6) == 12 == 2 * 6 and S(12) == 28
# 12, 18, 20, 24: divisor sums 28, 39, 42, 60, already past double
assert [S(n) for n in (12, 18, 20, 24)] == [28, 39, 42, 60]
assert all(S(n) > 2 * n for n in (12, 18, 20, 24))
# fact used: for m > 1, S(m) >= m + 1, with equality exactly for primes
for m in range(2, 300):
    assert S(m) >= m + 1 and ((S(m) == m + 1) == is_prime(m))
# so once S(n) >= 2n (n > 1), S(S(n)) > 2n
for n in range(2, 26):
    if S(n) >= 2 * n:
        assert S(S(n)) > 2 * n
# 10, 14, 15, 21, 22: second sums 39, 60, 60, 63, 91, all past double
rest = (10, 14, 15, 21, 22)
assert [S(S(n)) for n in rest] == [39, 60, 60, 63, 91]
assert all(S(S(n)) > 2 * n for n in rest)
# the groups cover 1..25 exactly once
groups = [1, 2, 3, 5, 7, 11, 13, 17, 19, 23, 4, 8, 16, 9, 25, 6, 12, 18, 20, 24, *rest]
assert sorted(groups) == list(N)

# sol2: if S(n) prime, S(S(n)) = S(n) + 1, so need S(n) = 2n - 1
for n in N:
    if is_prime(S(n)):
        assert S(S(n)) == S(n) + 1
assert 1 + 2 + 4 == 7 == 8 - 1
assert [S(n) for n in (2, 4, 8, 16)] == [3, 7, 15, 31]
assert all(S(n) == 2 * n - 1 for n in (2, 4, 8, 16))
assert [is_prime(x) for x in (3, 7, 15, 31)] == [True, True, False, True]

# traps ---------------------------------------------------------------------
# B = 2: miss 16, the largest power of two up to 25
assert len([n for n in winners if n != 16]) == 2 and max(2 ** k for k in range(10) if 2 ** k <= 25) == 16
# E = 5: count every n whose divisor sum is prime
prime_sum = [n for n in N if is_prime(S(n))]
assert prime_sum == [2, 4, 9, 16, 25] and len(prime_sum) == 5
assert S(S(9)) == 14 and S(S(25)) == 32
# D = 4: assume every power of two (from two) works: 2, 4, 8, 16
pow2 = [n for n in N if n > 1 and n & (n - 1) == 0]
assert pow2 == [2, 4, 8, 16] and len(pow2) == 4
# A = 1: only check the prime n
assert [p for p in N if is_prime(p) and S(S(p)) == 2 * p] == [2]

# variant: same range, S(S(n)) = 2n + 1  ->  n = 3, 7  ->  2
var = [n for n in N if S(S(n)) == 2 * n + 1]
assert var == [3, 7] and len(var) == 2
assert S(S(3)) == 7 == 2 * 3 + 1 and S(S(7)) == 15 == 2 * 7 + 1
# 3 and 7 are one below a power of two
assert 3 + 1 == 4 and 7 + 1 == 8

print("all checks pass: answer 3 (choice C, index 2); variant 2")
