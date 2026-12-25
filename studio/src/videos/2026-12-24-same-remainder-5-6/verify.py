"""Verify 2026-12-24-same-remainder-5-6 (amc_practice_amc8_counting_template:c1-052).
Whole numbers 1..2025 with the same remainder mod 5 and mod 6. correct_index 2 (339)."""
from math import lcm

CHOICES = [335, 338, 339, 340, 405]
CORRECT_INDEX = 2


def hits(N, a, b):
    return [n for n in range(1, N + 1) if n % a == n % b]


H = hits(2025, 5, 6)
assert len(H) == 339 == CHOICES[CORRECT_INDEX]

# sol1-left / sol1-list
assert sorted({n % 5 for n in H}) == [0, 1, 2, 3, 4]
six = [1 + 6 * k for k in range(6)]
assert six == [1, 7, 13, 19, 25, 31]
assert [n % 5 for n in six] == [1, 2, 3, 4, 0, 1]
assert 31 == 30 + 1 and 30 == 5 * 6

# sol1-count: one list per leftover
by = {r: [n for n in H if n % 5 == r] for r in range(5)}
assert by[1][:3] == [1, 31, 61] and by[1] == [1 + 30 * k for k in range(68)]
assert 67 * 30 == 2010 and by[1][-1] == 2011 and 2011 + 30 == 2041 > 2025
assert all(len(by[r]) == 68 and by[r][0] == r for r in (1, 2, 3, 4)) and by[4][-1] == 2014
assert all(by[r] == [r + 30 * k for k in range(68)] for r in (1, 2, 3, 4)) and by[0] == [30 * k for k in range(1, 68)]
assert by[0][0] == 30 and by[0][-1] == 2010 and len(by[0]) == 67
assert 4 * 68 == 272 and 272 + 67 == 339

# sol2: blocks of thirty
assert lcm(5, 6) == 30
assert all((n % 30 <= 4) == (n % 5 == n % 6) for n in range(1, 5000))
assert [n for n in H if n <= 30] == [1, 2, 3, 4, 30]
assert all(len([n for n in H if 30 * k < n <= 30 * k + 30]) == 5 for k in range(67))
assert 2025 // 30 == 67 and 67 * 5 == 335 == len([n for n in H if n <= 2010])
assert [n for n in H if n > 2010] == [2011, 2012, 2013, 2014]
assert 335 + 4 == 339

# traps
assert 67 * 5 == CHOICES[0]                      # A: full blocks only
assert 14 - 11 == 3 and 335 + 3 == CHOICES[1]    # B: three of the last four
assert 335 + 5 == CHOICES[3]                     # D: five in the last stretch
assert 2015 % 5 == 0 and 2015 % 6 == 5
assert 2025 // 5 == CHOICES[4] and 5 % 5 == 0 and 5 % 6 == 5   # E: multiples of 5

# variant: 1..200, by 3 and by 4
V = hits(200, 3, 4)
assert lcm(3, 4) == 12 and [n for n in V if n <= 12] == [1, 2, 12]
assert 200 // 12 == 16 and 16 * 12 == 192 and 16 * 3 == 48 == len([n for n in V if n <= 192])
assert [n for n in V if n > 192] == [193, 194] and len(V) == 48 + 2 == 50
print("ok: 339 (C), variant 50")
