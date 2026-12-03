"""Verify every number in the Repeating-decimals formula video (run: python3 verify.py).

Example sources (Vantee quiz bank, AMC 8 arithmetic bank; never presented as real AMC problems):
- Example 1: amc_practice_amc8_arithmetic_template:c1-115 (d2), shown WITHOUT answer choices.
- Example 2: amc_practice_amc8_arithmetic_template:c1-122 (d3), with the bank's five choices.
- Example 3: amc_practice_amc8_arithmetic_template:c1-137 (d5), with the bank's five choices.
Hook, What it says, proof, traps and tips use our own numbers.
"""
from fractions import Fraction as F
from itertools import product


def digits(fr, n):
    """First n digits after the decimal point of 0 <= fr (long division)."""
    num, den = fr.numerator, fr.denominator
    num %= den
    out = []
    for _ in range(n):
        num *= 10
        out.append(num // den)
        num %= den
    return out


def long_division(num, den, steps):
    """(quotient digit, remainder) per step of num/den after the point."""
    rows, r = [], num % den
    for _ in range(steps):
        r *= 10
        rows.append((r // den, r % den))
        r %= den
    return rows


def rep(block, pre="", whole=0):
    """Value of whole . pre (block repeating), exact."""
    k, m = len(block), len(pre)
    pre_v = int(pre) if pre else 0
    blk = int(block)
    # x = whole + (pre + block/(10^k - 1)) / 10^m
    return whole + (pre_v + F(blk, 10 ** k - 1)) / 10 ** m


def terminates(fr):
    d = fr.denominator  # Fraction is always in lowest terms
    for p in (2, 5):
        while d % p == 0:
            d //= p
    return d == 1


def stops_by_division(fr, limit=60):
    r = fr.numerator % fr.denominator
    for _ in range(limit):
        if r == 0:
            return True
        r = (r * 10) % fr.denominator
    return r == 0


# --- The formula: block of k digits right after the point = block / (k nines), checked by brute force ---
for k in (1, 2, 3):
    for b in range(10 ** k):
        block = str(b).zfill(k)
        fr = F(b, 10 ** k - 1)
        assert digits(fr, 30) == [int(c) for c in block * (30 // k)][:30] or b == 10 ** k - 1, block

# --- The 2s-and-5s rule: lowest-terms fraction stops <=> denominator has only primes 2 and 5 ---
for den in range(1, 400):
    for num in range(0, den):
        fr = F(num, den)
        assert terminates(fr) == stops_by_division(fr), (num, den)

# --- Hook: 0.999... = 1 (x = 0.(9); 10x = 9.(9); 9x = 9) ---
x = rep("9")
assert x == 1 and 10 * x - x == 9 and 9 * x == 9
assert 3 * F(1, 3) == 1 and digits(F(1, 3), 12) == [3] * 12

# --- What it says ---
assert rep("27") == F(27, 99) == F(3, 11)
assert digits(F(3, 11), 8) == [2, 7, 2, 7, 2, 7, 2, 7]
assert rep("4") == F(4, 9) and rep("123") == F(123, 999)
# long-division check of 3/11: 30 -> 2 r 8, 80 -> 7 r 3, back to 3
assert long_division(3, 11, 2) == [(2, 8), (7, 3)]
# terminating: 0.375 = 375/1000 = 3/8; 8 = 2*2*2
assert F(375, 1000) == F(3, 8) and 8 == 2 * 2 * 2 and terminates(F(3, 8))
assert not terminates(F(3, 11))

# --- Proof: 100x = 27.2727..., 100x - x = 27, 99x = 27 ---
x = rep("27")
assert 100 * x == 27 + x and 100 * x - x == 27 and 99 * x == 27 and x == F(27, 99)
assert 10 ** 2 - 1 == 99 and 10 ** 3 - 1 == 999 and 10 - 1 == 9
# terminating decimal = whole number / power of ten; 10 = 2*5; 3/8 topped up: x125/x125 -> 375/1000
assert 10 == 2 * 5 and 8 * 125 == 1000 and 3 * 125 == 375
assert 1000 == 2 ** 3 * 5 ** 3 and 8 == 2 ** 3 and F(25, 100) == F(1, 4)
assert rep("123") == F(123, 999) and rep("9") == 1 and 10 * rep("9") == 9 + rep("9")

# --- Example 1 (c1-115, d2): 0.(12) + 0.(21) = 12/99 + 21/99 = 33/99 = 1/3 ---
a, b = rep("12"), rep("21")
assert a == F(12, 99) and b == F(21, 99) and 12 + 21 == 33
s = a + b
assert s == F(33, 99) == F(1, 3)
assert digits(s, 10) == [3] * 10
# digit-wise check: 12 + 21 = 33 in every block (no carries)
assert [p + q for p, q in zip(digits(a, 10), digits(b, 10))] == [3] * 10
# dropping the bars: 0.12 + 0.21 = 0.33 = 33/100 != 1/3
assert F(12, 100) + F(21, 100) == F(33, 100) != s
# bank answer: choices 33/100, 1/3, 7/20, 11/30, 3/8; correct_index 1
assert [F(33, 100), F(1, 3), F(7, 20), F(11, 30), F(3, 8)][1] == s

# --- Example 2 (c1-122, d3): 0.3(18) ---
x = rep("18", pre="3")
assert digits(x, 11) == [3, 1, 8, 1, 8, 1, 8, 1, 8, 1, 8]
assert 10 * x == 3 + rep("18")            # 3.181818...
assert 1000 * x == 318 + rep("18")        # 318.181818...
assert 1000 * x - 10 * x == 990 * x == 318 - 3 == 315
assert x == F(315, 990) == F(7, 22) and 315 // 45 == 7 and 990 // 45 == 22 and 315 % 45 == 0 == 990 % 45
choices2 = [F(3, 11), F(7, 22), F(106, 333), F(53, 165), F(35, 99)]
assert choices2.index(x) == 1  # B, bank correct_index 1
# wrong choices:
assert F(318, 990) == F(53, 165)                           # forgot to subtract the 3
assert F(318, 999) == F(106, 333) == rep("318")            # let the 3 repeat too
assert digits(F(3, 11), 6) == [2, 7, 2, 7, 2, 7] and F(3, 11) < x      # 0.(27): too small
assert digits(F(35, 99), 6) == [3, 5, 3, 5, 3, 5] and F(35, 99) > x    # 0.(35): too big
assert len(set(choices2)) == 5

# --- Example 3 (c1-137, d5): 0.(ab) + 0.(ba) = 0.(7); how many ordered digit pairs? ---
sols = [(a, b) for a, b in product(range(10), repeat=2)
        if F(10 * a + b, 99) + F(10 * b + a, 99) == rep("7")]
assert sols == [(a, 7 - a) for a in range(8)] and len(sols) == 8  # D
for a, b in product(range(10), repeat=2):
    tot = (10 * a + b) + (10 * b + a)
    assert tot == 11 * (a + b)
    assert F(tot, 99) == F(a + b, 9)
assert rep("7") == F(7, 9) and F(11, 99) == F(1, 9)
# check pair (0, 7): 07 + 70 = 77; 77/99 = 7/9
assert F(7, 99) + F(70, 99) == F(77, 99) == F(7, 9)
choices3 = [4, 6, 7, 8, 16]
assert choices3.index(len(sols)) == 3
# wrong choices:
assert len({frozenset(p) for p in sols}) == 4                       # unordered pairs
assert len([p for p in sols if 0 not in p]) == 6                    # no zero digits
assert len([p for p in sols if p[0] != 0]) == 7                     # a != 0 only
assert 2 * len(sols) == 16                                          # each pair counted twice

# --- Traps ---
# 1: bar position: 0.(45) = 45/99 = 5/11; 0.4(5) = (45 - 4)/90 = 41/90; 0.45 = 9/20
assert rep("45") == F(45, 99) == F(5, 11)
assert rep("5", pre="4") == F(45 - 4, 90) == F(41, 90)
assert digits(F(41, 90), 6) == [4, 5, 5, 5, 5, 5] and digits(F(5, 11), 6) == [4, 5, 4, 5, 4, 5]
# 2: block over 100 stops: 27/100 = 0.27 exactly, != 0.(27)
assert F(27, 100) != rep("27") and terminates(F(27, 100))
# 3: reduce first: 3/12 = 1/4 = 0.25 stops though 12 = 2*2*3
assert F(3, 12) == F(1, 4) == F(25, 100) and terminates(F(3, 12)) and 12 == 2 * 2 * 3
# 4: 2.(9) = 3; whole numbers greater than 2.(9) and less than 6: 4 and 5
assert rep("9", whole=2) == 3
assert [n for n in range(0, 10) if rep("9", whole=2) < n < 6] == [4, 5]

# --- Pro tips ---
assert digits(F(1, 9), 6) == [1] * 6
assert digits(F(1, 11), 6) == [0, 9, 0, 9, 0, 9]
assert digits(F(1, 99), 6) == [0, 1, 0, 1, 0, 1]
assert digits(F(1, 7), 12) == [1, 4, 2, 8, 5, 7] * 2
assert digits(F(37, 99), 6) == [3, 7, 3, 7, 3, 7]

print("all checks pass")
