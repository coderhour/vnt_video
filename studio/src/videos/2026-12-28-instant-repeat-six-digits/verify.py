"""Verify 2026-12-28-instant-repeat-six-digits (amc_practice_amc10_number_theory_template:c1-886).

Q: for how many positive integers n does 1/n repeat forever from right after the decimal point with a
shortest repeating block of exactly 6 digits?  Choices 50, 53, 54, 63, 64; correct_index 1 -> 53.
Variant: same, shortest block exactly 4 digits -> 6.
"""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES, CORRECT_INDEX = [50, 53, 54, 63, 64], 1


def expansion(n):
    """Long division of 1/n: (delay, block length); block 0 if the decimal ends."""
    seen, r, step = {}, 1 % n, 0
    while r and r not in seen:
        seen[r] = step
        r, step = r * 10 % n, step + 1
    return (seen[r], step - seen[r]) if r else (step, 0)


def digits(n, count):
    return str(10 ** count // n).zfill(count)


def divisors(m):
    return sorted({d for k in range(1, int(m ** .5) + 1) if m % k == 0 for d in (k, m // k)})


# ---- main question: long division for EVERY n up to 999999 would be slow, so split it in two ----
# n x block = 999999 (block > 0) forces n | 999999, so only divisors can count; long division judges each one.
D = divisors(999999)
hits = [d for d in D if expansion(d) == (0, 6)]
assert len(hits) == 53 == CHOICES[CORRECT_INDEX]
# independent brute force, no divisor idea: every n up to 20000
assert [n for n in range(1, 20001) if expansion(n) == (0, 6)] == [d for d in hits if d <= 20000]

# intro, asked, warm-up
assert expansion(7) == expansion(1001) == (0, 6)
assert digits(7, 12) == "142857" * 2 and digits(1001, 12) == "000999" * 2
assert digits(3, 4) == "3333" and expansion(3) == (0, 1)
assert digits(6, 5) == "16666" and expansion(6) == (1, 1)

# Solution 1: nines test, both directions
assert 10 ** 6 - 1 == 999999 and 7 * 142857 == 999999
for d in D[1:]:
    assert digits(d, 18) == str(999999 // d).zfill(6) * 3   # six digits, repeating right away
assert 999999 == 999 * 1001 and 999 == 27 * 37 and 1001 == 7 * 11 * 13 and 27 == 3 ** 3
built = sorted(3 ** a * 7 ** b * 11 ** c * 13 ** d * 37 ** e
               for a, b, c, d, e in product(range(4), range(2), range(2), range(2), range(2)))
assert built == D and len(D) == 64 == 4 * 2 * 2 * 2 * 2

# shorter blocks: 1, 2 or 3 digits only
assert {expansion(d)[1] for d in D[1:]} == {1, 2, 3, 6}
D9, D99, D999 = divisors(9), divisors(99), divisors(999)
assert D99 == [1, 3, 9, 11, 33, 99] and len(D99) == 6 and set(D9) <= set(D99)
assert D999 == sorted([1, 3, 9, 27] + [37 * k for k in (1, 3, 9, 27)]) == [1, 3, 9, 27, 37, 111, 333, 999]
assert sorted(set(D99) & set(D999)) == [1, 3, 9]
crossed = sorted(set(D99) | set(D999))
assert crossed == [1, 3, 9, 11, 27, 33, 37, 99, 111, 333, 999] and len(crossed) == 11 == 6 + 8 - 3
assert [d for d in D if d not in crossed] == hits and 64 - 11 == 53

# Solution 2: which primes are inside
assert all(m % p for p in (7, 13) for m in (9, 99, 999))
with713 = [d for d in D if d % 7 == 0 or d % 13 == 0]
rest = [d for d in D if d not in with713]
assert len(rest) == 16 == 4 * 2 * 2 and len(with713) == 48 and set(with713) <= set(hits)
no11 = [d for d in rest if d % 11]
no2737 = [d for d in rest if d % 11 == 0 and d % 27 and d % 37]
assert all(999 % d == 0 for d in no11) and len(no11) == 8
assert no2737 == [11, 33, 99] and all(99 % d == 0 for d in no2737)
last5 = [d for d in rest if d not in no11 + no2737]
assert last5 == [11 * k for k in (27, 37, 111, 333, 999)] == [297, 407, 1221, 3663, 10989]
assert set(last5) <= set(hits) and 48 + 5 == 53

# ---- traps ----
assert len(D) == 64                                                         # E: every divisor
assert len([d for d in D if d != 1]) == 63 and 11 - 1 == 10                 # D: only 1 thrown out
assert 64 - 10 == 54 == len(hits + [1]) and expansion(1) == (0, 0)          # C: 1 kept
assert 64 - 6 - 8 == 50                                                     # A: 1, 3, 9 subtracted twice

# ---- variant: exactly 4 digits ----
V = divisors(9999)
assert 9999 == 99 * 101 and divisors(101) == [1, 101] and len(V) == 12 == 6 * 2
vhits = [d for d in V if expansion(d) == (0, 4)]
assert vhits == [101, 303, 909, 1111, 3333, 9999] and len(vhits) == 6 == 12 - 6
assert [d for d in V if d not in vhits] == D99
assert [n for n in range(1, 10001) if expansion(n) == (0, 4)] == vhits      # full brute force

# recap rule: block length = fewest nines n divides (repeat starts right away)
for n in range(3, 2000):
    if n % 2 and n % 5:
        delay, k = expansion(n)
        assert delay == 0 and k == next(j for j in range(1, n) if (10 ** j - 1) % n == 0)
    else:
        assert expansion(n)[0] > 0      # a 2 or 5 in n always delays the repeat (or the decimal ends)

# script shape
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58

print("verify: all checks pass. answer 53 (choice B), variant 6")
