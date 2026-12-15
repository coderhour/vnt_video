"""Checks for 2026-12-15-split-247-cycles
(amc_practice_amc10_number_theory_template:c3-014).
Q: for how many n, 1 <= n <= 500, is 7^n + 2^n divisible by 247?  Answer 28 (choice A)."""
import math

N = 500
good = [n for n in range(1, N + 1) if (7**n + 2**n) % 247 == 0]   # exact big-integer brute force
assert len(good) == 28
assert good == list(range(9, 501, 18))
assert good[0] == 9 and good[-1] == 495 and 495 + 18 == 513 > 500
assert (495 - 9) // 18 == 27            # 27 jumps -> 28 numbers
choices = [28, 29, 42, 55, 83]
assert choices.index(len(good)) == 0     # correct_index 0
assert len(str(7**500)) == 423           # "over four hundred digits"

# --- split ---
assert 13 * 19 == 247 and all(math.gcd(p, 2 * 7) == 1 for p in (13, 19))

# --- Solution 1: remainder tables ---
def row(b, p, k):
    out, r = [], 1
    for _ in range(k):
        r = r * b % p          # "multiply by the base, then take the remainder again"
        out.append(r)
    return out
assert 7 * 7 == 49 and 49 % 13 == 10
r7_13, r2_13 = row(7, 13, 12), row(2, 13, 12)
assert r7_13 == [7, 10, 5, 9, 11, 12, 6, 3, 8, 4, 2, 1]
assert r2_13 == [2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1]
assert 1 not in r7_13[:11] and 1 not in r2_13[:11]     # both first hit 1 at n = 12
sums13 = [a + b for a, b in zip(r7_13, r2_13)]
assert sums13 == [9, 14, 13, 12, 17, 24, 17, 12, 13, 14, 9, 2]
assert [n for n, s in enumerate(sums13, 1) if s == 13] == [3, 9]   # sum of two remainders 1..12 is <= 24: only 13 counts
assert (r7_13[2], r2_13[2]) == (5, 8) and (r7_13[8], r2_13[8]) == (8, 5)
# remainder 3 or 9 mod 12  <=>  odd multiple of 3
for n in range(1, 1000):
    assert (n % 12 in (3, 9)) == (n % 3 == 0 and n % 2 == 1) == ((7**n + 2**n) % 13 == 0)

r7_19, r2_19 = row(7, 19, 18), row(2, 19, 18)
assert r7_19[:3] == [7, 11, 1] and r7_19 == [7, 11, 1] * 6
assert r2_19 == [2, 4, 8, 16, 13, 7, 14, 9, 18, 17, 15, 11, 3, 6, 12, 5, 10, 1]
assert 1 not in r2_19[:17]                                    # 18 steps before it hits 1
sums19 = [a + b for a, b in zip(r7_19, r2_19)]
assert sums19 == [9, 15, 9, 23, 24, 8, 21, 20, 19, 24, 26, 12, 10, 17, 13, 12, 21, 2]
assert [n for n, s in enumerate(sums19, 1) if s == 19] == [9]  # sums <= 36: only 19 counts
assert (r7_19[8], r2_19[8]) == (1, 18)
for n in range(1, 1000):
    assert ((7**n + 2**n) % 19 == 0) == (n % 18 == 9)
# 9 + 18m is always an odd multiple of 3 -> passes the 13 test
assert all((9 + 18 * m) % 6 == 3 for m in range(100))

# --- Solution 2: find a power that leaves 1 (or one less than the prime) ---
assert 7 * 2 == 14 == 13 + 1
for n in range(1, 200):
    assert 2**n * (7**n + 2**n) == 14**n + 4**n
    assert ((7**n + 2**n) % 13 == 0) == ((1 + 4**n) % 13 == 0)
assert row(4, 13, 6) == [4, 3, 12, 9, 10, 1]
assert 4**3 == 64 == 65 - 1 and 65 == 5 * 13
assert 7**3 == 343 == 18 * 19 + 1
assert 2**9 == 512 == 513 - 1 and 513 == 27 * 19
mult3 = {k: pow(2, k, 19) for k in (3, 6, 9, 12, 15, 18)}
assert mult3 == {3: 8, 6: 7, 9: 18, 12: 11, 15: 12, 18: 1}
assert [k for k, v in mult3.items() if v == 18] == [9]

# --- traps ---
assert len(range(9, 514, 18)) == 29                      # B: runs on to 513
# C: jumps of 12 (the 13-table's cycle) from 3: 3, 15, ..., 495.  NOTE the bank's choice_note
# ("n = 9, 21, ..., 497") is off: 497 is not 9 + 12m, and 9, 21, ..., 489 is only 41 numbers.
assert len(range(3, 501, 12)) == 42 and range(3, 501, 12)[-1] == 495
assert len(range(9, 501, 12)) == 41
assert pow(7, 15, 19) + pow(2, 15, 19) == 13          # 15 fails the 19 test
assert N // 9 == 55 and pow(7, 18, 19) + pow(2, 18, 19) == 2  # D: every multiple of 9; 18 fails
assert len([n for n in range(1, N + 1) if n % 6 == 3]) == 83   # E: odd multiples of 3 (13 test only)
for c in (29, 42, 55, 83):
    assert c != len(good)

# --- Variant: 3^n + 2^n divisible by 35, 1 <= n <= 100 -> 17 ---
v = [n for n in range(1, 101) if (3**n + 2**n) % 35 == 0]
assert len(v) == 17 and v == list(range(3, 100, 6))
assert 5 * 7 == 35
assert row(3, 5, 4) == [3, 4, 2, 1] and row(2, 5, 4) == [2, 4, 3, 1]
assert [a + b for a, b in zip(row(3, 5, 4), row(2, 5, 4))] == [5, 8, 5, 2]
for n in range(1, 500):
    assert ((3**n + 2**n) % 5 == 0) == (n % 2 == 1)
    assert ((3**n + 2**n) % 7 == 0) == (n % 6 == 3)
assert row(3, 7, 6) == [3, 2, 6, 4, 5, 1] and row(2, 7, 6) == [2, 4, 1, 2, 4, 1]
s7 = [a + b for a, b in zip(row(3, 7, 6), row(2, 7, 6))]
assert s7 == [5, 6, 7, 6, 9, 2] and [n for n, s in enumerate(s7, 1) if s == 7] == [3]
assert (99 - 3) // 6 == 16
print("all checks pass: answer 28 (A); variant 17")
