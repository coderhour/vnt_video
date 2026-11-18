"""Verify every number in the AMC 10 Divisors + Trailing Zeros formula video and its short (run: python3 verify.py)."""
from math import factorial, isqrt


def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    return f


def zeros(m):
    """Trailing zeros of the integer m, by looking at its digits."""
    s = str(m)
    return len(s) - len(s.rstrip("0"))


def legendre(n, p):
    """Exponent of the prime p in n!: n/p + n/p^2 + ... (each rounded down)."""
    out, q = 0, p
    while q <= n:
        out += n // q
        q *= p
    return out


def terms(n, p=5):
    out, q = [], p
    while q <= n:
        out.append(n // q)
        q *= p
    return out


# --- The formulas hold (brute force) ---
for n in range(1, 1201):
    assert zeros(factorial(n)) == legendre(n, 5), n
    assert legendre(n, 2) >= legendre(n, 5), n            # twos never run out first
for n in range(1, 41):                                     # any prime p: n/p + n/p^2 + ... is p's exponent
    f = factor(factorial(n))
    for p in (2, 3, 5, 7):
        assert f.get(p, 0) == legendre(n, p), (n, p)
for n in range(1, 3001):
    d = 1
    for e in factor(n).values():
        d *= e + 1
    assert d == len(divisors(n)), n

# --- Hook (own, trap-first): 25! holds two tens (10, 20), but it ends in SIX zeros; 26 digits ---
f25 = factorial(25)
assert str(f25) == "15511210043330985984000000" and len(str(f25)) == 26 and zeros(f25) == 6
assert [k for k in range(1, 26) if k % 10 == 0] == [10, 20]

# --- Divisor recap (own): 200 = 2^3 * 5^2, a 4-by-3 grid = 12; 200 ends in two zeros ---
assert factor(200) == {2: 3, 5: 2} and len(divisors(200)) == 12 == (3 + 1) * (2 + 1)
grid = [[2 ** i * 5 ** j for j in range(3)] for i in range(4)]
assert sorted(c for r in grid for c in r) == divisors(200)
assert grid == [[1, 5, 25], [2, 10, 50], [4, 20, 100], [8, 40, 200]]
assert zeros(200) == 2 and 200 == 2 * 10 * 10 and 10 == 2 * 5

# --- Says: in 1..10, five evens (2, 4, 6, 8, 10), two with a five (5, 10) ---
assert [k for k in range(1, 11) if k % 2 == 0] == [2, 4, 6, 8, 10] and [k for k in range(1, 11) if k % 5 == 0] == [5, 10]

# --- Check: 25!: 25/5 = 5, 25/25 = 1, 5 + 1 = 6; 125 > 25 so stop ---
assert terms(25) == [5, 1] and sum(terms(25)) == 6 == zeros(f25)
assert legendre(25, 2) == 22 == 12 + 6 + 3 + 1

# --- Proof (own): 1..30, multiples of 5 = 5,10,15,20,25,30 (6); 25 = 5*5 is the only multiple of 25 (1) ---
mult5 = [k for k in range(1, 31) if k % 5 == 0]
assert mult5 == [5, 10, 15, 20, 25, 30] and len(mult5) == 30 // 5 == 6
assert [k for k in range(1, 31) if k % 25 == 0] == [25] and 30 // 25 == 1
blocks = {k: factor(k).get(5, 0) for k in mult5}
assert blocks == {5: 1, 10: 1, 15: 1, 20: 1, 25: 2, 30: 1} and sum(blocks.values()) == 7 == 6 + 1
assert sum(factor(k).get(5, 0) for k in range(1, 31)) == 7      # no other number has a five
assert factor(125)[5] == 3                                       # 125 would get a third block
assert len([k for k in range(1, 31) if k % 2 == 0]) == 15 > 7 and legendre(30, 2) == 26 >= 15   # far more twos
assert zeros(factorial(30)) == 7

# --- Example 1 (bank amc_practice_amc10_mock_test_template:c1-684, d1, answer 31; choices hidden) ---
assert terms(125) == [25, 5, 1] and 125 == 5 ** 3 and sum(terms(125)) == 31 == zeros(factorial(125))
assert 625 > 125                                                  # stop after 125
assert 125 // 5 == 25                                             # trap: first row only -> 25

# --- Example 2 (bank amc_practice_amc10_mock_test_template:c1-513, d1 (score 2.67), answer 45) ---
choices2 = [40, 45, 49, 50, 55]
Z = {n: legendre(n, 5) for n in range(1, 100)}
answer2 = min(n for n in Z if Z[n] == 10)
assert answer2 == 45 and choices2[1] == 45
assert terms(50) == [10, 2] and Z[50] == 12                      # guess 50: too many (12)
assert terms(45) == [9, 1] and Z[45] == 10                        # 45/25 = 1 rounded down
assert Z[44] == Z[40] == 9 and terms(40) == [8, 1]                # below 45 the count is still 9
assert all(Z[n] == 10 for n in range(45, 50)) and Z[49] == 10 and terms(49) == [9, 1]                     # 49 also has ten zeros, not the smallest
assert Z[55] == 13 and terms(55) == [11, 2]
assert 10 * 5 == 50                                               # "ten fives means fifty" trap
# the count changes only at multiples of 5
assert all(Z[n] == Z[n - 1] for n in range(2, 100) if n % 5)

# --- Example 3 (bank amc_practice_amc10_number_theory_template:c1-080, d2 (score 3.73), answer 30) ---
f10 = factorial(10)
assert terms(10, 2) == [5, 2, 1] and legendre(10, 2) == 8
assert terms(10, 3) == [3, 1] and legendre(10, 3) == 4
assert legendre(10, 5) == 2 and legendre(10, 7) == 1
assert factor(f10) == {2: 8, 3: 4, 5: 2, 7: 1} and f10 == 2 ** 8 * 3 ** 4 * 5 ** 2 * 7
sq = [d for d in divisors(f10) if isqrt(d) ** 2 == d]
assert len(sq) == 30 == 5 * 3 * 2 * 1
assert len(divisors(f10)) == 270 == 9 * 5 * 3 * 2
# wrong choices ("what you'd get if...")
even = lambda e: e // 2 + 1                                       # even exponents 0, 2, ..., e
assert even(7) * even(4) * even(2) * even(1) == 4 * 3 * 2 * 1 == 24   # 2^7: forgot the 8's third two (5 + 2 = 7)
assert 5 + 2 == 7
assert even(10) * even(4) * even(2) * even(1) == 6 * 3 * 2 * 1 == 36  # thinking ten twos
assert even(8) * even(4) * even(1) * even(1) == 5 * 3 * 1 * 1 == 15   # missing one five (5^1)

# --- Traps ---
assert 49 / 25 > 1.9 and 49 // 25 == 1 and terms(49) == [9, 1] and Z[49] == 10           # trap 1: round DOWN
assert 9 + 2 == 11 != Z[49]                                                            # rounding up -> 11
assert zeros(factorial(24)) == 4 and zeros(factorial(25)) == 6                        # trap 2: jump past five
assert all(zeros(factorial(n)) != 5 for n in range(1, 200))                           # no factorial ends in 5 zeros
odd = 1
for k in range(1, 26, 2):
    odd *= k
assert factor(odd).get(5, 0) == 4 and factor(odd).get(2, 0) == 0 and zeros(odd) == 0  # trap 3: odd product, no zeros

assert terms(24) == [4] and terms(25) == [5, 1]
assert Z[41] == Z[44] == 9 and Z[45] == 10 and Z[50] == 12                             # ex2 number line steps

# --- Pro tip: divide the last answer by 5 again: 1000 -> 200, 40, 8, 1; total 249 ---
chain, m = [], 1000
while m >= 5:
    m //= 5
    chain.append(m)
assert chain == [200, 40, 8, 1] == terms(1000) and sum(chain) == 249 == zeros(factorial(1000))
for n in range(1, 2000):                                          # (n//5)//5 == n//25 etc.
    c, m = [], n
    while m >= 5:
        m //= 5
        c.append(m)
    assert c == terms(n)

# --- Short: 30! proof (6 + 1 = 7) and Example 1 (25 + 5 + 1 = 31) only; numbers above ---
print("all checks pass")
