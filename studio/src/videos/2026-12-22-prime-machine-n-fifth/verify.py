"""Checks for 2026-12-22-prime-machine-n-fifth.
Question amc_practice_amc10_number_theory_template:c2-050:
For how many integers n with 1 <= n <= 100 is n^5 + n^4 + 1 prime?  Choices 0,1,2,3,4; correct_index 1 (answer 1).
Variant: for how many integers n with 1 <= n <= 100 is n^5 + n + 1 prime?  Answer 1 (n = 1 gives 3).
"""


def is_prime(m):
    if m < 2:
        return False
    if m % 2 == 0:
        return m == 2
    d = 3
    while d * d <= m:
        if m % d == 0:
            return False
        d += 2
    return True


f = lambda n: n**5 + n**4 + 1
A = lambda n: n**2 + n + 1          # first factor
B = lambda n: n**3 - n + 1          # second factor

# --- brute force: the answer ---
primes = [n for n in range(1, 101) if is_prime(f(n))]
assert primes == [1], primes
choices = [0, 1, 2, 3, 4]
correct_index = 1
assert choices[correct_index] == len(primes) == 1
assert f(1) == 3 and is_prime(3)

# --- the identity (checked symbolically and on many integers) ---
try:
    import sympy as sp
    x = sp.symbols('n')
    assert sp.expand((x**2 + x + 1) * (x**3 - x + 1)) == x**5 + x**4 + 1
    assert sp.factor(x**5 + x**4 + 1) == (x**2 + x + 1) * (x**3 - x + 1)
    # solution 1 expansion rows
    assert sp.expand(x**2 * (x**3 - x + 1)) == x**5 - x**3 + x**2
    assert sp.expand(x * (x**3 - x + 1)) == x**4 - x**2 + x
    assert sp.expand(1 * (x**3 - x + 1)) == x**3 - x + 1
    # solution 2 rows: add and subtract n^3
    assert sp.expand(x**5 + x**4 + x**3 - x**3 + 1 - (x**5 + x**4 + 1)) == 0
    assert sp.expand(x**3 * (x**2 + x + 1)) == x**5 + x**4 + x**3
    assert sp.expand((x - 1) * (x**2 + x + 1)) == x**3 - 1
    assert sp.expand(x**3 * (x**2 + x + 1) - (x - 1) * (x**2 + x + 1) - (x**5 + x**4 + 1)) == 0
    assert sp.expand(x**3 - (x - 1) - (x**3 - x + 1)) == 0
    # variant
    assert sp.factor(x**5 + x + 1) == (x**2 + x + 1) * (x**3 - x**2 + 1)
    assert sp.expand(x**5 - x**2 - x**2 * (x**3 - 1)) == 0
    assert sp.expand(x**2 * (x - 1) * (x**2 + x + 1) + (x**2 + x + 1) - (x**5 + x + 1)) == 0
except ImportError:
    pass
for n in range(-200, 201):
    assert f(n) == A(n) * B(n)
    assert n**5 + n + 1 == A(n) * (n**3 - n**2 + 1)

# --- solution 1 table (spoken numbers) ---
assert (2**5, 2**4, f(2)) == (32, 16, 49) and 49 == 7 * 7
assert (3**5, 3**4, f(3)) == (243, 81, 325) and 325 == 13 * 25
assert (10**5, 10**4, f(10)) == (100000, 10000, 110001) and 110001 == 111 * 991
assert [A(n) for n in (2, 3, 10)] == [7, 13, 111]
assert [B(n) for n in (2, 3, 10)] == [7, 25, 991]
assert 4 + 2 + 1 == 7 and 9 + 3 + 1 == 13 and 100 + 10 + 1 == 111
assert 8 - 2 + 1 == 7 and 27 - 3 + 1 == 25 and 1000 - 10 + 1 == 991
assert A(1) == 3 and B(1) == 1

# --- the counting argument ---
for n in range(1, 101):
    assert A(n) >= 3                      # never 1 for n >= 1
    if n >= 2:
        assert A(n) > 1 and B(n) > 1      # both factors bigger than one -> composite
        assert not is_prime(f(n))
# B(n) = 1 <=> n^3 = n <=> n in {-1, 0, 1}
assert [n for n in range(-1000, 1001) if B(n) == 1] == [-1, 0, 1]
assert [n for n in range(-1000, 1001) if n**3 == n] == [-1, 0, 1]
assert [n for n in range(-1000, 1001) if A(n) == 1] == [-1, 0]

# --- traps ---
# A (0): product never prime -> misses n = 1 (3 x 1 = 3)
assert A(1) * B(1) == 3
# C (2): also counting n = 0 -> output 1, not prime, out of range
assert f(0) == 1 and not is_prime(1)
# D (3): all of n = -1, 0, 1 -> n = -1 and n = 0 both give output 1
assert f(-1) == 1 and f(0) == 1
# E (4): too many -- only one n in range works (checked above)

# --- variant: n^5 + n + 1 ---
g = lambda n: n**5 + n + 1
vprimes = [n for n in range(1, 101) if is_prime(g(n))]
assert vprimes == [1] and g(1) == 3
C = lambda n: n**3 - n**2 + 1
assert [n for n in range(1, 101) if C(n) == 1] == [1]
for n in range(2, 101):
    assert A(n) > 1 and C(n) > 1

# --- hook / thumb: always odd outputs (n^4 (n+1) is even) ---
assert all(f(n) % 2 == 1 for n in range(1, 101))
print("all checks pass: answer", len(primes), "(n = 1 gives 3); variant answer", len(vprimes))
