"""verify.py for 2026-12-24-square-past-ten-thousand (amc_practice_amc8_number_theory_template:c1-274)."""
from math import isqrt
choices = [2, 8, 18, 32, 50]
sq = lambda x: isqrt(x) ** 2 == x
ok = [n for n in range(1, 2001) if sq(648 * n) and 648 * n > 10000]
assert ok[0] == 18 == choices[2]
# primes: three twos, four threes; the n that make a square are exactly two times a square
assert 648 == 8 * 81 and 8 == 2**3 and 81 == 3**4
assert [n for n in range(1, 2001) if sq(648 * n)] == [2 * k * k for k in range(1, 32) if 2 * k * k <= 2000]
# products as spoken
assert (648 * 2, 648 * 8, 648 * 18) == (1296, 5184, 11664) == (36**2, 72**2, 108**2)
assert [2 * 1, 2 * 4, 2 * 9] == [2, 8, 18] and 1296 < 5184 < 10000 < 11664
from math import prod
assert prod([2] * 3 + [3] * 4) == 648
# solution 2
assert 10000 == 100**2 and all(648 * 2 * k * k == (36 * k) ** 2 for k in range(1, 50))
assert 36 * 2 == 72 < 100 < 108 == 36 * 3 and min(k for k in range(1, 50) if 36 * k > 100) == 3 and 2 * 3**2 == 18
# asked examples; traps: all five choices make squares, A and B too small, D and E big enough
assert sq(9) and sq(400) and all(sq(648 * c) for c in choices)
assert [648 * c > 10000 for c in choices] == [False, False, True, True, True]
assert 32 == 2 * 16 and 648 * 32 == 144**2 and 50 == 2 * 25 and 648 * 50 == 180**2
# variant
assert 75 == 3 * 5 * 5 and [n for n in range(1, 100) if sq(75 * n)][:3] == [3, 12, 27]
assert (75 * 3, 75 * 12, 75 * 27) == (225, 900, 2025) == (15**2, 30**2, 45**2)
assert next(n for n in range(1, 1000) if sq(75 * n) and 75 * n > 1000) == 27
print("OK: 18 (choice C), variant 27")
