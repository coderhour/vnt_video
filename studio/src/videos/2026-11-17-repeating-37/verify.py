"""Verify 2026-11-17-repeating-37 (amc_practice_amc8_arithmetic_template:c1-148).

Each repeating decimal 0.(abc) (digits not all zero) in lowest terms: how many have denominator 37?
Choices: 12, 27, 36, 37, 999; correct_index 2 (36).
"""
from fractions import Fraction

CHOICES = [12, 27, 36, 37, 999]
CORRECT_INDEX = 2


def value(block):
    """Exact value of 0.(abc) for the 3-digit block (int 1..999), by summing the geometric series."""
    return Fraction(block, 999)


# brute force by long-division-free check: 0.(abc) = abc/999 ; double-check with x*1000 - x
for n in range(1, 1000):
    x = value(n)
    assert 1000 * x - x == n  # tails cancel

blocks = list(range(1, 1000))  # 001 .. 999
assert len(blocks) == 999  # choice E: all decimals
den37 = [n for n in blocks if value(n).denominator == 37]
answer = len(den37)
assert answer == 36 and CHOICES[CORRECT_INDEX] == answer
print("answer:", answer, "-> choice", "ABCDE"[CORRECT_INDEX])

# Solution 1: 999 = 9 * 111 = 9 * 3 * 37 = 27 * 37
assert 999 == 9 * 111 and 111 == 3 * 37 and 9 * 3 == 27 and 27 * 37 == 999
mult27 = [n for n in blocks if n % 27 == 0]
assert len(mult27) == 37 and mult27[:3] == [27, 54, 81] and mult27[-1] == 999
assert value(999) == 1 and value(999).denominator == 1  # 0.999... = 1
assert den37 == mult27[:-1]
# partial cancel of 27 leaves a 3 with the 37 (denominator a multiple of 111)
for n in blocks:
    if n % 27 != 0 and n % 37 != 0:
        assert value(n).denominator % 111 == 0
assert value(9).denominator == 111
# M = N/27 in 1..36 never contains 37
assert all(Fraction(27 * m, 999) == Fraction(m, 37) and Fraction(m, 37).denominator == 37 for m in range(1, 37))
assert 37 - 1 == 36

# Solution 2: fractions m/37, 0<m<37, lowest terms; each = 27m/999, 27m < 999 fits 3 digits
assert all(27 * m < 999 for m in range(1, 37))
assert Fraction(1, 37) == Fraction(27, 999)
assert Fraction(2, 37) == Fraction(54, 999)
assert Fraction(36, 37) == Fraction(972, 999)
# decimal digits check by long division
def digits(num, den, k=6):
    out = []
    for _ in range(k):
        num *= 10
        out.append(num // den)
        num %= den
    return "".join(map(str, out))
assert digits(1, 37) == "027027"
assert digits(2, 37) == "054054"
assert digits(36, 37) == "972972"
assert len({Fraction(m, 37) for m in range(1, 37)}) == 36
# any fraction with denominator d | 999, value in (0,1), is one of our decimals
for d in [d for d in range(2, 1000) if 999 % d == 0]:
    for k in range(1, d):
        assert Fraction(k, d) * 999 == int(Fraction(k, d) * 999)

# Traps
# D 37: counts 999 too
assert len(mult27) == 37
# B 27: multiples of 37 up to 999 -> 27 numbers, they cancel the 37
mult37 = [n for n in blocks if n % 37 == 0]
assert len(mult37) == 27 and mult37[0] == 37 and mult37[-1] == 37 * 27 == 999
assert all(value(n).denominator in (1, 3, 9, 27) for n in mult37)
# A 12: rotations 027 / 270 / 702 grouped
assert 270 == 27 * 10 and 702 == 27 * 26
assert digits(10, 37) == "270270" and digits(26, 37) == "702702"
def rot(n):
    s = f"{n:03d}"
    return int(s[1:] + s[0])
groups = set()
for n in den37:
    orbit = frozenset({n, rot(n), rot(rot(n))})
    assert len(orbit) == 3 and all(m in den37 for m in orbit)
    groups.add(orbit)
assert len(groups) == 12 == 36 // 3
# E 999: every decimal
assert len(blocks) == 999 and len(den37) < 999

# Variant: denominator 27 -> 18
den27 = [n for n in blocks if value(n).denominator == 27]
ks = [k for k in range(1, 27)]
mult3 = [k for k in ks if k % 3 == 0]
assert len(mult3) == 8 and mult3[0] == 3 and mult3[1] == 6 and mult3[-1] == 24
assert Fraction(3, 27) == Fraction(1, 9) and value(111) == Fraction(1, 9)
assert den27 == [37 * k for k in ks if k % 3 != 0]
assert len(den27) == 26 - 8 == 18
assert value(37 * 27).denominator == 1
print("variant (denominator 27):", len(den27))
print("all checks passed")
