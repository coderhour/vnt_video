"""Verify amc_practice_amc8_number_theory_template:c1-196 (n<100, d(n)=6, d(3n)=9) and every spoken number."""

def d(n):
    return sum(1 for k in range(1, n + 1) if n % k == 0)

def isprime(p):
    return p > 1 and all(p % k for k in range(2, int(p ** 0.5) + 1))

# --- main question (brute force) ---
sols = [n for n in range(1, 100) if d(n) == 6 and d(3 * n) == 9]
assert sols == [12, 75], sols
choices = [1, 2, 3, 4, 5]
correct_index = 1
assert choices[correct_index] == len(sols) == 2

# asked: ten has four divisors 1,2,5,10
assert [k for k in range(1, 11) if 10 % k == 0] == [1, 2, 5, 10]

# recipe: 20 = 2^2 * 5, 3 x 2 = 6 divisors
assert 20 == 2 ** 2 * 5 and d(20) == 3 * 2 == 6

# sol1: 9 = 9 or 3x3; 3^8 = 6561, n = 2187 > 100
assert 3 ** 8 == 6561 and 6561 // 3 == 2187 > 100 and d(6561) == 9
# 3n = 9 * q^2 -> n = 3 q^2, q prime != 3
cands = [(q, 3 * q * q) for q in range(2, 12) if isprime(q) and q != 3]
assert cands[:4] == [(2, 12), (5, 75), (7, 147), (11, 363)]
assert 3 * 4 == 12 and 3 * 25 == 75 and 3 * 49 == 147 > 100
for q in (2, 5, 7, 11, 13):
    assert d(3 * q * q) == 6 and d(9 * q * q) == 9  # "it fits": 2 x 3 = 6
# q = 3 fails: n = 27, 3n = 81
assert d(27) == 4 and d(81) == 5
assert d(36) == 9 and d(225) == 9 and d(12) == 6 and d(75) == 6
# 3n = p^8 forces p = 3 (3 | 3n); any p^2 q^2 form must include 3 -> exhaustive by brute force above

# sol2: tripling raises the power of 3 by one
# no three: 6 -> 12
assert all(d(3 * n) == 12 for n in range(1, 2000) if d(n) == 6 and n % 3)
# one three: 6 * 3/2 = 9 ; two threes: 6 * 4/3 = 8
def v3(n):
    a = 0
    while n % 3 == 0:
        n //= 3; a += 1
    return a
for n in range(1, 3000):
    if d(n) == 6:
        a = v3(n)
        assert d(3 * n) == 6 * (a + 2) // (a + 1)
        if a == 1: assert d(3 * n) == 9
        if a == 2: assert d(3 * n) == 8
        if a >= 3: assert n == 243 and a == 5  # only 3^5
assert 3 ** 5 == 243 and d(243) == 6 and 6 * 3 // 2 == 9 and 6 * 4 // 3 == 8
# one three -> n = 3 m, 3 !| m, d(m) = 3 -> m = prime squared, not 3
assert all(d(n // 3) == 3 for n in sols)

# traps
# A: stop at 12 -> 1 ; C: counting 147 -> 3 (147 = 3 x 7^2 >= 100)
assert d(147) == 6 and d(441) == 9 and len(sols + [147]) == 3
# E: only make 3n a perfect square (nine is odd) -> n = 3k^2 < 100
sq = [n for n in range(1, 100) if int((3 * n) ** 0.5) ** 2 == 3 * n]
assert sq == [3, 12, 27, 48, 75] and len(sq) == 5
assert 3 * 48 == 144 and d(144) == 15
# D: same list, cross out 3 (two divisors) -> 4
assert d(3) == 2 and len([n for n in sq if n != 3]) == 4
assert d(27) == 4 and d(48) == 10

# variant: n < 100, d(n) = 6, d(2n) = 9
vs = [n for n in range(1, 100) if d(n) == 6 and d(2 * n) == 9]
assert vs == [18, 50, 98] and len(vs) == 3
assert 2 ** 8 == 256 and 256 // 2 == 128 > 100
assert 2 * 9 == 18 and 2 * 25 == 50 and 2 * 49 == 98 and 2 * 121 == 242 > 100
assert all(d(x) == 6 for x in (18, 50, 98))
assert 4 * 9 == 36 and d(36) == 9 and d(100) == 9 and d(196) == 9

# answer and variant not adjacent leak check: answer 2 sits between traps 1 and 3 -> no trap-first hook
print("OK: answer", len(sols), sols, "| variant", len(vs), vs)
