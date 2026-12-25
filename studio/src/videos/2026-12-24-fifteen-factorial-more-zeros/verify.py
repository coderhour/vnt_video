"""verify.py for 2026-12-24-fifteen-factorial-more-zeros (amc_practice_amc8_number_theory_template:c1-623)."""
from math import factorial
choices = [4, 10, 25, 50, 100]
def val(n, p):
    c = 0
    while n % p == 0: n //= p; c += 1
    return c
def zeros(n):
    s = str(n); return len(s) - len(s.rstrip("0"))
N = factorial(15)
ks = [k for k in range(1, 201) if zeros(k * N) == 5]
assert ks[0] == 25 == choices[2]
# fives and twos as spoken
fives = {m: val(m, 5) for m in range(1, 16) if m % 5 == 0}
twos = {m: val(m, 2) for m in range(1, 16) if m % 2 == 0}
assert fives == {5: 1, 10: 1, 15: 1} and sum(fives.values()) == 3 == val(N, 5) == zeros(N)
assert [m for m in twos if twos[m] == 1] == [2, 6, 10, 14]
assert [m for m in twos if twos[m] == 2] == [4, 12] and [m for m in twos if twos[m] == 3] == [8]
assert 4 * 1 + 2 * 2 + 3 == 4 + 4 + 3 == 11 == sum(twos.values()) == val(N, 2)
assert min(k for k in range(1, 201) if val(k, 5) >= 2) == 25
assert (val(25 * N, 5), val(25 * N, 2)) == (5, 11)
# choices in order, and traps
assert choices == sorted(choices)
assert [zeros(c * N) for c in choices] == [3, 4, 5, 5, 5]
assert 4 == 2**2 and val(4, 5) == 0 and val(10, 5) == 1 and 100 == 10 ** (5 - 3)
assert val(100, 2) == 2 and val(100, 5) == 2 and 50 == 2 * 25
# choice B adds one zero (it is not the smallest k that does: 5 is), so no 'what you'd get' story
assert zeros(10 * N) - zeros(N) == 1 and next(k for k in range(1, 50) if zeros(k * N) == 4) == 5
# variant
M = factorial(20)
assert [m for m in range(1, 21) if m % 5 == 0] == [5, 10, 15, 20] and val(M, 5) == 4 == zeros(M)
assert len(range(2, 21, 2)) == 10 and val(M, 2) >= 10
assert next(k for k in range(1, 1000) if zeros(k * M) == 7) == 125 == 5 ** (7 - 4)
print("OK: 25 (choice C), variant 125")
