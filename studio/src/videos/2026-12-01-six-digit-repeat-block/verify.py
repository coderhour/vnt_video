"""Verify 2026-12-01-six-digit-repeat-block (amc_practice_amc10_number_theory_template:c1-876).

Q: For how many positive integers n <= 50 does the decimal for 1/n have a shortest repeating
block of exactly 6 digits?  Choices 4, 5, 7, 9, 11; bank correct_index 3 -> 9.
Variant: n <= 100, shortest block exactly 2 digits -> 8.
"""
from fractions import Fraction

CHOICES = [4, 5, 7, 9, 11]
CORRECT_INDEX = 3


def period_by_long_division(n):
    """Brute force: run long division of 1/n, return length of the shortest repeating block
    (0 if the decimal terminates). Remainder r first seen at step i and again at step j -> j - i."""
    seen = {}
    r, step = 1 % n, 0
    while r != 0 and r not in seen:
        seen[r] = step
        r = (r * 10) % n
        step += 1
    return 0 if r == 0 else step - seen[r]


def digits(n, count):
    """First `count` decimal digits of 1/n."""
    out, r = [], 1
    for _ in range(count):
        r *= 10
        out.append(r // n)
        r %= n
    return "".join(map(str, out))


def shortest_block_from_string(n):
    """Independent check: look at a long digit string past the pre-period and find the smallest p
    such that the tail is p-periodic."""
    s = digits(n, 400)
    tail = s[100:]
    if set(tail) == {"0"}:
        return 0
    for p in range(1, 150):
        if all(tail[i] == tail[i + p] for i in range(len(tail) - p)):
            return p
    raise AssertionError(n)


def core(n):
    while n % 2 == 0:
        n //= 2
    while n % 5 == 0:
        n //= 5
    return n


def fewest_nines(m):
    """Smallest k with m | (10^k - 1); m coprime to 10."""
    k = 1
    while (10 ** k - 1) % m:
        k += 1
    return k


# ---- main question -------------------------------------------------------
per = {n: period_by_long_division(n) for n in range(1, 101)}
for n in range(1, 101):
    assert per[n] == shortest_block_from_string(n), n
hits = [n for n in range(1, 51) if per[n] == 6]
assert hits == [7, 13, 14, 21, 26, 28, 35, 39, 42], hits
assert len(hits) == 9 == CHOICES[CORRECT_INDEX]

# warm-up decimals
assert digits(7, 12) == "142857142857"
assert digits(14, 13) == "0714285714285"     # 0.0(714285)
assert digits(13, 12) == "076923076923"
assert digits(37, 6) == "027027" and per[37] == 3
assert digits(27, 6) == "037037" and per[27] == 3
assert digits(3, 3) == "333" and per[3] == 1

# 2s and 5s never change the block length (for every n <= 100)
for n in range(1, 101):
    assert per[n] == per[core(n)], n

# Solution 1: the nines test
assert 999999 == 999 * 1001 == 27 * 37 * 7 * 11 * 13
assert 999 == 27 * 37 and 1001 == 7 * 11 * 13 and 99 == 9 * 11
divs = [d for d in range(1, 51) if 999999 % d == 0]
assert divs == [1, 3, 7, 9, 11, 13, 21, 27, 33, 37, 39], divs
cross99 = [d for d in divs if 99 % d == 0]          # covers 9 too (9 | 99)
assert cross99 == [1, 3, 9, 11, 33]
cross999 = [d for d in divs if 999 % d == 0 and d not in cross99]
assert cross999 == [27, 37]
survivors = [d for d in divs if d not in cross99 and d not in cross999]
assert survivors == [7, 13, 21, 39]
# a shorter block must fit evenly into 6 -> lengths 1, 2, 3 only; check no divisor has block 4 or 5
for d in divs:
    assert per[d] in (0, 1, 2, 3, 6), d   # 1/1 terminates (0)
# 1/core = block / 999999 <=> core * block = 999999 when block is 6 digits
for m in survivors:
    assert Fraction(int(digits(m, 6)), 999999) == Fraction(1, m)
# every core with block 6 must divide 999999 (all cores up to 50 checked)
for m in range(1, 51):
    if m % 2 and m % 5 and per[m] == 6:
        assert 999999 % m == 0
# block length = fewest nines the core divides (recap rule), all cores up to 1000
for m in range(3, 1000):
    if m % 2 and m % 5:
        assert period_by_long_division(m) == fewest_nines(m), m

# put the 2s and 5s back
fam = {m: [n for n in range(1, 51) if core(n) == m] for m in survivors}
assert fam == {7: [7, 14, 28, 35], 13: [13, 26], 21: [21, 42], 39: [39]}, fam
assert 7 * 8 > 50 and 7 * 10 > 50 and 13 * 4 > 50 and 21 * 4 > 50 and 21 * 5 > 50 and 39 * 2 == 78 > 50
assert 4 + 2 + 2 + 1 == 9

# Solution 2: the remainder clock (remainders before each digit, starting at 1)
def clock(m):
    rs, r = [1], 1
    while True:
        r = r * 10 % m
        rs.append(r)
        if r == 1:
            return rs
assert clock(7) == [1, 3, 2, 6, 4, 5, 1]
assert clock(13) == [1, 10, 9, 12, 3, 4, 1]
assert clock(21) == [1, 10, 16, 13, 4, 19, 1]
assert clock(39) == [1, 10, 22, 25, 16, 4, 1]
# spoken long-division steps for 7: 10/7 rem 3, 30/7 rem 2, 20/7 rem 6, 60/7 rem 4, 40/7 rem 5, 50/7 rem 1
assert [10 % 7, 30 % 7, 20 % 7, 60 % 7, 40 % 7, 50 % 7] == [3, 2, 6, 4, 5, 1]

# ---- traps ---------------------------------------------------------------
mult7 = [n for n in range(1, 51) if n % 7 == 0]
assert len(mult7) == 7 and per[49] == 42                # C = 7
assert len(survivors) == 4                              # A = 4: forgot to put 2s and 5s back
odd = [n for n in hits if n % 2]
assert odd == [7, 13, 21, 35, 39] and len(odd) == 5     # B = 5: only odd n
skip999 = [n for n in range(1, 51) if core(n) in survivors + [27, 37]]
assert skip999 == [7, 13, 14, 21, 26, 27, 28, 35, 37, 39, 42] and len(skip999) == 11  # E = 11
assert sorted({4, 5, 7, 9, 11}) == CHOICES

# ---- variant: n <= 100, shortest block exactly 2 digits --------------------
v = [n for n in range(1, 101) if per[n] == 2]
assert v == [11, 22, 33, 44, 55, 66, 88, 99], v
assert len(v) == 8
vd = [d for d in range(1, 101) if 99 % d == 0]
assert vd == [1, 3, 9, 11, 33, 99]
assert [d for d in vd if 9 % d == 0] == [1, 3, 9]
vfam = {m: [n for n in range(1, 101) if core(n) == m] for m in (11, 33, 99)}
assert vfam == {11: [11, 22, 44, 55, 88], 33: [33, 66], 99: [99]}, vfam
assert 5 + 2 + 1 == 8
assert digits(11, 4) == "0909" and digits(88, 6) == "011363"   # 1/88 = 0.011(36)

print("verify: all checks pass. answer 9 (choice D), variant 8")
