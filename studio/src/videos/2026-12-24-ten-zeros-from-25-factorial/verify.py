"""verify.py for 2026-12-24-ten-zeros-from-25-factorial (amc_practice_amc8_number_theory_template:c1-632)."""
from math import factorial
choices = [16, 125, 400, 625, 10000]
def val(n, p):
    c = 0
    while n % p == 0: n //= p; c += 1
    return c
def zeros(n):
    s = str(n); return len(s) - len(s.rstrip("0"))
N = factorial(25)
assert next(m for m in range(1, 20000) if zeros(m * N) == 10) == 625 == choices[3]
# fives and twos as spoken; intro: fewer than ten zeros
fives = {k: val(k, 5) for k in range(1, 26) if k % 5 == 0}
assert fives == {5: 1, 10: 1, 15: 1, 20: 1, 25: 2} and sum(fives.values()) == 4 + 2 == 6 == zeros(N) < 10
evens = [k for k in range(1, 26) if k % 2 == 0]
assert len(evens) == 12 and evens[-1] == 24 and val(N, 2) == 22 >= 12
assert min(m for m in range(1, 20000) if val(m, 5) >= 10 - 6) == 5**4 == 25 * 25 == 625
assert val(625 * N, 5) == 10 and val(625 * N, 2) >= 12
# solution 2 + traps
assert [val(c, 5) for c in choices] == [0, 3, 2, 4, 4]
assert 16 == 2**4 and 125 == 5**3 and 400 == 16 * 25 and 10000 == 10**4
assert [zeros(c * N) for c in choices] == [6, 9, 8, 10, 10]
assert val(10000, 2) == 4
# exactly ten zeros happens exactly when m brings four fives (twos never run short)
assert all((zeros(m * N) == 10) == (val(m, 5) == 4) for m in range(1, 20000))
# variant
M = factorial(30)
f = {k: val(k, 5) for k in range(1, 31) if k % 5 == 0}
assert [k for k in f if f[k] == 1] == [5, 10, 15, 20, 30] and f[25] == 2 and sum(f.values()) == 7 == zeros(M)
assert len(range(2, 31, 2)) == 15 and val(M, 2) >= 15 >= 12 and 12 - 7 == 5
assert next(m for m in range(1, 5000) if zeros(m * M) == 12) == 3125 == 5**5
print("OK: 625 (choice D), variant 3125")
