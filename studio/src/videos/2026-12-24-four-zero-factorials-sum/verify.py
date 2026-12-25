"""verify.py for 2026-12-24-four-zero-factorials-sum (amc_practice_amc8_number_theory_template:c1-631)."""
from math import factorial
choices = [90, 100, 110, 114, 120]
def zeros(n):
    s = str(n); return len(s) - len(s.rstrip("0"))
def val(n, p):
    c = 0
    while n % p == 0: n //= p; c += 1
    return c
Z = {n: zeros(factorial(n)) for n in range(1, 201)}
ns = [n for n in Z if Z[n] == 4]
assert ns == [20, 21, 22, 23, 24] and sum(ns) == 110 == choices[2]
assert factorial(6) == 720 and Z[6] == 1
# zeros = number of fives; the count never drops, so nothing past the range checked
assert all(Z[n] == sum(val(k, 5) for k in range(1, n + 1)) for n in Z)
assert all(Z[n] <= Z[n + 1] for n in range(1, 200))
assert [n for n in range(1, 25) if val(n, 5)] == [5, 10, 15, 20] and Z[4] == 0 and Z[20] == 4
assert val(25, 5) == 2 and Z[25] == 6
# adding
assert 20 + 24 == 21 + 23 == 44 and 44 + 44 == 88 and 88 + 22 == 110
# solution 2
assert all(Z[n] == n // 5 for n in range(1, 25)) and all(Z[n] >= 6 for n in range(25, 201))
assert sum(ns) / len(ns) == 22 and 5 * 22 == 110
# n / 5 rounded down is the zero count only up to 24; from 25 on there are extra fives
assert all(Z[n] > n // 5 for n in range(25, 201))
# traps
assert sum(n for n in ns if n != 20) == choices[0]
assert 5 * ns[0] == choices[1] and 5 * ns[-1] == choices[4] and choices[3] % 5 != 0
# variant
vs = [n for n in Z if Z[n] == 8]
assert Z[30] == 7 and vs == [35, 36, 37, 38, 39] and Z[40] == 9 and sum(vs) == 5 * 37 == 185
print("OK: 110 (choice C), variant 185")
