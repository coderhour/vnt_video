"""Verify 2026-12-15-multiples-of-999 (amc_practice_amc10_mock_test_template:c2-094).
How many positive multiples of 999 less than 10^9 have digit sum 27?"""
from math import comb

def ds(n): return sum(map(int, str(n)))

choices = [91125, 166375, 500500, 1001000, 1001001]
correct_index = 1

# --- brute force over every multiple
mults = list(range(999, 10**9, 999))
assert len(mults) == 1001001                     # all multiples (choice E trap)
assert 999 * 1001001 == 999_999_999 and ds(999_999_999) == 81
sums = [ds(m) for m in mults]
assert min(sums) == 27                           # every multiple of 999 has digit sum >= 27
ans = sum(1 for s in sums if s == 27)
assert ans == choices[correct_index] == 166375 == 55**3
print("answer", ans)

# --- block facts spoken
assert 1000 % 999 == 1 and 10**6 % 999 == 1
for m in mults[:2000] + mults[-2000:] + mults[::997]:
    A, B, C = m // 10**6, (m // 1000) % 1000, m % 1000
    assert (A + B + C) % 999 == 0 and 0 < A + B + C <= 2997
    carries = (ds(A) + ds(B) + ds(C) - ds(A + B + C)) // 9
    assert ds(A) + ds(B) + ds(C) - ds(A + B + C) == 9 * carries
    assert ds(m) == 27 + 9 * carries
assert ds(999) == ds(1998) == ds(2997) == 27
assert 999 * 3 == 2997 and 999 + 999 == 1998
# carries example: 5 + 7 = 12 -> digit sum 12 drops to 3, by 9
assert 5 + 7 == 12 and ds(12) == 3 and 12 - 3 == 9
# example on screen: 234 + 315 + 450 = 999, number 234315450 (no carries, columns 9,9,9)
assert 234 + 315 + 450 == 999 and 234315450 % 999 == 0 and ds(234315450) == 27
assert 2 + 3 + 4 == 9 and 3 + 1 + 5 == 9 and 4 + 5 + 0 == 9
# carry example: 500 + 499 + 999 = 1998 -> 500499999, digit sum 9+4+9+9+9+9+9+9... check
assert 500 + 499 + 999 == 1998 and 500499999 % 999 == 0
assert ds(500499999) == 54 == 27 + 9 * 3

# --- per column: three digits adding to 9
col = [(a, b, c) for a in range(10) for b in range(10) for c in range(10) if a + b + c == 9]
assert len(col) == 55
# list count: top digit 0 -> 10 ways, ..., 9 -> 1 way
for t in range(10):
    assert sum(1 for x in col if x[0] == t) == 10 - t
assert sum(range(1, 11)) == 55
# dots and bars: 9 dots, 2 bars, 11 spots, choose 2
assert comb(11, 2) == 55 and 11 * 10 // 2 == 55
assert 55 * 55 == 3025 and 3025 * 55 == 166375

# --- traps
# 500500: every (A,B,C) adding to 999, ignoring carries
assert sum(1 for a in range(1000) for b in range(1000) if 0 <= 999 - a - b <= 999) == 500500 == comb(1001, 2)
# 1001001: every multiple below 10^9
assert 10**9 // 999 == 1001001
# 1001000: all multiples except only the all-nines one 999,999,999
assert 1001001 - 1 == 1001000
# 91125: dots-and-bars slip with ten spots instead of eleven
assert comb(10, 2) == 45 and 45**3 == 91125
assert 45 * 45 == 2025 and 2025 * 45 == 91125

# --- variant: multiples of 99 less than 10^6 with digit sum 18
v = sum(1 for m in range(99, 10**6, 99) if ds(m) == 18)
assert min(ds(m) for m in range(99, 10**6, 99)) == 18
assert 100 % 99 == 1 and ds(99) == ds(198) == ds(297) == 18
assert v == 55**2 == 3025
print("variant", v)
print("ALL OK")

# trap C example as spoken: blocks 9, 9, 981 add to 999 with a carry, digit sum 36
assert 9 + 9 + 981 == 999 and 9009981 % 999 == 0 and ds(9009981) == 36 == 27 + 9
assert (9 + 9 + 1) >= 10                          # ones column carries
assert 1001001 - 166375 - 1 > 0                   # many others have carries too
print("traps OK")
