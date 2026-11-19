"""Verify 2026-11-17-terminating-three-digits (amc_practice_amc8_arithmetic_template:c1-138).

For how many positive whole numbers n is 1/n a terminating decimal with exactly 3 digits
after the decimal point?  Choices: 2, 3, 4, 6, 7 (correct_index 4 -> 7).
"""
from fractions import Fraction

CHOICES = [2, 3, 4, 6, 7]
CORRECT_INDEX = 4


def digits_after_point(n):
    """Number of digits after the point of 1/n if it terminates, else None."""
    x = Fraction(1, n)
    k = 0
    while x.denominator != 1:
        x *= 10
        k += 1
        if k > 60:
            return None
    return k


def divisors(m):
    return [d for d in range(1, m + 1) if m % d == 0]


# Brute force: any n with exactly k digits divides 10^k, so n <= 10^k; search far past it anyway.
def exact(k, limit=20000):
    return [n for n in range(1, limit + 1) if digits_after_point(n) == k]


three = exact(3)
assert three == [8, 40, 125, 200, 250, 500, 1000], three
assert CHOICES[CORRECT_INDEX] == len(three) == 7
print("answer:", len(three), sorted(three))

# The seven decimals shown on screen.
dec = {8: "0.125", 40: "0.025", 125: "0.008", 200: "0.005", 250: "0.004", 500: "0.002", 1000: "0.001"}
for n, s in dec.items():
    assert Fraction(s) == Fraction(1, n), n
print("decimals ok")

# Solution 1: 3 digits means 1/n = m/1000 with m whole, so n * m = 1000: n divides 1000.
d1000 = divisors(1000)
assert d1000 == [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000]
assert len(d1000) == 16
# 16 divisors in 8 pairs that multiply to 1000
pairs = [(d, 1000 // d) for d in d1000 if d * d < 1000]
assert len(pairs) == 8
table = {n: digits_after_point(n) for n in d1000}
assert table == {1: 0, 2: 1, 4: 2, 5: 1, 8: 3, 10: 1, 20: 2, 25: 2, 40: 3, 50: 2,
                 100: 2, 125: 3, 200: 3, 250: 3, 500: 3, 1000: 3}
assert [n for n in d1000 if table[n] == 3] == three
# 1/n = m/1000: the numerators m = 1000/n, last digit nonzero exactly for the 7
for n in d1000:
    m = 1000 // n
    assert (table[n] == 3) == (m % 10 != 0), n
print("solution 1: 16 divisors of 1000, 9 have fewer digits, 7 have three")

# Solution 2: n = 2^a * 5^b, digits = max(a, b); grid a, b in 0..3.
grid = {(a, b): 2**a * 5**b for a in range(4) for b in range(4)}
assert sorted(grid.values()) == d1000
for (a, b), n in grid.items():
    assert digits_after_point(n) == max(a, b), (a, b)
ring = sorted(n for (a, b), n in grid.items() if max(a, b) == 3)
assert ring == three
row = [grid[(3, b)] for b in range(4)]   # three 2s: 8, 40, 200, 1000
col = [grid[(a, 3)] for a in range(4)]   # three 5s: 125, 250, 500, 1000
assert row == [8, 40, 200, 1000] and col == [125, 250, 500, 1000]
assert len(set(row) | set(col)) == 4 + 4 - 1 == 7
# The fast count: divisors of 1000 minus divisors of 100 (those have at most 2 digits).
d100 = divisors(100)
assert len(d100) == 9 and 4 * 4 - 3 * 3 == 16 - 9 == 7
assert all(digits_after_point(n) <= 2 for n in d100)
assert sorted(set(d1000) - set(d100)) == three
# Example in the "why the bigger count" line: 1/40 = 25/1000
assert Fraction(1, 40) == Fraction(25, 1000) and 40 * 25 == 1000
# 1/125 = 8/1000
assert Fraction(1, 125) == Fraction(8, 1000)
# A non-example: 1/3 never stops; 1/6 never stops; 1/16 has four digits
assert digits_after_point(3) is None and digits_after_point(6) is None
assert digits_after_point(16) == 4 and Fraction(1, 16) == Fraction("0.0625")
print("solution 2: ring 4 + 4 - 1 = 7, and 16 - 9 = 7")

# Traps (what you'd get if...)
assert len([8, 125]) == 2                     # A: only 2x2x2 and 5x5x5
assert len([8, 125, 1000]) == 3               # B: only the cubes of 2, 5 and 10
assert len(row) == 4                          # C: only three 2s, the 5s side forgotten
assert len([8, 40, 200, 125, 250, 500]) == 6  # D: 3 + 3, the corner 1000 forgotten
assert 4 + 4 == 8 and 8 not in CHOICES        # double-counting 1000 gives 8 (not a choice)
for n in [8, 125, 1000, 40, 200, 250, 500]:
    assert n in three
print("traps ok: A=2, B=3, C=4, D=6")

# Variant: exactly 4 digits after the point.
four = exact(4)
assert four == sorted(2**a * 5**b for a in range(5) for b in range(5) if max(a, b) == 4)
assert len(four) == 9 == 5 + 5 - 1 == 25 - 16
assert len(divisors(10000)) == 25
assert four == [16, 80, 400, 625, 1250, 2000, 2500, 5000, 10000], four
print("variant (exactly 4 digits):", len(four), four)
print("all checks pass")
