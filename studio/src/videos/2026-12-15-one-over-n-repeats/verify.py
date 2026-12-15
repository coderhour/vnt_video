"""Verify 2026-12-15-one-over-n-repeats (amc_practice_amc10_number_theory_template:c2-057).

1/n (n >= 2) = 0.(abc) repeating, digits a, b, c (any, block need not be shortest). Sum of all such n.
Brute force: 1/n = 0.(abc) <=> 1/n = abc/999 for some abc in 0..999 (exact rational check, no float).
"""
from fractions import Fraction as F

CHOICES = [508, 520, 1507, 1519, 1520]
CORRECT_INDEX = 3


def repeating_value(block, k):
    """0.(block) with a k-digit block, computed from the long division definition: sum of block / 10^(k*j)."""
    # geometric series closed form, checked against a long-division digit expansion below
    return F(block, 10 ** k - 1)


def digits_of(fr, count):
    """First `count` decimal digits of a fraction in [0,1) by long division."""
    num, den = fr.numerator, fr.denominator
    out = []
    for _ in range(count):
        num *= 10
        out.append(num // den)
        num %= den
    return out


def works(n, k):
    """1/n has an exact k-digit repeating block from the decimal point: check by long division digits."""
    d = digits_of(F(1, n), 6 * k)
    block = d[:k]
    if d != block * 6:
        return False
    # the infinite expansion repeats exactly iff 1/n == block/(10^k - 1)
    b = int("".join(map(str, block)))
    return F(1, n) == repeating_value(b, k)


# n = 1: 1 = 0.999... (block 999), excluded by n >= 2
assert F(1, 1) == repeating_value(999, 3)

# brute force over n by exact fractions: n works iff 999/n is an integer block 0..999
sol = [n for n in range(2, 5000) if F(999, n).denominator == 1]
sol_ld = [n for n in range(2, 5000) if works(n, 3)]
assert sol == sol_ld == [3, 9, 27, 37, 111, 333, 999], (sol, sol_ld)
total = sum(sol)
assert total == 1519 and CHOICES[CORRECT_INDEX] == total

# narration numbers
x = F(37, 999)                               # Georgina: 1/27 = 0.037037...
assert x == F(1, 27) and digits_of(x, 9) == [0, 3, 7] * 3
assert 1000 * x - x == 37 and 1000 * x == 37 + x   # 1000x = 37.037..., 999x = 37
assert 9 * 111 == 999 and 111 == 3 * 37 and 999 == 27 * 37 == 3 ** 3 * 37
divs = [d for d in range(1, 1000) if 999 % d == 0]
assert divs == [1, 3, 9, 27, 37, 111, 333, 999] and len(divs) == 8
assert [37 * d for d in (1, 3, 9, 27)] == [37, 111, 333, 999]
assert F(1, 9) == F(111, 999) and digits_of(F(1, 9), 6) == [1] * 6
assert F(1, 111) == F(9, 999) and digits_of(F(1, 111), 6) == [0, 0, 9, 0, 0, 9]
assert F(1, 999) == F(1, 999) and digits_of(F(1, 999), 6) == [0, 0, 1, 0, 0, 1]
assert F(1, 3) == F(333, 999)
# partners n x block = 999
assert {n: 999 // n for n in divs} == {1: 999, 3: 333, 9: 111, 27: 37, 37: 27, 111: 9, 333: 3, 999: 1}
assert 3 + 9 + 27 + 37 == 76
assert 111 + 333 + 999 == 1443
assert 76 + 1443 == 1519
# solution 2: divisor-sum product
assert 1 + 3 + 9 + 27 == 40 and 1 + 37 == 38 and 40 * 38 == 1520 == sum(divs)
assert sorted(a * b for a in (1, 3, 9, 27) for b in (1, 37)) == divs   # each divisor exactly once
assert 1520 - 1 == 1519

# traps
assert sum(divs) == 1520                                   # E: keeps n = 1
shortest = {}
for n in sol:
    for k in range(1, 4):
        if works(n, k):
            shortest[n] = k
            break
assert shortest == {3: 1, 9: 1, 27: 3, 37: 3, 111: 3, 333: 3, 999: 3}
assert sum(n for n in sol if shortest[n] == 3) == 1507    # C: drops 3 and 9 (shortest block one digit)
assert 1519 - 3 - 9 == 1507
assert 1519 - 999 == 520                                   # B: leaves out 999 (block 001)
assert 1519 - 3 - 9 - 999 == 508 == 27 + 37 + 111 + 333    # A: what you'd get dropping 3, 9 AND 999
assert len(set(CHOICES)) == 5

# variant: 1/n = 0.(ab), n >= 2  -> n | 99
v = [n for n in range(2, 5000) if F(99, n).denominator == 1]
v_ld = [n for n in range(2, 5000) if works(n, 2)]
assert v == v_ld == [3, 9, 11, 33, 99]
assert 99 == 9 * 11
assert [d for d in range(1, 100) if 99 % d == 0] == [1, 3, 9, 11, 33, 99]
assert 1 + 3 + 9 == 13 and 1 + 11 == 12 and 13 * 12 == 156
assert sum(v) == 155 == 156 - 1

# solution 1 long division (1 / 27): 10 = 0*27 + 10, 100 = 3*27 + 19, 190 = 7*27 + 1
assert divmod(10, 27) == (0, 10) and divmod(100, 27) == (3, 19) and divmod(190, 27) == (7, 1)
assert 1000 == 27 * 37 + 1 and 1000 - 1 == 999
# "digits start over after three steps exactly when 1000 leaves remainder 1" (n >= 2)
for n in range(2, 3000):
    assert (1000 % n == 1) == works(n, 3) == (999 % n == 0), n
assert F(1, 27) == F(37, 999)

# variant under the WRONG 'shortest block' reading would be 11 + 33 + 99 = 143, not 155: the variant line says "same rules"
v_short = [n for n in v if not works(n, 1)]
assert v_short == [11, 33, 99] and sum(v_short) == 143 != 155

# recap rule: 1/n = 0.(abc) (block from the decimal point) exactly when n divides 999 (n >= 1)
# (a block that starts later doesn't count: 1/54 = 0.0185185... but 54 does not divide 999)
assert digits_of(F(1, 54), 7) == [0, 1, 8, 5, 1, 8, 5] and 999 % 54 != 0 and not works(54, 3)
for n in range(1, 3000):
    assert (F(999, n).denominator == 1) == (n == 1 or works(n, 3)), n

print("answer", total, "(choice D, index 3); variant", sum(v), "- all checks pass")
